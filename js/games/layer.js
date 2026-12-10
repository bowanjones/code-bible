// layer.js
// The full-screen game layer. Arcade games (registered with arcade: true) open in a fixed layer
// that covers the whole screen, with a slim bar along the top: close, title and score, pause.
// It's a plain fixed element rather than the Fullscreen API, which iPhone Safari doesn't offer
// for ordinary elements. While it's open the page behind can't scroll, bounce or pull to refresh,
// so a swipe is always a move in the game.
//
// The how-to text (each game's .hint) is shown on a start card and again in the pause menu, not
// above the game. The pause menu also has "On-screen buttons", off by default, for anyone who
// can't swipe. app.js calls open() before a game is mounted, ready() after, and close() when it
// is torn down.

const GameLayer = (() => {
  const BTN_KEY = 'cb-game-buttons';
  let view = null, scrollY = 0, menu = null, bar = null, opened = false;

  const $id = id => document.getElementById(id);
  const buttonsOn = () => { try { return localStorage.getItem(BTN_KEY) === '1'; } catch (e) { return false; } };
  function setButtons(on) {
    try { localStorage.setItem(BTN_KEY, on ? '1' : '0'); } catch (e) { /* storage blocked: it still works until the app closes */ }
    if (view) view.classList.toggle('show-buttons', on);
  }

  // A finger may only scroll inside a card that is too tall for the screen; nothing else moves.
  const SCROLLS = '.jm-card, .arcade-over-card, .gl-card, .runner-ach-list, .farm-store-panel';
  function blockScroll(e) {
    const box = e.target && e.target.closest ? e.target.closest(SCROLLS) : null;
    if (box && box.scrollHeight > box.clientHeight + 1) return;
    if (e.cancelable) e.preventDefault();
  }

  function lockPage() {
    scrollY = window.scrollY;
    document.documentElement.classList.add('game-open');
    document.body.classList.add('game-open');
    document.body.style.top = -scrollY + 'px';
  }
  function unlockPage() {
    document.documentElement.classList.remove('game-open');
    document.body.classList.remove('game-open');
    document.body.style.top = '';
    window.scrollTo(0, scrollY);
  }

  function buildBar() {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'gl-bar';
    bar.innerHTML = '<div class="gl-info"><div class="gl-title"></div><div class="gl-hud"></div></div><button type="button" class="gl-pause" id="glPause" aria-label="Pause">❚❚</button>';
    bar.querySelector('#glPause').onclick = () => { if (menu) hideMenu(); else pause(); };
    view.insertBefore(bar, view.firstChild);
  }

  function open(title) {
    close();
    view = $id('view-arcade');
    opened = true;
    buildBar();
    bar.querySelector('.gl-title').textContent = title;
    bar.querySelector('.gl-hud').innerHTML = '';
    view.classList.add('game-layer');
    view.classList.toggle('show-buttons', buttonsOn());
    lockPage();
    view.addEventListener('touchmove', blockScroll, { passive: false });
  }

  // The game is mounted: lift its score line into the bar, and show the start card unless the
  // game opens with a card of its own (a Story stop always gets one, for its "Next reading").
  function ready(mount, opts) {
    if (!opened) return;
    const hud = mount.querySelector('.arcade-hud-bar');
    if (hud) {
      const score = hud.firstElementChild;
      score.textContent = score.textContent.replace(/[\s·]*⭐?\s*Best:?\s*\d+\s*$/, '');
      bar.querySelector('.gl-hud').appendChild(hud);
    }
    const own = mount.querySelector('.jm-panel, .nw-guide');
    if (!(opts && opts.skipStart) && (!own || (opts && opts.beat))) showMenu('start');
    window.dispatchEvent(new Event('resize'));
  }

  function howTo() {
    const h = document.querySelector('#arcadeMount > .hint');
    return h ? h.innerHTML : '';
  }

  function showMenu(kind) {
    hideMenu();
    ArcadeUtil.hold('menu');
    const start = kind === 'start';
    const title = bar.querySelector('.gl-title').textContent;
    const sub = $id('arcadeSub') ? $id('arcadeSub').textContent : '';
    menu = document.createElement('div');
    menu.className = 'gl-menu';
    menu.dataset.kind = kind;
    menu.innerHTML = `<div class="gl-card" role="dialog" aria-modal="true" aria-label="${start ? 'How to play' : 'Paused'}">
        <p class="jm-kicker">${start ? 'How to play' : 'Paused'}</p>
        <h3>${ArcadeUtil.escape(title)}</h3>
        ${start && sub ? `<p class="gl-sub">${ArcadeUtil.escape(sub)}</p>` : ''}
        ${howTo() ? `<p class="gl-how">${howTo()}</p>` : ''}
        <div class="gl-actions"></div>
        <div class="gl-slot"></div>
      </div>`;
    const actions = menu.querySelector('.gl-actions');
    const add = (cls, text, id, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = text; b.id = id; b.onclick = fn;
      actions.appendChild(b);
      return b;
    };
    const go = add('primary-btn', start ? 'Play' : 'Resume', 'glGo', hideMenu);
    if (!start) {
      add('secondary-btn', 'Start over', 'glRestart', () => { hideMenu(); restartArcadeGame(); });
      add('secondary-btn', 'Leave the game', 'glLeave', () => { hideMenu(); leaveArcade(); });
    }
    // Only offer the buttons where the game has some.
    if (document.querySelector('#arcadeMount .arcade-dpad, #arcadeMount .arcade-controls')) {
      const row = document.createElement('label');
      row.className = 'gl-toggle';
      row.innerHTML = '<input type="checkbox" id="glButtons"> <span>On-screen buttons <small>Use buttons instead of swiping</small></span>';
      row.querySelector('input').checked = buttonsOn();
      row.querySelector('input').onchange = e => setButtons(e.target.checked);
      menu.querySelector('.gl-slot').before(row);
    }
    // The Story or Journey bar lives in the card while a menu is open.
    const beat = $id('arcadeBeatBar');
    if (beat && beat.innerHTML && beat.style.display !== 'none') menu.querySelector('.gl-slot').appendChild(beat);
    view.appendChild(menu);
    setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) { /* old browsers */ } }, 30);
  }

  function hideMenu() {
    if (!menu) return;
    const beat = $id('arcadeBeatBar');
    if (beat && menu.contains(beat)) $id('arcadeMount').parentNode.insertBefore(beat, $id('arcadeMount'));
    menu.remove();
    menu = null;
    ArcadeUtil.release('menu');
  }

  function pause() {
    if (!opened || menu || document.querySelector('#view-arcade .arcade-over, .journey-interlude')) return;
    showMenu('pause');
  }

  function close() {
    if (!opened) return;
    hideMenu();
    opened = false;
    view.removeEventListener('touchmove', blockScroll, { passive: false });
    view.classList.remove('game-layer', 'show-buttons');
    view.style.removeProperty('--gl-top');
    view.style.removeProperty('--gl-bottom');
    bar.querySelector('.gl-hud').innerHTML = '';
    unlockPage();
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    // While a menu is up the game gets no keys. Escape opens and closes the pause menu.
    window.addEventListener('keydown', e => {
      if (!opened) return;
      if (e.key === 'Escape' && !document.querySelector('.nw-info:not([hidden])')) {
        e.stopImmediatePropagation();
        if (menu) hideMenu(); else pause();
        return;
      }
      if (!menu) return;
      e.stopImmediatePropagation();
      const onControl = e.target && /^(BUTTON|INPUT)$/.test(e.target.tagName);
      if ((e.key === ' ' || e.key === 'Enter') && !onControl && !e.repeat) { e.preventDefault(); hideMenu(); }
      else if (!onControl && ArcadeUtil.isGameKey(e)) e.preventDefault();
    }, true);
  }
  // Switching apps pauses the game, so nobody loses a life to a phone call.
  if (typeof document !== 'undefined' && document && document.addEventListener) {
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  }

  return { open, ready, close, pause, isOpen: () => opened, setButtons, buttonsOn };
})();
