// Lucky Spin wheel. Load AFTER the main game script.
(() => {
  const menu = $('#menu');
  const button = (text, parent, fn) => {
    const b = document.createElement('button');
    b.textContent = text; b.onclick = fn; parent.append(b); return b;
  };

  // ---------- Lucky Spin (game coins only, never real money) ----------
  const COST_SPIN = 20, DAILY_MAX = 10;
  const PRIZES = [ // [coins, chance %, colour]
    [0, 30, '#64748b'], [10, 35, '#4aa3ff'], [20, 20, '#3df05a'],
    [50, 12, '#b565ff'], [150, 3, '#ffc933']
  ];
  let angle = 0, spinning = false;

  const panel = document.createElement('div');
  panel.className = 'p'; panel.hidden = true;
  panel.innerHTML = '<h2>🎡 LUCKY SPIN</h2><div id="spCoins"></div>' +
    '<div style="font-size:22px">▼</div>' +
    '<div id="wheel" style="width:180px;height:180px;margin:-8px auto 0;border-radius:50%;border:4px solid #000;transition:transform 3s cubic-bezier(.15,.7,.2,1)"></div>' +
    '<div id="spMsg"></div><div style="font-size:11px">' +
    PRIZES.map(p => `<span style="color:${p[2]}">■</span> ${p[0]} ⚽: ${p[1]}%`).join(' · ') + '</div>';
  $('#ui').append(panel);

  let from = 0;
  $('#wheel').style.background = 'conic-gradient(' + PRIZES.map(p => {
    const s = `${p[2]} ${from}% ${from + p[1]}%`; from += p[1]; return s;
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
    while (r >= PRIZES[i][1]) { r -= PRIZES[i][1]; start += PRIZES[i][1]; i++; }
    const win = PRIZES[i][0], mid = (start + PRIZES[i][1] / 2) * 3.6;
    prof.spin = { day: today(), n: used() + 1 };
    prof.coins += win; saveProf(); // saved first, so closing the page loses nothing
    angle += 1800 + ((360 - mid - (angle % 360) + 360) % 360);
    $('#wheel').style.transform = `rotate(${angle}deg)`;
    $('#spMsg').textContent = 'Spinning…';
    refresh();
    $('#spCoins').textContent = '…';
    setTimeout(() => {
      spinning = false;
      $('#spMsg').textContent = win ? `You won ⚽ ${win}!` : 'No prize this time.';
      refresh();
    }, 3100);
  }

  button('🎡 LUCKY SPIN', menu, () => { menu.hidden = true; panel.hidden = false; $('#spMsg').textContent = ''; refresh(); });
})();
