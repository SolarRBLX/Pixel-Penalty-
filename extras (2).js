// Lucky Spin wheel. Load AFTER the main game script.
(() => {
  const menu = $('#menu');
  const button = (text, parent, fn) => {
    const b = document.createElement('button');
    b.textContent = text; b.onclick = fn; parent.append(b); return b;
  };

  // ---------- Lucky Spin (game coins only, never real money) ----------
  const COST_SPIN = 20, DAILY_MAX = 10;
  const PRIZES = [
    { icon: '❌', name: 'Missed Shot', coins: 0, odds: 30, col: '#64748b' },
    { icon: '💰', name: 'Coin Bag', coins: 10, odds: 35, col: '#4aa3ff' },
    { icon: '👟', name: 'Golden Boot', coins: 20, odds: 20, col: '#3df05a' },
    { icon: '🏆', name: 'Trophy', coins: 50, odds: 11, col: '#b565ff' },
    // Player prizes pay coins instead if you already own them all
    { icon: '⭐', name: 'Rare Player', coins: 50, odds: 3, col: '#ffc933', player: c => c > 0 && c <= 80 },
    { icon: '👑', name: 'Star Player', coins: 150, odds: 1, col: '#ff3b6b', player: c => c > 80 }
  ];
  const roster = () => [...ST.map((x, i) => ['s', i, x]), ...KP.map((x, i) => ['k', i, x])];
  // Pixel picture of a player, drawn with the game's own sprites
  function picture(kind, i, size) {
    const c = document.createElement('canvas');
    c.width = 36; c.height = 50; paint(c, kind, i, 0);
    c.style.cssText = `width:${size * .72}px;height:${size}px;image-rendering:pixelated`;
    return c;
  }
  let angle = 0, spinning = false;

  const panel = document.createElement('div');
  panel.className = 'p'; panel.hidden = true;
  panel.innerHTML = '<h2>🎡 LUCKY SPIN</h2><div id="spCoins"></div>' +
    '<div style="font-size:22px">▼</div>' +
    '<div id="wheel" style="width:180px;height:180px;margin:-8px auto 0;border-radius:50%;border:4px solid #000;transition:transform 3s cubic-bezier(.15,.7,.2,1)"></div>' +
    '<div id="spMsg"></div><div id="spList" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:10px"></div>';
  panel.style.cssText = 'max-height:100%;overflow-y:auto;touch-action:pan-y;padding:12px 0';
  $('#ui').append(panel);
  PRIZES.forEach(p => {
    const d = document.createElement('div'), t = document.createElement('div');
    d.style.cssText = `background:#1e293b;border:3px solid ${p.col};padding:4px`;
    const found = p.player && roster().find(r => p.player(COST[r[2].n]));
    if (found) d.append(picture(found[0], found[1], 40));
    else { const e = document.createElement('div'); e.textContent = p.icon; e.style.fontSize = '28px'; d.append(e); }
    t.textContent = `${p.name}${p.coins && !p.player ? ' ⚽' + p.coins : ''} · ${p.odds}%`;
    d.append(t); $('#spList').append(d);
  });

  let from = 0;
  $('#wheel').style.background = 'conic-gradient(' + PRIZES.map(p => {
    const s = `${p.col} ${from}% ${from + p.odds}%`; from += p.odds; return s;
  }).join(',') + ')';

  const today = () => new Date().toDateString();
  const used = () => (prof.spin && prof.spin.day === today() ? prof.spin.n : 0);

  const coinBtn = button(`SPIN · ⚽ ${COST_SPIN}`, panel, () => {
    if (spinning || prof.coins < COST_SPIN || used() >= DAILY_MAX) return;
    prof.coins -= COST_SPIN; spin();
  });
  const adBtn = button('📺 WATCH AD: FREE SPIN', panel, () => {
    if (spinning || used() >= DAILY_MAX) return;
    spinning = true; refresh();
    ad('rewarded', ok => { spinning = false; if (ok) spin(); else refresh(); });
  });
  const backBtn = button('BACK', panel, () => { panel.hidden = true; menu.hidden = false; });
  backBtn.style.background = '#ddd';

  function refresh() {
    $('#spCoins').textContent = `⚽ ${prof.coins} · ${DAILY_MAX - used()} spins left today`;
    coinBtn.disabled = spinning || prof.coins < COST_SPIN || used() >= DAILY_MAX;
    adBtn.disabled = spinning || used() >= DAILY_MAX;
    adBtn.hidden = !cgOn; // rewarded ads currently work only on CrazyGames
    backBtn.disabled = spinning;
  }

  function spin() {
    spinning = true;
    let r = Math.random() * 100, start = 0, i = 0;
    while (r >= PRIZES[i].odds) { r -= PRIZES[i].odds; start += PRIZES[i].odds; i++; }
    const p = PRIZES[i], mid = (start + p.odds / 2) * 3.6;
    const locked = p.player ? roster().filter(x => p.player(COST[x[2].n]) && !owned(x[2])) : [];
    const got = locked[Math.floor(Math.random() * locked.length)];
    prof.spin = { day: today(), n: used() + 1 };
    if (got) prof.own[got[2].n] = 1; else prof.coins += p.coins;
    saveProf(); // saved first, so closing the page loses nothing
    if (got) cgProgress();
    angle += 1800 + ((360 - mid - (angle % 360) + 360) % 360);
    $('#wheel').style.transform = `rotate(${angle}deg)`;
    $('#spMsg').textContent = 'Spinning…';
    refresh();
    $('#spCoins').textContent = '…';
    setTimeout(() => {
      spinning = false;
      const m = $('#spMsg');
      m.textContent = got ? `${p.icon} You unlocked ${got[2].n}!` : p.coins ? `${p.icon} ${p.name}: ⚽ ${p.coins}!` : 'No prize this time.';
      if (got) { m.append(document.createElement('br'), picture(got[0], got[1], 80)); }
      refresh();
    }, 3100);
  }

  button('🎡 LUCKY SPIN', menu, () => { menu.hidden = true; panel.hidden = false; $('#spMsg').textContent = ''; refresh(); });
})();
