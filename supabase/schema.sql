-- Code Bible — Supabase schema
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every statement is idempotent.
--
-- Design:
--   * profiles   one row per user: the username people see
--   * user_data  one row per user: their whole app state as JSON
--   * Row-level security (RLS) means a signed-in person can only ever touch
--     THEIR OWN rows. The publishable key in the website is safe to expose
--     because of these policies.
--   * Only the "authenticated" role gets access. The "anon" role (signed-out
--     visitors) gets nothing. Grants are explicit because "Automatically
--     expose new tables" is turned off in this project.

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  username   text not null,
  created_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$')
);

-- Usernames are unique regardless of capitalisation (Bo_Jones == bo_jones).
create unique index if not exists profiles_username_lower_key
  on public.profiles (lower(username));

-- --------------------------------------------------------------- user_data
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  -- Guard against abuse: one user can't store more than ~1 MB.
  constraint user_data_state_size check (pg_column_size(state) < 1000000)
);

-- updated_at is set by the server, never trusted from the browser.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists user_data_set_updated_at on public.user_data;
create trigger user_data_set_updated_at
  before insert or update on public.user_data
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------ row security
alter table public.profiles  enable row level security;
alter table public.user_data enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
drop policy if exists "user_data: read own"   on public.user_data;
drop policy if exists "user_data: insert own" on public.user_data;
drop policy if exists "user_data: update own" on public.user_data;
drop policy if exists "user_data: delete own" on public.user_data;

create policy "profiles: read own"   on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "profiles: insert own" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "profiles: update own" on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "user_data: read own"   on public.user_data for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "user_data: insert own" on public.user_data for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "user_data: update own" on public.user_data for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "user_data: delete own" on public.user_data for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ------------------------------------------------------------------ grants
revoke all on public.profiles  from anon;
revoke all on public.user_data from anon;

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles  to authenticated;
grant select, insert, update, delete on public.user_data to authenticated;

-- ------------------------------------------------- "delete my account" RPC
-- Lets a signed-in person delete their own login plus (via cascade) their
-- profile and data. Runs with elevated rights, but only ever touches the
-- caller's own id.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------- keep-alive ping
-- Supabase pauses FREE projects that see little database activity for a week.
-- A scheduled GitHub Action (.github/workflows/supabase-keepalive.yml) reads
-- this one-row table a few times a day. It holds nothing private; anyone may
-- read it, and nobody except the project owner can change it.
create table if not exists public.keepalive (
  id   int primary key default 1,
  note text not null default 'ok',
  constraint keepalive_single_row check (id = 1)
);
insert into public.keepalive (id) values (1) on conflict (id) do nothing;

alter table public.keepalive enable row level security;
drop policy if exists "keepalive: anyone can read" on public.keepalive;
create policy "keepalive: anyone can read" on public.keepalive
  for select to anon, authenticated using (true);

revoke all on public.keepalive from anon, authenticated;
grant select on public.keepalive to anon, authenticated;

-- ------------------------------------------------------------ AI question limits
-- Used by the "ask" Edge Function (supabase/functions/ask) so nobody can run up your AI bill:
-- each signed-in reader gets a fixed number of questions per day. The table has no policies and
-- no grants, so the browser cannot read or change it directly; only this function touches it.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default ((now() at time zone 'utc')::date),
  count   int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Counts one question for the caller today. Returns how many they have asked (including this one),
