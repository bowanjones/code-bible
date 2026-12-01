# Friends and shared notes

Your notes are **private**. Nothing leaves your device, or your own account, unless you choose a chapter and
switch its note to **Friends**. Then the friends you have connected with can read that one chapter's note
(they can never change it), and you can switch it back to **Private** at any time, which removes the shared copy.

## Using it

- **Add friends:** Friends tab, "Friends on Code Bible". You need to be signed in and to have chosen a username
  (Settings, Account). Type a friend's exact username and send a request. They accept it on their Friends tab.
  If you both ask each other, you simply become friends.
- **Share a note:** open a chapter's notes. Above the notes box, choose **Friends** (a confirmation appears).
  The shared copy then follows what you type, a moment after you type it. Choose **Private** to stop.
- **Read friends' notes:** in the notes area, the **Friends' notes** tab shows what your friends have shared for
  the chapter you are reading. In the side-by-side layout it sits next to the verses, so you can read along.

## What friends can and cannot see

- They see your **username** and the notes you chose to share. Never your email, and never anything else.
- They can see only chapters you switched to Friends. Verse notes, devotional answers, and every private
  chapter note stay private.
- Strangers see nothing at all. Removing a friend ends their access immediately.
- Shared notes are stored as plain text in your Supabase project, like the rest of your data. As the owner of that
  project you can see everything in it, including shared notes. Tell the people you invite.

## How it is kept safe

The browser has **no direct access** to the friends or shared-notes tables. It can only call a few small database
functions (`supabase/schema.sql`), and each one checks who is asking. The function that shows a friend's note also
checks that the two of you are *accepted* friends. They never return account ids or emails. A set of tests
(`tests/unit/project.test.js`) fails the build if any of that is weakened.

## Setup

Run `supabase/schema.sql` again in the Supabase SQL Editor (it is safe to re-run). That adds the new tables and
functions. Nothing else is needed.

## Please test it with two accounts before inviting anyone

I could not run the database code here (the tests use a stand-in that follows the same rules), so check the real
thing once. You need two email addresses:

1. Create two accounts with different usernames, in two different browsers (or one normal and one private window).
2. Friends tab: send a request from the first, accept it on the second.
3. On the first, open Genesis 1, write a note, choose **Friends**.
4. On the second, open Genesis 1, Notes, **Friends' notes**: you should see the note, with no way to edit it.
5. On the first, choose **Private**. On the second, press Refresh: the note should be gone.
6. Share again, then remove the friend on the second account: the note should be gone for them.
7. With a third account that is not a friend, check that it never sees the note.

If any step behaves differently, switch the feature off by deleting the friends functions or tell me what you saw.

## Known limits

- There is no block list. A declined request can be sent again. Requests show only a username and need accepting.
- Only the chapter note is shared, not verse notes or devotionals.
- Friends are found by exact username only; there is no search.


## Reading plans together

Any reading plan (Library > Plans) can be read with others:

1. Open the plan and tap **Read it with others**. You need to be signed in with a username. This
   makes an **invite link** (`...?plan=` and a random code); send it however you like.
2. Whoever opens the link and is signed in sees "You've been invited to read a plan together" and
   can **Join**. If they aren't signed in yet, the invite waits until they are.
3. Everyone in the plan sees each other's **username and progress** (which days are done), and
   can **comment on each day's reading**. Delete your own comments any time.
4. **Leave** by removing the plan. If the person who shared it removes it, it stops being shared
   for everyone (their comments go with it).

Privacy: plans are never listed or searchable. Only people with the link can find one, which is
why the link uses a long random code. Notes are never shared through plans; members see progress
and comments only. Like friends, all of this goes through checked functions in
`supabase/schema.sql` (`plan_share`, `plan_get`, `plan_join`, ...); the browser can't read the
plan tables directly. Limits: 50 shared plans per person, 50 members per plan, comments up to
500 characters and 100 a day.

**Setup:** run `supabase/schema.sql` again in the Supabase SQL Editor once, to add the plan tables.
It's safe to re-run.


## Sending scripture and notes to a friend

Friends can send each other scripture and notes inside the app, and talk about them:

- **A verse or passage:** select verses while reading, tap **Share**, then **Send to a friend in
  Code Bible**. Or, in the Friends tab, pick verses under "Share a scripture" and tap **Send to a
  friend**.
- **Your notes on a chapter:** in the notes, tap **PDF & share**, then **Send to a friend in Code
  Bible**. This sends a copy of the notes as they are now (unlike the Private/Friends switch, which
  keeps a live copy).
- Pick one or more friends and add a comment if you like (up to 1,000 characters).
- **Friends tab > Shared with friends** lists everything you've sent and been sent, newest first.
  Each has **Open in Bible** and a **comment thread** for the two of you. A red dot on the Friends
  tab, and on the share, marks anything new: a new share, or a reply.
- **Hide** removes a share from your own list. When both people have hidden it, it is deleted.

Privacy and safety: only **accepted friends** can send to each other, see a share, or comment. If
you stop being friends, your shares disappear for both of you. As with shared notes, the browser
can't touch the tables (`scripture_shares`, `share_comments`); everything goes through checked
functions in `supabase/schema.sql` (`share_send`, `shares_inbox`, `share_comment_add`, ...).
Limits: 200 shares and 300 comments a day per person, comments up to 1,000 characters.

**Setup:** run `supabase/schema.sql` again in the Supabase SQL Editor once (it is safe to re-run),
to add the two new tables and their functions. Then check it with two accounts: send a verse from
one, see it (with the dot) on the other, reply, and check that a third account that isn't a friend
can't send to either of them.
