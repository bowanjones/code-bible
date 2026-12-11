// journeys.js
// Journeys: story campaigns that play existing games in Bible order, with a line of scripture
// between each one. Every game stays playable on its own; a journey only launches them through
// GameRegistry (via openArcadeGame) and listens for the game to report a win
// (ArcadeUtil.report -> the 'cb:game-result' event). Progress is kept in Storage.state.journeys,
// which syncs like the rest of the reader's data (cloud.js mergeStates: newer edit wins per journey).
//
// JourneyLogic (no DOM) is tested in Node (tests/unit/journeys.test.js); JourneyUI draws the row on
// the Games page, the journey page, the bar above a journey's game, and the interlude card.

const JourneyLogic = (() => {
  // Each chapter's `bridge` is the scripture shown before it (after the chapter before ends).
  const JOURNEYS = [
    {
      id: 'moses', title: 'Moses', sub: 'Out of Egypt, to Sinai and back again', ref: 'Exodus 14–34',
      intro: { text: 'Fear ye not, stand still, and see the salvation of the LORD', ref: 'Exodus 14:13' },
      chapters: [
        { game: 'runner', title: 'Through the Red Sea', ref: 'Exodus 14', goal: 'Run through the sea and reach the far shore.' },
        { game: 'pacman', title: 'Bread from heaven', ref: 'Exodus 16', goal: 'Gather a whole day’s manna.',
          bridge: { text: 'Behold, I will rain bread from heaven for you', ref: 'Exodus 16:4' } },
        { game: 'commandments', title: 'The Ten Commandments', ref: 'Exodus 19–20', goal: 'Set the ten words on the tables of stone, then answer the quiz.',
          bridge: { text: 'And the LORD came down upon mount Sinai, on the top of the mount: and the LORD called Moses up to the top of the mount', ref: 'Exodus 19:20' } },
        { game: 'calf', title: 'The golden calf', ref: 'Exodus 32–34', goal: 'Break the calf, hew new tables, and write the words again.',
          bridge: { text: 'And when the people saw that Moses delayed to come down out of the mount, the people gathered themselves together unto Aaron', ref: 'Exodus 32:1' } }
      ],
      finale: { text: 'The LORD, The LORD God, merciful and gracious, longsuffering, and abundant in goodness and truth', ref: 'Exodus 34:6' }
    },
    {
      id: 'david', title: 'David', sub: 'The shepherd, the fugitive, and the king', ref: '1 Samuel 17 – 2 Samuel 21',
      intro: { text: 'The Spirit of the LORD came upon David from that day forward', ref: '1 Samuel 16:13' },
      chapters: [
        { game: 'slingshot', title: 'The lion, the bear and Goliath', ref: '1 Samuel 17', goal: 'Beat all three foes, ending with Goliath.' },
        { game: 'saulscamp', title: 'Saul’s camp', ref: '1 Samuel 24, 26', goal: 'Spare Saul twice, then call out from the hill.',
          bridge: { text: 'And Saul eyed David from that day and forward', ref: '1 Samuel 18:9' } },
        { game: 'giants', title: 'The giants of Gath', ref: '2 Samuel 21', goal: 'Beat the four sons of the giant.',
          bridge: { text: 'Moreover the Philistines had yet war again with Israel; and David went down, and his servants with him, and fought against the Philistines: and David waxed faint', ref: '2 Samuel 21:15' } }
      ],
      finale: { text: 'The LORD is my rock, and my fortress, and my deliverer', ref: '2 Samuel 22:2' }
    },
    {
      id: 'joshua', title: 'Joshua', sub: 'Over Jordan, and the walls of Jericho', ref: 'Joshua 2–6',
      intro: { text: 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest', ref: 'Joshua 1:9' },
      chapters: [
        { game: 'frogger', title: 'Crossing the Jordan', ref: 'Joshua 2–4', goal: 'Bring the spies over, then set up the twelve stones.' },
        { game: 'towerdefense', title: 'The walls of Jericho', ref: 'Joshua 6', goal: 'March for seven days, then shout.',
          bridge: { text: 'See, I have given into thine hand Jericho, and the king thereof, and the mighty men of valour', ref: 'Joshua 6:2' } }
      ],
      finale: { text: 'So the LORD was with Joshua; and his fame was noised throughout all the country', ref: 'Joshua 6:27' }
    }
  ];

  const get = id => JOURNEYS.find(j => j.id === id) || null;
  const record = (state, id) => ((state.journeys || {})[id]) || { done: 0, updatedAt: 0 };

  // How far along a journey is: { done, total, complete, next } (next is the chapter index to play).
  function progress(state, id) {
    const j = get(id), r = record(state, id), total = j ? j.chapters.length : 0;
    const done = Math.max(0, Math.min(total, r.done || 0));
    return { done, total, complete: total > 0 && done >= total, next: done < total ? done : null };
  }

  // A chapter was won. Only the next chapter moves the journey on (replaying an earlier one doesn't
  // change anything). Returns true if progress moved.
  function complete(state, id, index, now) {
    const p = progress(state, id);
    if (p.next == null || index !== p.next) return false;
    state.journeys = Object.assign({}, state.journeys);
    state.journeys[id] = { done: index + 1, updatedAt: now || Date.now() };
    return true;
  }

  function restart(state, id, now) {
    state.journeys = Object.assign({}, state.journeys);
    state.journeys[id] = { done: 0, updatedAt: now || Date.now() };
  }

  // What to show after chapter `index` is won: the bridge to the next chapter, or the finale.
  function interlude(id, index) {
    const j = get(id), next = j.chapters[index + 1];
    return next ? { last: false, next, nextIndex: index + 1, verse: next.bridge } : { last: true, verse: j.finale };
  }

  // Merging two devices (cloud.js): per journey, the newer edit wins (so a restart on one device
  // isn't undone by older progress on another).
  function merge(local, cloud) {
    const out = {};
    new Set([...Object.keys(cloud || {}), ...Object.keys(local || {})]).forEach(k => {
      const l = (local || {})[k], c = (cloud || {})[k];
      out[k] = l && c ? ((l.updatedAt || 0) >= (c.updatedAt || 0) ? l : c) : (l || c);
    });
    return out;
  }

  // Every scripture line, with its reference (for the KJV check).
  function verses() {
    const out = [];
    JOURNEYS.forEach(j => { out.push(j.intro, j.finale); j.chapters.forEach(c => { if (c.bridge) out.push(c.bridge); }); });
    return out;
  }

  return { JOURNEYS, get, progress, complete, restart, interlude, merge, verses };
})();

const JourneyUI = (() => {
  const L = JourneyLogic;
  let run = null;            // { id, index } while a journey's game is being played
  let interludeEl = null;

  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gameTitle = id => { const g = typeof GameRegistry !== 'undefined' && GameRegistry.get(id); return g ? g.title : id; };
  const st = () => Storage.state;

  // ---- the row of journey cards at the top of the Games page ----
  function renderRow(el) {
    if (!el) return;
    el.innerHTML = `<p class="section-heading">Journeys</p>
      <p class="hint" style="margin-top:-6px;">Play a story from start to finish: its games in Bible order, with scripture in between.</p>
      <div class="journey-row">${L.JOURNEYS.map(j => {
        const p = L.progress(st(), j.id);
        return `<button type="button" class="journey-card${p.complete ? ' complete' : ''}" data-journey="${j.id}">
          <span class="jc-top"><span class="jc-title">${esc(j.title)}</span><span class="jc-count">${p.complete ? '✓ Complete' : p.done ? `${p.done} of ${p.total}` : `${p.total} chapters`}</span></span>
          <span class="jc-sub">${esc(j.sub)}</span>
          <span class="jc-steps">${j.chapters.map((c, i) => `<span class="jc-step${i < p.done ? ' done' : i === p.next ? ' next' : ''}" title="${esc(c.title)}"></span>`).join('')}</span>
          <span class="jc-list">${j.chapters.map(c => esc(c.title)).join(' · ')}</span>
        </button>`;
      }).join('')}</div>`;
    el.querySelectorAll('[data-journey]').forEach(b => { b.onclick = () => open(b.dataset.journey); });
  }

  // ---- the journey page ----
  function open(id) {
    const j = L.get(id);
    if (!j) return;
    closeInterlude();
    run = null;
    const p = L.progress(st(), id);
    const view = document.getElementById('journeyBody');
    view.innerHTML = `<p class="jm-kicker">${esc(j.ref)}</p><h2 class="serif journey-title">${esc(j.title)}</h2>
      <p class="journey-verse">“${esc(j.intro.text)}” <span>(${esc(j.intro.ref)})</span></p>
      <div class="journey-progress" aria-label="${p.done} of ${p.total} chapters done"><span style="width:${Math.round(p.done / p.total * 100)}%"></span></div>
      <p class="hint">${p.complete ? 'Journey complete! Play any chapter again, or start over.' : `${p.done} of ${p.total} chapters done.`}</p>
      <ol class="journey-chapters">${j.chapters.map((c, i) => {
        const state = i < p.done ? 'done' : i === p.next ? 'next' : 'later';
        return `<li class="journey-ch ${state}">
          <span class="jch-n">${state === 'done' ? '✓' : i + 1}</span>
          <span class="jch-body"><b>${esc(c.title)}</b><small>${esc(gameTitle(c.game))} · ${esc(c.ref)}</small><small class="jch-goal">${esc(c.goal)}</small></span>
          ${state === 'done' ? `<button type="button" class="secondary-btn jch-replay" data-replay="${i}">Play again</button>` : ''}
        </li>`;
      }).join('')}</ol>
      <div class="journey-actions">
        ${p.complete ? '' : `<button type="button" class="primary-btn" id="journeyGo">${p.done ? `Continue: chapter ${p.next + 1}` : 'Begin the journey'}</button>`}
        ${p.done ? '<button type="button" class="secondary-btn" id="journeyRestart">Start over</button>' : ''}
      </div>`;
    const go = document.getElementById('journeyGo');
    if (go) go.onclick = () => play(id, p.next);
    const again = document.getElementById('journeyRestart');
    if (again) again.onclick = () => {
      if (!confirm(`Start the ${j.title} journey over from the first chapter?`)) return;
      L.restart(st(), id); Storage.save(); open(id);
    };
    view.querySelectorAll('[data-replay]').forEach(b => { b.onclick = () => play(id, +b.dataset.replay); });
    setActiveNav('hub');
    showView('view-journey');
  }

  // ---- playing a chapter ----
  function play(id, index, again) {
    const j = L.get(id), c = j && j.chapters[index];
    if (!c) return;
    closeInterlude();
    run = { id, index };
    openArcadeGame(c.game, { returnTab: 'hub', journey: { id, index }, again });
  }

  // The bar above the game while it's part of a journey.
  function barHtml(journey) {
    const j = L.get(journey.id), c = j.chapters[journey.index];
    return `<p class="journey-bar-text"><strong>${esc(j.title)} journey</strong> · Chapter ${journey.index + 1} of ${j.chapters.length}: ${esc(c.title)}<br><span class="hint">${esc(c.goal)}</span></p>
      <div class="beat-bar-actions"><button class="secondary-btn" id="journeyBackBtn" type="button">Back to the journey</button></div>`;
  }
  function bindBar(bar, journey) {
    const b = bar.querySelector('#journeyBackBtn');
    if (b) b.onclick = () => open(journey.id);
  }

  // A game reported its result.
  function onResult(e) {
    const d = e && e.detail;
    if (!run || !d || d.outcome !== 'won') return;
    const j = L.get(run.id), c = j && j.chapters[run.index];
    if (!c || c.game !== d.id || typeof currentGame === 'undefined' || !currentGame || currentGame.id !== d.id) return;
    const { id, index } = run;
    run = null;                                   // one win per chapter
    if (L.complete(st(), id, index)) Storage.save();
    setTimeout(() => showInterlude(id, index), 1400);   // let the game's own win show for a moment
  }

  function closeInterlude() { if (interludeEl) { interludeEl.remove(); interludeEl = null; } }
  function showInterlude(id, index) {
    closeInterlude();
    const j = L.get(id), c = j.chapters[index], next = L.interlude(id, index);
    const el = document.createElement('div');
    el.className = 'journey-interlude';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', next.last ? `${j.title} journey complete` : `${c.title} done`);
    el.innerHTML = `<div class="journey-interlude-card">
        <p class="jm-kicker">${next.last ? 'Journey complete' : `Chapter ${index + 1} of ${j.chapters.length} done`}</p>
        <h3 class="serif">${next.last ? esc(j.title) : esc(c.title)}</h3>
        <p class="journey-verse">“${esc(next.verse.text)}” <span>(${esc(next.verse.ref)})</span></p>
        ${next.last ? `<p>You played the whole story, in order: ${j.chapters.map(x => esc(x.title)).join(', ')}.</p>` : `<p class="hint">Next: <strong>${esc(next.next.title)}</strong> (${esc(gameTitle(next.next.game))}, ${esc(next.next.ref)})</p>`}
        <div class="journey-actions">
          <button type="button" class="primary-btn" data-continue>${next.last ? 'Back to the journey' : 'Continue'}</button>
          ${next.last ? '' : '<button type="button" class="secondary-btn" data-back>Back to the journey</button>'}
        </div>
      </div>`;
    el.querySelector('[data-continue]').onclick = () => { closeInterlude(); if (next.last) open(id); else play(id, next.nextIndex); };
    const back = el.querySelector('[data-back]');
    if (back) back.onclick = () => { closeInterlude(); open(id); };
    document.body.appendChild(el);
    interludeEl = el;
    if (next.last && typeof Celebrate !== 'undefined' && Celebrate.effect) { try { Celebrate.effect('confetti'); } catch (err) { /* decorative */ } }
    setTimeout(() => { try { el.querySelector('[data-continue]').focus(); } catch (err) { /* fine */ } }, 50);
  }

  // Leaving a journey's game (Back) goes to the journey page, not the Games list.
  function leaving() { run = null; closeInterlude(); }

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('cb:game-result', onResult);

  return { renderRow, open, play, barHtml, bindBar, leaving, closeInterlude, _run: () => run };
})();