-- or -1 if they are already at p_limit.
create or replace function public.bump_ai_usage(p_limit int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  insert into public.ai_usage as u (user_id, day, count)
  values (auth.uid(), (now() at time zone 'utc')::date, 1)
  on conflict (user_id, day) do update set count = u.count + 1 where u.count < p_limit
  returning u.count into v_count;
  return coalesce(v_count, -1);
end;
$$;

revoke all on function public.bump_ai_usage(int) from public, anon;
grant execute on function public.bump_ai_usage(int) to authenticated;

-- ------------------------------------------------------- friends and shared notes
-- Notes are PRIVATE by default. A reader can choose, chapter by chapter, to share a note with their
-- friends; friends can read it but never change it, and sharing can be switched off at any time.
--
-- Safety design: the browser has NO direct access to these two tables (RLS on, no policies, no grants).
-- Everything goes through the small functions below. Each one checks who is calling (auth.uid()),
-- and the ones that show someone else's data also check that you are accepted friends.
-- Friends only ever see usernames, never emails or account ids.

create table if not exists public.friendships (
  user_a     uuid not null references auth.users (id) on delete cascade,   -- who sent the request
  user_b     uuid not null references auth.users (id) on delete cascade,   -- who was asked
  status     text not null default 'pending',
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  constraint friendships_not_self check (user_a <> user_b),
  constraint friendships_status check (status in ('pending', 'accepted'))
);
-- Only one friendship per pair of people, whichever of them asked first.
create unique index if not exists friendships_pair_key
  on public.friendships (least(user_a, user_b), greatest(user_a, user_b));
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

create table if not exists public.shared_notes (
  user_id     uuid not null references auth.users (id) on delete cascade,
  chapter_key text not null,                 -- e.g. "Genesis-1" or "1 Samuel-10"
  body        text not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, chapter_key),
  constraint shared_notes_key_format check (chapter_key ~ '^[A-Za-z0-9 ]{1,40}-[0-9]{1,3}$'),
  constraint shared_notes_size check (char_length(body) <= 20000)
);
alter table public.shared_notes enable row level security;
revoke all on public.shared_notes from anon, authenticated;

-- Ask someone to be friends by their username. If they had already asked you, you become friends.
-- Returns: sent | accepted | already_friends | already_requested | not_found | self | need_username | too_many
create or replace function public.friend_request(p_username text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me     uuid := auth.uid();
  v_other  uuid;
  v_status text;
  v_asker  uuid;
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.profiles where user_id = v_me) then
    return 'need_username';
  end if;
  select user_id into v_other from public.profiles where lower(username) = lower(btrim(p_username));
  if v_other is null then
    return 'not_found';
  end if;
  if v_other = v_me then
    return 'self';
  end if;
  select f.status, f.user_a into v_status, v_asker
    from public.friendships f
   where (f.user_a = v_me and f.user_b = v_other) or (f.user_a = v_other and f.user_b = v_me);
  if found then
    if v_status = 'accepted' then
      return 'already_friends';
    end if;
    if v_asker = v_me then
      return 'already_requested';
    end if;
    update public.friendships set status = 'accepted' where user_a = v_other and user_b = v_me;
    return 'accepted';
  end if;
  if (select count(*) from public.friendships where user_a = v_me and status = 'pending') >= 50 then
    return 'too_many';
  end if;
  insert into public.friendships (user_a, user_b) values (v_me, v_other);
  return 'sent';
end;
$$;

-- Accept or decline a request that someone sent you. Returns: accepted | declined | not_found
create or replace function public.friend_respond(p_username text, p_accept boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me    uuid := auth.uid();
  v_other uuid;
  v_rows  int;
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  select user_id into v_other from public.profiles where lower(username) = lower(btrim(p_username));
  if v_other is null then
    return 'not_found';
  end if;
  if p_accept then
    update public.friendships set status = 'accepted'
     where user_a = v_other and user_b = v_me and status = 'pending';
  else
    delete from public.friendships
     where user_a = v_other and user_b = v_me and status = 'pending';
  end if;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    return 'not_found';
  end if;
  return case when p_accept then 'accepted' else 'declined' end;
end;
$$;

-- Remove a friend, cancel a request you sent, or ignore one. Returns: removed | not_found
create or replace function public.friend_remove(p_username text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me    uuid := auth.uid();
  v_other uuid;
  v_rows  int;
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  select user_id into v_other from public.profiles where lower(username) = lower(btrim(p_username));
  if v_other is null then
    return 'not_found';
  end if;
  delete from public.friendships
   where (user_a = v_me and user_b = v_other) or (user_a = v_other and user_b = v_me);
  get diagnostics v_rows = row_count;
  return case when v_rows = 0 then 'not_found' else 'removed' end;
end;
$$;

-- Your friends and requests: username, status (pending/accepted), and direction (friend/incoming/outgoing).
create or replace function public.friends_list()
returns table (username text, status text, direction text)
language sql
security definer
stable
set search_path = ''
as $$
  select p.username, f.status,
         case when f.status = 'accepted' then 'friend'
              when f.user_a = auth.uid() then 'outgoing'
              else 'incoming' end
    from public.friendships f
    join public.profiles p
      on p.user_id = case when f.user_a = auth.uid() then f.user_b else f.user_a end
   where auth.uid() is not null
     and (f.user_a = auth.uid() or f.user_b = auth.uid())
   order by lower(p.username);
$$;

-- Share (or update) your note for one chapter. Needs a username so friends can see who wrote it.
create or replace function public.share_note(p_chapter_key text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.profiles where user_id = v_me) then
    raise exception 'Choose a username first';
  end if;
  insert into public.shared_notes (user_id, chapter_key, body)
  values (v_me, p_chapter_key, coalesce(p_body, ''))
  on conflict (user_id, chapter_key)
  do update set body = excluded.body, updated_at = now();
end;
$$;

-- Stop sharing one chapter: your friends can no longer see it.
create or replace function public.unshare_note(p_chapter_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from public.shared_notes where user_id = auth.uid() and chapter_key = p_chapter_key;
end;
$$;

-- Which of YOUR chapters are currently shared (so every device shows the truth).
create or replace function public.my_shared_notes()
returns table (chapter_key text)
language sql
security definer
stable
set search_path = ''
as $$
  select s.chapter_key
    from public.shared_notes s
   where auth.uid() is not null and s.user_id = auth.uid();
$$;

-- What your ACCEPTED friends have shared for one chapter. Nobody else's notes are ever returned.
create or replace function public.friends_notes(p_chapter_key text)
returns table (username text, body text, updated_at timestamptz)
language sql
security definer
stable
set search_path = ''
as $$
  select p.username, s.body, s.updated_at
    from public.shared_notes s
    join public.friendships f
      on f.status = 'accepted'
     and ((f.user_a = auth.uid() and f.user_b = s.user_id)
       or (f.user_b = auth.uid() and f.user_a = s.user_id))
    join public.profiles p on p.user_id = s.user_id
   where auth.uid() is not null
     and s.chapter_key = p_chapter_key
     and btrim(s.body) <> ''
   order by lower(p.username);
$$;

revoke all on function public.friend_request(text)         from public, anon;
revoke all on function public.friend_respond(text, boolean) from public, anon;
revoke all on function public.friend_remove(text)          from public, anon;
revoke all on function public.friends_list()               from public, anon;
revoke all on function public.share_note(text, text)       from public, anon;
revoke all on function public.unshare_note(text)           from public, anon;
revoke all on function public.my_shared_notes()            from public, anon;
revoke all on function public.friends_notes(text)          from public, anon;
grant execute on function public.friend_request(text)         to authenticated;
grant execute on function public.friend_respond(text, boolean) to authenticated;
grant execute on function public.friend_remove(text)          to authenticated;
grant execute on function public.friends_list()               to authenticated;
grant execute on function public.share_note(text, text)       to authenticated;
grant execute on function public.unshare_note(text)           to authenticated;
grant execute on function public.my_shared_notes()            to authenticated;
grant execute on function public.friends_notes(text)          to authenticated;

-- ------------------------------------------------------- shared reading plans
-- A reader can share one of their reading plans with a LINK (a random share code). Anyone signed in
-- who has the link can see the plan and join it; plans are never listed or searchable, so the link
-- is the key. Members see each other's usernames and progress (which days are done), and can leave
-- short comments on each day's reading. Notes are NOT shared through plans.
--
-- Same safety design as friends: no direct access to these tables (RLS on, no policies, no grants).
-- Everything goes through the functions below, which check who is calling and whether they're a member.

create table if not exists public.reading_plans (
  code        text primary key,                                   -- the share code in the link
  owner       uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text not null default '',
  days        jsonb not null,                                     -- [{ "c": [["Genesis", 1], ...], "f": "focus" }, ...]
  created_at  timestamptz not null default now(),
  constraint reading_plans_code check (code ~ '^[a-f0-9]{16}$'),
  constraint reading_plans_title check (char_length(btrim(title)) between 1 and 80),
  constraint reading_plans_description check (char_length(description) <= 300),
  constraint reading_plans_days check (jsonb_typeof(days) = 'array' and jsonb_array_length(days) between 1 and 400 and pg_column_size(days) <= 200000)
);
alter table public.reading_plans enable row level security;
revoke all on public.reading_plans from anon, authenticated;

create table if not exists public.plan_members (
  code       text not null references public.reading_plans (code) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  done       jsonb not null default '{}'::jsonb,                    -- { "0": "2026-11-30", ... } day index -> date
  joined_at  timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (code, user_id),
  constraint plan_members_done check (jsonb_typeof(done) = 'object' and pg_column_size(done) <= 20000)
);
alter table public.plan_members enable row level security;
revoke all on public.plan_members from anon, authenticated;

create table if not exists public.plan_comments (
  id         bigint generated always as identity primary key,
  code       text not null references public.reading_plans (code) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        integer not null,
  body       text not null,
  created_at timestamptz not null default now(),
  constraint plan_comments_day check (day between 0 and 399),
  constraint plan_comments_body check (char_length(btrim(body)) between 1 and 500)
);
create index if not exists plan_comments_code_day on public.plan_comments (code, day);
alter table public.plan_comments enable row level security;
revoke all on public.plan_comments from anon, authenticated;

-- Share a plan: creates it with a new random code, and makes you its first member.
-- Returns the code, or: need_username | too_many
create or replace function public.plan_share(p_title text, p_description text, p_days jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me   uuid := auth.uid();
  v_code text;
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.profiles where user_id = v_me) then
    return 'need_username';
  end if;
  if (select count(*) from public.reading_plans where owner = v_me) >= 50 then
    return 'too_many';
  end if;
  v_code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);
  insert into public.reading_plans (code, owner, title, description, days)
    values (v_code, v_me, btrim(p_title), coalesce(p_description, ''), p_days);
  insert into public.plan_members (code, user_id) values (v_code, v_me);
  return v_code;
end;
$$;

-- Look at a plan by its code (anyone signed in with the link). Null if there is no such plan.
create or replace function public.plan_get(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', r.code, 'title', r.title, 'description', r.description, 'days', r.days,
    'owner', (select p.username from public.profiles p where p.user_id = r.owner),
    'is_owner', r.owner = auth.uid(),
    'is_member', exists (select 1 from public.plan_members m where m.code = r.code and m.user_id = auth.uid()),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('username', p.username, 'done', m.done, 'me', m.user_id = auth.uid()) order by lower(p.username))
        from public.plan_members m join public.profiles p on p.user_id = m.user_id
       where m.code = r.code), '[]'::jsonb))
    from public.reading_plans r
   where auth.uid() is not null and r.code = p_code;
$$;

-- Join a plan from its link. Returns: joined | already | not_found | need_username | full
create or replace function public.plan_join(p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.profiles where user_id = v_me) then
    return 'need_username';
  end if;
  if not exists (select 1 from public.reading_plans where code = p_code) then
    return 'not_found';
  end if;
  if exists (select 1 from public.plan_members where code = p_code and user_id = v_me) then
    return 'already';
  end if;
  if (select count(*) from public.plan_members where code = p_code) >= 50 then
    return 'full';
  end if;
  insert into public.plan_members (code, user_id) values (p_code, v_me);
  return 'joined';
end;
$$;

-- Leave a plan. If the owner leaves, the plan stops being shared (it, its members and comments go).
create or replace function public.plan_leave(p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if exists (select 1 from public.reading_plans where code = p_code and owner = v_me) then
    delete from public.reading_plans where code = p_code;
    return 'deleted';
  end if;
  delete from public.plan_members where code = p_code and user_id = v_me;
  return 'left';
end;
$$;

-- Save which days you have done. Returns: saved | not_member
create or replace function public.plan_progress(p_code text, p_done jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  update public.plan_members set done = p_done, updated_at = now()
   where code = p_code and user_id = auth.uid();
  return case when found then 'saved' else 'not_member' end;
end;
$$;

-- The comments on one day of a plan (members only), oldest first.
create or replace function public.plan_comments_list(p_code text, p_day integer)
returns table (id bigint, username text, body text, created_at timestamptz, mine boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, p.username, c.body, c.created_at, c.user_id = auth.uid()
    from public.plan_comments c
    join public.profiles p on p.user_id = c.user_id
   where auth.uid() is not null
     and c.code = p_code and c.day = p_day
     and exists (select 1 from public.plan_members m where m.code = p_code and m.user_id = auth.uid())
   order by c.created_at, c.id;
$$;

-- Add a comment to a day. Returns: added | not_member | too_many
create or replace function public.plan_comment_add(p_code text, p_day integer, p_body text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.plan_members where code = p_code and user_id = v_me) then
    return 'not_member';
  end if;
  if (select count(*) from public.plan_comments where user_id = v_me and created_at > now() - interval '1 day') >= 100 then
    return 'too_many';
  end if;
  insert into public.plan_comments (code, user_id, day, body) values (p_code, v_me, p_day, btrim(p_body));
  return 'added';
end;
$$;

-- Delete one of your own comments.
create or replace function public.plan_comment_delete(p_id bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.plan_comments where id = p_id and user_id = auth.uid();
$$;

revoke all on function public.plan_share(text, text, jsonb)          from public, anon;
revoke all on function public.plan_get(text)                         from public, anon;
revoke all on function public.plan_join(text)                        from public, anon;
revoke all on function public.plan_leave(text)                       from public, anon;
revoke all on function public.plan_progress(text, jsonb)             from public, anon;
revoke all on function public.plan_comments_list(text, integer)      from public, anon;
revoke all on function public.plan_comment_add(text, integer, text)  from public, anon;
revoke all on function public.plan_comment_delete(bigint)            from public, anon;
grant execute on function public.plan_share(text, text, jsonb)         to authenticated;
grant execute on function public.plan_get(text)                        to authenticated;
grant execute on function public.plan_join(text)                       to authenticated;
grant execute on function public.plan_leave(text)                      to authenticated;
grant execute on function public.plan_progress(text, jsonb)            to authenticated;
grant execute on function public.plan_comments_list(text, integer)     to authenticated;
grant execute on function public.plan_comment_add(text, integer, text) to authenticated;
grant execute on function public.plan_comment_delete(bigint)           to authenticated;

-- ------------------------------------------------------- sharing scripture and notes with friends
-- A reader can send a passage of scripture, or their notes on a chapter, to one of their friends,
-- with an optional comment. Both of them can then talk about it in a short comment thread.
-- Only ACCEPTED friends can send to each other or see a share, and a share disappears for both
-- people if they stop being friends. Either person can hide a share from their own list; once both
-- have, it is deleted.
--
-- Same safety design as friends: no direct access to these tables (RLS on, no policies, no grants).
-- Everything goes through the functions below, which check who is calling and that you're friends.

create table if not exists public.scripture_shares (
  id               bigint generated always as identity primary key,
  sender           uuid not null references auth.users (id) on delete cascade,
  recipient        uuid not null references auth.users (id) on delete cascade,
  kind             text not null,                          -- 'scripture' (a passage) or 'note' (your notes)
  book             text not null,
  chapter          integer not null,
  verse            integer,                                -- first verse, so it can be opened in the Bible
  ref              text not null,                          -- "Genesis 1:3-5 KJV", "Genesis 1 notes"
  passage          text not null default '',
  note             text not null default '',               -- the sender's comment
  sender_seen      boolean not null default true,          -- has each of them seen the latest?
  recipient_seen   boolean not null default false,
  sender_hidden    boolean not null default false,
  recipient_hidden boolean not null default false,
  created_at       timestamptz not null default now(),
  constraint scripture_shares_not_self check (sender <> recipient),
  constraint scripture_shares_kind check (kind in ('scripture', 'note')),
  constraint scripture_shares_book check (book ~ '^[A-Za-z0-9 ]{1,40}$'),
  constraint scripture_shares_chapter check (chapter between 1 and 150),
  constraint scripture_shares_verse check (verse is null or verse between 1 and 200),
  constraint scripture_shares_ref check (char_length(btrim(ref)) between 1 and 80),
  constraint scripture_shares_passage check (char_length(passage) <= 20000),
  constraint scripture_shares_note check (char_length(note) <= 1000),
  constraint scripture_shares_something check (btrim(passage) <> '' or btrim(note) <> '')
);
create index if not exists scripture_shares_recipient on public.scripture_shares (recipient, created_at desc);
create index if not exists scripture_shares_sender on public.scripture_shares (sender, created_at desc);
alter table public.scripture_shares enable row level security;
revoke all on public.scripture_shares from anon, authenticated;

create table if not exists public.share_comments (
  id         bigint generated always as identity primary key,
  share_id   bigint not null references public.scripture_shares (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  body       text not null,
  created_at timestamptz not null default now(),
  constraint share_comments_body check (char_length(btrim(body)) between 1 and 1000)
);
create index if not exists share_comments_share on public.share_comments (share_id, created_at);
alter table public.share_comments enable row level security;
revoke all on public.share_comments from anon, authenticated;

-- Send a passage or your notes to a friend.
-- Returns: sent | not_found | not_friends | need_username | too_many
create or replace function public.share_send(p_username text, p_kind text, p_book text, p_chapter integer,
  p_verse integer, p_ref text, p_passage text, p_note text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me    uuid := auth.uid();
  v_other uuid;
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.profiles where user_id = v_me) then
    return 'need_username';
  end if;
  select user_id into v_other from public.profiles where lower(username) = lower(btrim(p_username));
  if v_other is null or v_other = v_me then
    return 'not_found';
  end if;
  if not exists (select 1 from public.friendships f
                  where f.status = 'accepted'
                    and ((f.user_a = v_me and f.user_b = v_other) or (f.user_a = v_other and f.user_b = v_me))) then
    return 'not_friends';
  end if;
  if (select count(*) from public.scripture_shares where sender = v_me and created_at > now() - interval '1 day') >= 200 then
    return 'too_many';
  end if;
  insert into public.scripture_shares (sender, recipient, kind, book, chapter, verse, ref, passage, note)
  values (v_me, v_other, p_kind, btrim(p_book), p_chapter, p_verse, btrim(p_ref), coalesce(p_passage, ''), btrim(coalesce(p_note, '')));
  return 'sent';
end;
$$;

-- Everything you've sent and been sent (still friends, not hidden by you), newest first.
create or replace function public.shares_inbox()
returns table (share_id bigint, from_user text, to_user text, mine boolean, kind text, book text, chapter integer,
  verse integer, ref text, passage text, note text, unread boolean, created_at timestamptz, comment_count bigint)
language sql
security definer
stable
set search_path = ''
as $$
  select s.id, ps.username, pr.username, s.sender = auth.uid(), s.kind, s.book, s.chapter,
         s.verse, s.ref, s.passage, s.note,
         case when s.sender = auth.uid() then not s.sender_seen else not s.recipient_seen end, s.created_at,
         (select count(*) from public.share_comments c where c.share_id = s.id)
    from public.scripture_shares s
    join public.profiles ps on ps.user_id = s.sender
    join public.profiles pr on pr.user_id = s.recipient
   where auth.uid() is not null
     and ((s.sender = auth.uid() and not s.sender_hidden) or (s.recipient = auth.uid() and not s.recipient_hidden))
     and exists (select 1 from public.friendships f
                  where f.status = 'accepted'
                    and ((f.user_a = s.sender and f.user_b = s.recipient) or (f.user_a = s.recipient and f.user_b = s.sender)))
   order by s.created_at desc, s.id desc
   limit 100;
$$;

-- You've opened it (and its latest comments).
create or replace function public.share_mark_seen(p_share_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  update public.scripture_shares set sender_seen = true where id = p_share_id and sender = auth.uid();
  update public.scripture_shares set recipient_seen = true where id = p_share_id and recipient = auth.uid();
end;
$$;

-- Hide a share from your own list. Once both people have hidden it, it (and its comments) is deleted.
create or replace function public.share_hide(p_share_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  update public.scripture_shares set sender_hidden = true where id = p_share_id and sender = auth.uid();
  update public.scripture_shares set recipient_hidden = true where id = p_share_id and recipient = auth.uid();
  delete from public.scripture_shares where id = p_share_id and sender_hidden and recipient_hidden;
end;
$$;

-- The comments on a share (only for its two people, while they're friends), oldest first.
create or replace function public.share_comments_list(p_share_id bigint)
returns table (comment_id bigint, username text, body text, created_at timestamptz, mine boolean)
language sql
security definer
stable
set search_path = ''
as $$
  select c.id, p.username, c.body, c.created_at, c.user_id = auth.uid()
    from public.share_comments c
    join public.scripture_shares s on s.id = c.share_id
    join public.profiles p on p.user_id = c.user_id
   where auth.uid() is not null
     and c.share_id = p_share_id
     and (s.sender = auth.uid() or s.recipient = auth.uid())
     and exists (select 1 from public.friendships f
                  where f.status = 'accepted'
                    and ((f.user_a = s.sender and f.user_b = s.recipient) or (f.user_a = s.recipient and f.user_b = s.sender)))
   order by c.created_at, c.id;
$$;

-- Reply on a share. Returns: added | not_found | too_many
create or replace function public.share_comment_add(p_share_id bigint, p_body text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in';
  end if;
  if not exists (select 1 from public.scripture_shares s
                  where s.id = p_share_id and (s.sender = v_me or s.recipient = v_me)
                    and exists (select 1 from public.friendships f
                                 where f.status = 'accepted'
                                   and ((f.user_a = s.sender and f.user_b = s.recipient) or (f.user_a = s.recipient and f.user_b = s.sender)))) then
    return 'not_found';
  end if;
  if (select count(*) from public.share_comments where user_id = v_me and created_at > now() - interval '1 day') >= 300 then
    return 'too_many';
  end if;
  insert into public.share_comments (share_id, user_id, body) values (p_share_id, v_me, btrim(p_body));
  -- A reply counts as new for the other person.
  update public.scripture_shares set recipient_seen = false where id = p_share_id and sender = v_me;
  update public.scripture_shares set sender_seen = false where id = p_share_id and recipient = v_me;
  return 'added';
end;
$$;

-- Delete one of your own comments.
create or replace function public.share_comment_delete(p_comment_id bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.share_comments where id = p_comment_id and user_id = auth.uid();
$$;

revoke all on function public.share_send(text, text, text, integer, integer, text, text, text) from public, anon;
revoke all on function public.shares_inbox()                    from public, anon;
revoke all on function public.share_mark_seen(bigint)           from public, anon;
revoke all on function public.share_hide(bigint)                from public, anon;
revoke all on function public.share_comments_list(bigint)       from public, anon;
revoke all on function public.share_comment_add(bigint, text)   from public, anon;
revoke all on function public.share_comment_delete(bigint)      from public, anon;
grant execute on function public.share_send(text, text, text, integer, integer, text, text, text) to authenticated;
grant execute on function public.shares_inbox()                   to authenticated;
grant execute on function public.share_mark_seen(bigint)          to authenticated;
grant execute on function public.share_hide(bigint)               to authenticated;
grant execute on function public.share_comments_list(bigint)      to authenticated;
grant execute on function public.share_comment_add(bigint, text)  to authenticated;
grant execute on function public.share_comment_delete(bigint)     to authenticated;

-- -------------------------------------------------------------- reader feedback
-- The Feedback button. Anyone can send (signed in or not); nobody can read it through the website.
-- Read it in Supabase: Table Editor -> feedback.
-- Same safety design: no direct access to the table (RLS on, no policies, no grants).
create table if not exists public.feedback (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind       text not null,
  body       text not null,
  contact    text not null default '',       -- not used: the form doesn't ask for contact details
  context    text not null default '',       -- the screen they were on, and the kind of device
  user_id    uuid references auth.users (id) on delete set null,
  constraint feedback_kind check (kind in ('idea', 'problem', 'other')),
  constraint feedback_body check (char_length(btrim(body)) between 1 and 2000),
  constraint feedback_contact check (char_length(contact) <= 200),
  constraint feedback_context check (char_length(context) <= 500)
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

-- Returns: sent | too_many (the daily caps stop anyone from flooding the table)
create or replace function public.feedback_send(p_kind text, p_body text, p_contact text, p_context text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if (select count(*) from public.feedback where created_at > now() - interval '1 day') >= 300 then
    return 'too_many';
  end if;
  if v_me is not null and (select count(*) from public.feedback where user_id = v_me and created_at > now() - interval '1 day') >= 20 then
    return 'too_many';
  end if;
  insert into public.feedback (kind, body, contact, context, user_id)
  values (p_kind, btrim(p_body), btrim(coalesce(p_contact, '')), coalesce(p_context, ''), v_me);
  return 'sent';
end;
$$;

revoke all on function public.feedback_send(text, text, text, text) from public;
grant execute on function public.feedback_send(text, text, text, text) to anon, authenticated;
