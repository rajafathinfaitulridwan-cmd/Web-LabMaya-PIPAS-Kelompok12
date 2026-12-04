/* ═══════════════════════════════════════════════════════════
   LAB MAYA PIPAS – Biodiesel v2
   Tahap 1: Esterifikasi | Tahap 2: Transesterifikasi | Pemurnian | Kuis
═══════════════════════════════════════════════════════════ */
'use strict';

/* ══════════════════════
   0. WELCOME SCREEN & NAMA
══════════════════════ */
(function initWelcome() {
  const screen       = document.getElementById('welcome-screen');
  const form         = document.getElementById('welcome-form');
  const input        = document.getElementById('wc-name-input');
  const submitBtn    = document.getElementById('wc-submit');
  const greetingDiv  = document.getElementById('hero-greeting');
  const greetingText = document.getElementById('hero-greeting-text');

  if (!screen || !form || !input) return;

  // Cek localStorage — sudah pernah masuk?
  const savedName = localStorage.getItem('labUserName');
  if (savedName && savedName.trim()) {
    // Langsung hide welcome screen & tampil sapaan
    screen.classList.add('hiding');
    setTimeout(() => { screen.style.display = 'none'; }, 600);
    showGreeting(savedName);
    addNameToNav(savedName);
  } else {
    // Belum pernah — tampilkan welcome screen
    screen.style.display = 'flex';
  }

  // Handle form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }

    // Simpan ke localStorage
    localStorage.setItem('labUserName', name);

    // Animasi keluar
    screen.classList.add('hiding');
    setTimeout(() => { screen.style.display = 'none'; }, 600);

    // Tampilkan sapaan
    showGreeting(name);
    addNameToNav(name);
  });

  // Validasi input real-time
  input.addEventListener('input', () => {
    const valid = input.value.trim().length >= 2;
    submitBtn.disabled = !valid;
  });

  function showGreeting(name) {
    if (!greetingDiv || !greetingText) return;
    greetingText.textContent = `Halo ${name}, Selamat Datang! 👋`;
    greetingDiv.style.display = 'block';
  }

  function addNameToNav(name) {
    const navBrand = document.querySelector('.nav-brand');
    if (!navBrand) return;
    // Cek sudah ada atau belum
    if (document.querySelector('.nav-user-name')) return;
    const span = document.createElement('span');
    span.className = 'nav-user-name';
    span.textContent = `👤 ${name}`;
    navBrand.appendChild(span);
  }
})();

/* ══════════════════════
   1. NAVBAR & SCROLL
══════════════════════ */
(function initNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const links     = document.querySelectorAll('.nav-link');

  hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  links.forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

  const sections = document.querySelectorAll('section[id]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const a = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
})();

/* ══════════════════════
   2. SCROLL REVEAL
══════════════════════ */
(function initAOS() {
  const els = document.querySelectorAll('[data-aos]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('aos-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

/* ════════════════════════════════════════════════
   SHARED: Lab visual helpers
════════════════════════════════════════════════ */
function spawnSvgBubble(gEl, minX, maxX, centerY) {
  if (!gEl) return;
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  const r = 1.5 + Math.random() * 2;
  c.setAttribute('cx', minX + Math.random() * (maxX - minX));
  c.setAttribute('cy', centerY);
  c.setAttribute('r', r);
  c.setAttribute('fill', 'rgba(255,255,255,0.5)');
  c.style.animation = `svgBubble ${0.7 + Math.random() * 0.9}s ease-in forwards`;
  gEl.appendChild(c);
  setTimeout(() => c.remove(), 1800);
}

function setThermo(fillEl, valEl, currentTemp, maxTemp) {
  if (!fillEl) return;
  const pct = Math.min(100, (currentTemp / maxTemp) * 100);
  fillEl.style.height = pct + '%';
  if (valEl) valEl.textContent = Math.round(currentTemp) + '°C';
  fillEl.style.background = currentTemp > 80
    ? 'linear-gradient(to top,#ff3b30,#ff7c2a)'
    : currentTemp > 50
    ? 'linear-gradient(to top,#ff7c2a,#ffd60a)'
    : 'linear-gradient(to top,#ffd60a,#00e5ff)';
}

function activateHotplate(spinEl, ledEl, surfEl, color) {
  if (spinEl)  { spinEl.style.opacity = '1'; spinEl.style.animationDuration = '0.5s'; }
  if (ledEl)   { ledEl.style.background = color || '#00e5ff'; ledEl.style.boxShadow = `0 0 8px ${color || '#00e5ff'}`; }
  if (surfEl)  surfEl.classList.add('hot');
}

function deactivateHotplate(spinEl, ledEl, surfEl) {
  if (spinEl)  { spinEl.style.opacity = '0'; spinEl.style.animationDuration = '99s'; }
  if (ledEl)   { ledEl.style.background = '#333'; ledEl.style.boxShadow = 'none'; }
  if (surfEl)  surfEl.classList.remove('hot');
}

/* ══════════════════════════════════════════════════════
   3. SIMULASI TAHAP 1 — ESTERIFIKASI
══════════════════════════════════════════════════════ */
(function initTahap1() {
  /* Sliders */
  const fields = {
    oil:     { el: document.getElementById('t1-oil'),      val: document.getElementById('t1-oil-val'),      suffix: ' mL', dec: 0 },
    meth:    { el: document.getElementById('t1-methanol'), val: document.getElementById('t1-methanol-val'), suffix: '%',   dec: 0 },
    acid:    { el: document.getElementById('t1-acid'),     val: document.getElementById('t1-acid-val'),     suffix: '%',   dec: 1 },
    temp:    { el: document.getElementById('t1-temp'),     val: document.getElementById('t1-temp-val'),     suffix: '°C',  dec: 0 },
  };
  Object.values(fields).forEach(({ el, val, suffix, dec }) => {
    if (el) el.addEventListener('input', () => { val.textContent = parseFloat(el.value).toFixed(dec) + suffix; });
  });

  /* Lab elements */
  const beakerLiq   = document.getElementById('t1-beaker-liquid');
  const beakerBubs  = document.getElementById('t1-beaker-bubbles');
  const stirrer     = document.getElementById('t1-stirrer');
  const hpSpin      = document.getElementById('t1-hp-spin');
  const hpLed       = document.getElementById('t1-hp-led');
  const hpSurf      = document.getElementById('t1-hp-surface');
  const steam       = document.getElementById('t1-steam');
  const thermoFill  = document.getElementById('t1-thermo-fill');
  const thermoVal   = document.getElementById('t1-thermo-val');
  const tempBadge   = document.getElementById('t1-temp-badge');
  const gukurLiq    = document.getElementById('t1-gukur-liq');
  const label       = document.getElementById('t1-label');
  const progBar     = document.getElementById('t1-progress');
  const progPct     = document.getElementById('t1-progress-pct');
  const resultsEl   = document.getElementById('t1-results');
  const t1ToT2      = document.getElementById('t1-to-t2');
  const runBtn      = document.getElementById('t1-run-btn');
  const resetBtn    = document.getElementById('t1-reset-btn');

  let interval = null;
  let stirAngle = 0;
  let stirActive = false;

  function animateStirrer() {
    if (!stirActive) return;
    stirAngle += 3;
    if (stirrer) {
      stirrer.style.transformOrigin = '35px 87px';
      stirrer.style.transform = `rotate(${stirAngle}deg)`;
    }
    requestAnimationFrame(animateStirrer);
  }

  function resetVisual() {
    stirActive = false;
    if (beakerLiq)  { beakerLiq.setAttribute('y','90'); beakerLiq.setAttribute('height','0'); }
    if (beakerBubs) beakerBubs.innerHTML = '';
    if (steam)      steam.classList.remove('active');
    if (gukurLiq)   { gukurLiq.setAttribute('y','88'); gukurLiq.setAttribute('height','0'); }
    if (tempBadge)  tempBadge.textContent = '– °C';
    deactivateHotplate(hpSpin, hpLed, hpSurf);
    setThermo(thermoFill, thermoVal, 0, 100);
    if (stirrer) stirrer.style.transform = '';
  }

  function updateVisual(progress, temp) {
    const curTemp = Math.min(temp, 15 + progress * (temp / 100) * 1.2);

    setThermo(thermoFill, thermoVal, curTemp, 100);
    if (tempBadge) tempBadge.textContent = Math.round(curTemp) + '°C';

    // Beaker liquid fill
    if (beakerLiq) {
      const h = Math.min(55, progress * 0.55);
      beakerLiq.setAttribute('y', 90 - h);
      beakerLiq.setAttribute('height', h);
    }

    // Gelas ukur (methanol) drains as it's added
    if (gukurLiq) {
      const h = Math.max(0, 30 - progress * 0.3);
      gukurLiq.setAttribute('y', 88 - h);
      gukurLiq.setAttribute('height', h);
    }

    // Steam when hot
    if (steam) {
      if (curTemp >= 50) steam.classList.add('active');
      else steam.classList.remove('active');
    }

    // Stirrer starts at 20%
    if (progress >= 20 && !stirActive) {
      stirActive = true;
      activateHotplate(hpSpin, hpLed, hpSurf, '#ff7c2a');
      animateStirrer();
    }

    // Bubbles when hot
    if (curTemp >= 50 && progress % 10 === 0) spawnSvgBubble(beakerBubs, 20, 50, 85);
  }

  runBtn.addEventListener('click', () => { if (!interval) run(); });
  resetBtn.addEventListener('click', reset);

  function reset() {
    clearInterval(interval); interval = null;
    label.textContent = '⚗️ Siap — Esterifikasi Tahap 1';
    progBar.style.width = '0%'; progPct.textContent = '0%';
    resultsEl.className = 'sim-results-idle';
    resultsEl.innerHTML = '<p class="sim-hint">Jalankan esterifikasi untuk melihat hasil.</p>';
    if (t1ToT2) t1ToT2.style.display = 'none';
    runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Esterifikasi';
    resetVisual();
  }

  function run() {
    const oilVol  = parseInt(fields.oil.el.value, 10);
    const meth    = parseFloat(fields.meth.el.value);
    const acid    = parseFloat(fields.acid.el.value);
    const temp    = parseInt(fields.temp.el.value, 10);
    const oilType = document.getElementById('t1-oil-type').value;

    runBtn.disabled = true; runBtn.textContent = '⏳ Esterifikasi…';
    label.textContent = '🌡️ Memanaskan minyak…';
    if (t1ToT2) t1ToT2.style.display = 'none';

    // Fill gelas ukur with methanol
    if (gukurLiq) { gukurLiq.setAttribute('y','58'); gukurLiq.setAttribute('height','30'); }

    activateHotplate(hpSpin, hpLed, hpSurf, '#ff7c2a');

    let p = 0;
    interval = setInterval(() => {
      p++;
      progBar.style.width = p + '%';
      progPct.textContent = p + '%';
      updateVisual(p, temp);

      if      (p < 15)  label.textContent = '🌡️ Memanaskan minyak jelantah ke ' + temp + '°C…';
      else if (p < 30)  label.textContent = '⚗️ Mencampur metanol + H₂SO₄ dalam gelas ukur…';
      else if (p < 50)  label.textContent = '🔄 Menuangkan campuran ke minyak panas, stirrer aktif…';
      else if (p < 75)  label.textContent = '⚡ Reaksi esterifikasi berlangsung — FFA menurun…';
      else if (p < 95)  label.textContent = '🧪 Menyiapkan hasil esterifikasi untuk Tahap 2…';
      else if (p >= 100) {
        label.textContent = '✅ Tahap 1 Esterifikasi Selesai!';
        clearInterval(interval); interval = null;
        stirActive = false;
        runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Esterifikasi';
        showResults(oilVol, meth, acid, temp, oilType);
      }
    }, 50);
  }

  function showResults(oilVol, meth, acid, temp, oilType) {
    // FFA reduction model
    const ffa0 = oilType === 'jelantah' ? 8.5 : oilType === 'jarak' ? 12 : oilType === 'sawit' ? 3 : 5;
    const tempF = temp >= 55 && temp <= 65 ? 1.0 : temp < 55 ? 0.85 : 0.90;
    const acidF = acid >= 0.9 && acid <= 1.5 ? 1.0 : acid < 0.9 ? 0.88 : 0.90;
    const methF = meth >= 8 && meth <= 15 ? 1.0 : meth < 8 ? 0.85 : 0.90;
    const ffaFinal = Math.max(0.2, ffa0 * (1 - 0.75 * tempF * acidF * methF)).toFixed(2);
    const volOut = (oilVol * 0.97).toFixed(1);
    const convPct = (((ffa0 - parseFloat(ffaFinal)) / ffa0) * 100).toFixed(1);

    function grade(v, good, ok) { return v >= good ? '' : v >= ok ? ' warn' : ' bad'; }

    window.tahap1Result = { oilVol, volOut, ffaFinal, convPct, oilType };

    resultsEl.className = '';
    resultsEl.innerHTML = `
      <div class="result-row"><span class="result-label">FFA Awal</span><span class="result-value warn">${ffa0}%</span></div>
      <div class="result-row"><span class="result-label">FFA Setelah Esterifikasi</span><span class="result-value${grade(parseFloat(ffaFinal)<2?10:0,8,4)}">${ffaFinal}%</span></div>
      <div class="result-row"><span class="result-label">Reduksi FFA</span><span class="result-value">${convPct}%</span></div>
      <div class="result-row"><span class="result-label">Volume Hasil</span><span class="result-value">${volOut} mL</span></div>
      <div class="result-score">
        <div class="score-num">${convPct}%</div>
        <p>Reduksi FFA${parseFloat(convPct) >= 70 ? ' — Baik, lanjut Tahap 2 ✅' : ' — Kurang optimal ⚠️'}</p>
      </div>
      <div style="margin-top:10px;font-size:0.75rem;color:var(--cyan);background:rgba(0,229,255,0.07);border-radius:8px;padding:8px 10px">
        💡 FFA di bawah 2% agar Tahap 2 tidak menghasilkan sabun berlebih.
      </div>
    `;

    if (t1ToT2) {
      t1ToT2.style.display = 'block';
      document.getElementById('t1t2-vol-display').textContent = '📦 Volume: ' + volOut + ' mL';
      document.getElementById('t1t2-ffa-display').textContent = '🧪 FFA tersisa: ' + ffaFinal + '%';
    }

    // Auto-fill Tahap 2
    const t2Vol = document.getElementById('t2-oil-vol');
    const t2Prev = document.getElementById('t2-prev-val');
    if (t2Vol) t2Vol.value = volOut;
    if (t2Prev) { t2Prev.textContent = `Konversi FFA ${convPct}% · ${volOut} mL`; t2Prev.className = 's2-prev-value linked'; }
  }
})();

/* ══════════════════════════════════════════════════════
   4. SIMULASI TAHAP 2 — TRANSESTERIFIKASI
══════════════════════════════════════════════════════ */
(function initTahap2() {
  const fields = {
    meth: { el: document.getElementById('t2-methanol'), val: document.getElementById('t2-methanol-val'), suffix: '%',    dec: 0 },
    koh:  { el: document.getElementById('t2-koh'),      val: document.getElementById('t2-koh-val'),      suffix: '%',    dec: 1 },
    temp: { el: document.getElementById('t2-temp'),     val: document.getElementById('t2-temp-val'),     suffix: '°C',   dec: 0 },
    time: { el: document.getElementById('t2-time'),     val: document.getElementById('t2-time-val'),     suffix: ' mnt', dec: 0 },
  };
  Object.values(fields).forEach(({ el, val, suffix, dec }) => {
    if (el) el.addEventListener('input', () => { val.textContent = parseFloat(el.value).toFixed(dec) + suffix; });
  });

  const wbWater    = document.getElementById('t2-wb-water');
  const wbSteam    = document.getElementById('t2-steam');
  const tempBadge  = document.getElementById('t2-temp-badge');
  const hpSpin     = document.getElementById('t2-hp-spin');
  const hpLed      = document.getElementById('t2-hp-led');
  const hpSurf     = document.getElementById('t2-hp-surface');
  const flaskLiq   = document.getElementById('t2-flask-liquid');
  const flaskBubs  = document.getElementById('t2-flask-bubbles');
  const flaskTherm = document.getElementById('t2-flask-thermo');
  const stirrer    = document.getElementById('t2-stirrer');
  const sepFunnel  = document.getElementById('t2-sep-funnel');
  const spfGly     = document.getElementById('t2-spf-glycerol');
  const spfBio     = document.getElementById('t2-spf-biodiesel');
  const thermoFill = document.getElementById('t2-thermo-fill');
  const thermoVal  = document.getElementById('t2-thermo-val');
  const label      = document.getElementById('t2-label');
  const progBar    = document.getElementById('t2-progress');
  const progPct    = document.getElementById('t2-progress-pct');
  const resultsEl  = document.getElementById('t2-results');
  const runBtn     = document.getElementById('t2-run-btn');
  const resetBtn   = document.getElementById('t2-reset-btn');

  let interval = null;
  let stirAngle = 0;
  let stirActive = false;

  function animateStirrer() {
    if (!stirActive) return;
    stirAngle += 2.5;
    if (stirrer) { stirrer.style.transformOrigin = '40px 98px'; stirrer.style.transform = `rotate(${stirAngle}deg)`; }
    requestAnimationFrame(animateStirrer);
  }

  function resetVisual() {
    stirActive = false;
    if (wbWater)   { wbWater.style.height = '0%'; wbWater.style.background = '#1a6090'; }
    if (wbSteam)   wbSteam.classList.remove('active');
    if (tempBadge) tempBadge.textContent = '– °C';
    if (flaskLiq)  { flaskLiq.setAttribute('y','100'); flaskLiq.setAttribute('height','0'); }
    if (flaskBubs) flaskBubs.innerHTML = '';
    if (sepFunnel) sepFunnel.style.opacity = '0.3';
    if (spfGly)    { spfGly.setAttribute('y','120'); spfGly.setAttribute('height','0'); }
    if (spfBio)    { spfBio.setAttribute('y','120'); spfBio.setAttribute('height','0'); }
    if (flaskTherm){ flaskTherm.setAttribute('y','20'); flaskTherm.setAttribute('height','3'); }
    if (stirrer)   stirrer.style.transform = '';
    deactivateHotplate(hpSpin, hpLed, hpSurf);
    setThermo(thermoFill, thermoVal, 0, 100);
  }

  function updateVisual(progress, temp) {
    const curTemp = Math.min(temp, 10 + progress * (temp / 100) * 1.3);
    setThermo(thermoFill, thermoVal, curTemp, 100);
    if (tempBadge) tempBadge.textContent = Math.round(curTemp) + '°C';

    // Water bath
    if (wbWater) {
      const wl = Math.min(68, progress * 0.68);
      wbWater.style.height = wl + '%';
      const heat = Math.min(1, curTemp / 100);
      const r = Math.round(26 + heat * 180), g = Math.round(96 + heat * 20), b = Math.round(144 - heat * 80);
      wbWater.style.background = `rgb(${r},${g},${b})`;
    }
    if (wbSteam) { if (curTemp >= 55) wbSteam.classList.add('active'); else wbSteam.classList.remove('active'); }

    // Flask liquid
    if (flaskLiq) {
      const h = Math.min(58, progress * 0.58);
      flaskLiq.setAttribute('y', 100 - h);
      flaskLiq.setAttribute('height', h);
      flaskLiq.setAttribute('fill', progress > 50 ? '#d4a017' : '#c8900a');
    }

    // Flask thermometer mercury
    if (flaskTherm) {
      const mh = Math.min(16, (curTemp / temp) * 16);
      flaskTherm.setAttribute('y', 24 - mh);
      flaskTherm.setAttribute('height', mh);
      flaskTherm.setAttribute('fill', curTemp > 70 ? '#ff3b30' : curTemp > 50 ? '#ff7c2a' : '#ffd60a');
    }

    // Stirrer starts at 15%
    if (progress >= 15 && !stirActive) {
      stirActive = true;
      activateHotplate(hpSpin, hpLed, hpSurf, '#00e5ff');
      animateStirrer();
    }

    // Flask bubbles
    if (curTemp >= 50 && progress % 8 === 0) spawnSvgBubble(flaskBubs, 20, 60, 95);

    // Corong pisah at 80%
    if (progress >= 80) {
      if (sepFunnel) sepFunnel.style.opacity = '1';
      const glyH = Math.min(28, (progress - 80) * 1.4);
      const bioH = Math.min(32, (progress - 80) * 1.6);
      if (spfGly) { spfGly.setAttribute('y', 120 - glyH); spfGly.setAttribute('height', glyH); }
      if (spfBio) { spfBio.setAttribute('y', 120 - glyH - bioH); spfBio.setAttribute('height', bioH); }
    }
  }

  runBtn.addEventListener('click', () => { if (!interval) run(); });
  resetBtn.addEventListener('click', reset);

  function reset() {
    clearInterval(interval); interval = null;
    label.textContent = '🔄 Siap — Transesterifikasi Tahap 2';
    progBar.style.width = '0%'; progPct.textContent = '0%';
    resultsEl.className = 'sim-results-idle';
    resultsEl.innerHTML = '<p class="sim-hint">Jalankan transesterifikasi untuk melihat hasil.</p>';
    runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Transesterifikasi';
    resetVisual();
  }

  function run() {
    const oilVol = parseFloat(document.getElementById('t2-oil-vol').value) || 95;
    const meth   = parseFloat(fields.meth.el.value);
    const koh    = parseFloat(fields.koh.el.value);
    const temp   = parseInt(fields.temp.el.value, 10);
    const time   = parseInt(fields.time.el.value, 10);

    runBtn.disabled = true; runBtn.textContent = '⏳ Transesterifikasi…';
    label.textContent = '🌡️ Memanaskan Water Bath…';

    let p = 0;
    interval = setInterval(() => {
      p++;
      progBar.style.width = p + '%';
      progPct.textContent = p + '%';
      updateVisual(p, temp);

      if      (p < 12)  label.textContent = '🌡️ Memanaskan Water Bath hingga ' + temp + '°C…';
      else if (p < 25)  label.textContent = '⚗️ Melarutkan KOH dalam Metanol — membuat Methoxide…';
      else if (p < 40)  label.textContent = '🧴 Menuangkan Methoxide ke dalam Labu Leher Tiga…';
      else if (p < 65)  label.textContent = '🔄 Stirrer aktif — Transesterifikasi berlangsung ' + time + ' mnt…';
      else if (p < 80)  label.textContent = '⚡ Reaksi mendekati sempurna — trigliserida → FAME…';
      else if (p < 92)  label.textContent = '🫧 Menuang ke Corong Pisah — lapisan mulai terbentuk…';
      else if (p < 100) label.textContent = '🟡 Memisahkan Gliserol (bawah) dari Biodiesel (atas)…';
      else {
        label.textContent = '✅ Tahap 2 Transesterifikasi Selesai!';
        clearInterval(interval); interval = null;
        stirActive = false;
        runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Transesterifikasi';
        showResults(oilVol, meth, koh, temp, time);
      }
    }, 50);
  }

  function showResults(oilVol, meth, koh, temp, time) {
    const tempF = temp === 60 ? 1.0 : (temp >= 55 && temp <= 65 ? 0.97 : temp < 55 ? 0.82 : 0.88);
    const methF = meth >= 18 && meth <= 25 ? 1.0 : meth < 15 ? 0.75 : meth > 50 ? 0.72 : meth > 35 ? 0.82 : 0.93;
    const kohF  = koh >= 0.9 && koh <= 1.2 ? 1.0 : koh < 0.9 ? 0.9 : 0.85;
    const timeF = time >= 60 ? 1.0 : time >= 45 ? 0.95 : 0.85;
    const ffa   = window.tahap1Result ? parseFloat(window.tahap1Result.ffaFinal) : 5;
    const ffaF  = ffa < 2 ? 1.0 : ffa < 5 ? 0.90 : 0.75;

    const yieldPct    = Math.min(97, 93 * tempF * methF * kohF * timeF * ffaF).toFixed(1);
    const biodieselVol= (oilVol * parseFloat(yieldPct) / 100 * 0.88).toFixed(1);
    const glycerolVol = (oilVol * 0.1).toFixed(1);
    const methanolUsed= (oilVol * meth / 100).toFixed(1);
    const purity      = (parseFloat(yieldPct) > 85 ? 82 + (parseFloat(yieldPct) - 85) * 0.5 : parseFloat(yieldPct) * 0.90).toFixed(1);
    const viscosity   = (5.5 + (100 - parseFloat(yieldPct)) * 0.06).toFixed(2);
    const sapoWarn    = meth > 40;

    function g(v, good, ok) { return parseFloat(v) >= good ? '' : parseFloat(v) >= ok ? ' warn' : ' bad'; }

    window.tahap2Result = { biodieselVol, yieldPct, purity, viscosity, oilVol };

    resultsEl.className = '';
    resultsEl.innerHTML = `
      ${sapoWarn ? `<div class="result-warn-box">⚠️ Metanol ${meth}% terlalu tinggi → risiko saponifikasi! Optimal: 18–25%.</div>` : ''}
      <div class="result-row"><span class="result-label">Volume Biodiesel Mentah</span><span class="result-value">${biodieselVol} mL</span></div>
      <div class="result-row"><span class="result-label">Volume Gliserol</span><span class="result-value" style="color:var(--purple)">${glycerolVol} mL</span></div>
      <div class="result-row"><span class="result-label">Metanol Digunakan</span><span class="result-value" style="color:var(--cyan)">${methanolUsed} mL</span></div>
      <div class="result-row"><span class="result-label">Konversi Reaksi</span><span class="result-value${g(yieldPct,88,70)}">${yieldPct}%</span></div>
      <div class="result-row"><span class="result-label">Kemurnian FAME (mentah)</span><span class="result-value${g(purity,88,70)}">${purity}%</span></div>
      <div class="result-row"><span class="result-label">Viskositas (cSt)</span><span class="result-value">${viscosity}</span></div>
      <div class="result-score">
        <div class="score-num">${yieldPct}%</div>
        <p>Konversi${parseFloat(yieldPct) >= 88 ? ' — Baik ✅ lanjut Pemurnian' : parseFloat(yieldPct) >= 70 ? ' — Cukup ⚠️' : ' — Rendah ❌'}</p>
      </div>
    `;

    // Auto-fill Pemurnian
    const pmVol = document.getElementById('pm-vol');
    const pmPrev = document.getElementById('pm-prev-val');
    if (pmVol) pmVol.value = biodieselVol;
    if (pmPrev) { pmPrev.textContent = `Yield ${yieldPct}% · ${biodieselVol} mL`; pmPrev.className = 's2-prev-value linked'; }
  }
})();

/* ══════════════════════════════════════════════════════
   5. PEMURNIAN BIODIESEL
══════════════════════════════════════════════════════ */
(function initPemurnian() {
  const washEl    = document.getElementById('pm-wash');
  const washVal   = document.getElementById('pm-wash-val');
  const wTempEl   = document.getElementById('pm-wash-temp');
  const wTempVal  = document.getElementById('pm-wash-temp-val');
  if (washEl)   washEl.addEventListener('input',  () => { washVal.textContent  = washEl.value  + '×'; });
  if (wTempEl)  wTempEl.addEventListener('input', () => { wTempVal.textContent = wTempEl.value + '°C'; });

  const spfWater  = document.getElementById('pm-spf-water');
  const spfBio    = document.getElementById('pm-spf-biodiesel');
  const beakerW   = document.getElementById('pm-beaker-water');
  const phStrip   = document.getElementById('pm-ph-strip');
  const phVal     = document.getElementById('pm-ph-val');
  const thermoF   = document.getElementById('pm-thermo-fill');
  const thermoV   = document.getElementById('pm-thermo-val');
  const label     = document.getElementById('pm-label');
  const progBar   = document.getElementById('pm-progress');
  const progPct   = document.getElementById('pm-progress-pct');
  const resultsEl = document.getElementById('pm-results');
  const compDiv   = document.getElementById('pm-comparison');
  const compGrid  = document.getElementById('pm-comp-grid');
  const runBtn    = document.getElementById('pm-run-btn');
  const resetBtn  = document.getElementById('pm-reset-btn');

  let interval = null;

  const phases = [
    { end:12,  label:'💧 Menuangkan air hangat 50°C ke corong pisah…',   bioH:30, watH:20, ph:11 },
    { end:28,  label:'🫧 Kocok perlahan — emulsi sabun terbentuk…',       bioH:40, watH:30, ph:10 },
    { end:45,  label:'⏳ Diamkan — lapisan air memisah ke bawah…',         bioH:45, watH:25, ph: 9 },
    { end:58,  label:'🔽 Drain air pencuci bawah — ulangi pencucian…',    bioH:50, watH:10, ph: 8 },
    { end:70,  label:'🧪 Cek pH air cucian dengan kertas lakmus…',         bioH:55, watH: 5, ph: 7 },
    { end:84,  label:'🔥 Pengeringan 100–130°C — uapkan sisa air…',       bioH:58, watH: 0, ph: 7 },
    { end:93,  label:'🧫 Filtrasi — saring partikel kotoran…',             bioH:56, watH: 0, ph: 7 },
    { end:100, label:'✅ Biodiesel murni siap! pH 7 · SNI-ready.',          bioH:54, watH: 0, ph: 7 },
  ];

  function phColor(ph) {
    if (ph >= 11) return '#ff3b30';
    if (ph >= 10) return '#ff7c2a';
    if (ph >= 9)  return '#ffd60a';
    if (ph >= 8)  return '#90ee90';
    return '#32d74b'; // 7 = neutral green
  }

  function resetVisual() {
    if (spfWater) { spfWater.setAttribute('y','120'); spfWater.setAttribute('height','0'); }
    if (spfBio)   { spfBio.setAttribute('y','120'); spfBio.setAttribute('height','0'); }
    if (beakerW)  { beakerW.setAttribute('y','90'); beakerW.setAttribute('height','0'); }
    if (phStrip)  phStrip.style.background = '#333';
    if (phVal)    phVal.textContent = '?';
    setThermo(thermoF, thermoV, 0, 130);
  }

  function updateVisual(progress, washTemp) {
    const phase = phases.find(ph => progress <= ph.end) || phases[phases.length - 1];

    if (spfBio)   { spfBio.setAttribute('y', 120 - phase.bioH); spfBio.setAttribute('height', phase.bioH); }
    if (spfWater) { spfWater.setAttribute('y', 120 - phase.bioH - phase.watH); spfWater.setAttribute('height', phase.watH); }
    if (beakerW)  { const h = Math.min(40, progress * 0.4); beakerW.setAttribute('y', 90 - h); beakerW.setAttribute('height', h); }

    if (phStrip)  phStrip.style.background = phColor(phase.ph);
    if (phVal)    phVal.textContent = phase.ph;

    // Thermo: 50°C washing, then 100–130°C drying at progress 70+
    const curTemp = progress < 70 ? Math.min(washTemp, 20 + progress * 0.5) : Math.min(130, 50 + (progress - 70) * 2.5);
    setThermo(thermoF, thermoV, curTemp, 130);
  }

  runBtn.addEventListener('click', () => { if (!interval) run(); });
  resetBtn.addEventListener('click', reset);

  function reset() {
    clearInterval(interval); interval = null;
    label.textContent = '🧼 Siap — Pemurnian';
    progBar.style.width = '0%'; progPct.textContent = '0%';
    resultsEl.className = 'sim-results-idle';
    resultsEl.innerHTML = '<p class="sim-hint">Jalankan pemurnian untuk melihat hasil.</p>';
    if (compDiv) compDiv.style.display = 'none';
    runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Pemurnian';
    resetVisual();
  }

  function run() {
    const inputVol = parseFloat(document.getElementById('pm-vol').value) || 80;
    const wash     = parseInt(washEl.value, 10);
    const washTemp = parseInt(wTempEl.value, 10);
    const dryMethod= document.getElementById('pm-dry').value;

    runBtn.disabled = true; runBtn.textContent = '⏳ Memurnikan…';
    label.textContent = '💧 Memulai pencucian…';

    let p = 0;
    interval = setInterval(() => {
      p++;
      progBar.style.width = p + '%';
      progPct.textContent = p + '%';
      updateVisual(p, washTemp);

      const phase = phases.find(ph => p <= ph.end) || phases[phases.length - 1];
      label.textContent = phase.label;

      if (p >= 100) {
        clearInterval(interval); interval = null;
        runBtn.disabled = false; runBtn.textContent = '▶ Jalankan Pemurnian';
        showResults(inputVol, wash, washTemp, dryMethod);
      }
    }, 50);
  }

  function showResults(inputVol, wash, washTemp, dryMethod) {
    const washF = wash >= 4 ? 1.0 : wash === 3 ? 0.96 : wash === 2 ? 0.88 : 0.76;
    const tempF = washTemp === 50 ? 1.0 : washTemp >= 45 && washTemp <= 55 ? 0.97 : washTemp < 45 ? 0.90 : 0.93;
    const dryF  = { '130c': 1.0, '100c': 0.98, na2so4: 0.97, vakum: 0.99 }[dryMethod] || 1.0;

    const basePurity = window.tahap2Result ? parseFloat(window.tahap2Result.purity) : 82;
    const baseVisc   = window.tahap2Result ? parseFloat(window.tahap2Result.viscosity) : 5.5;
    const baseYield  = window.tahap2Result ? parseFloat(window.tahap2Result.yieldPct) : 83;
    const baseVol    = window.tahap2Result ? parseFloat(window.tahap2Result.biodieselVol) : inputVol;

    const finalPurity= Math.min(99.0, basePurity * washF * tempF * dryF + 8).toFixed(1);
    const volLoss    = wash * 2.0 * (1 / washF);
    const finalVol   = Math.max(0, inputVol * (1 - volLoss / 100)).toFixed(1);
    const phResult   = wash >= 3 && washTemp >= 50 ? '7 (Netral ✅)' : wash === 2 ? '8–9 (Belum netral)' : '> 9 (Masih basa)';
    const moisture   = dryMethod === '130c' ? '< 100 ppm' : dryMethod === 'vakum' ? '< 50 ppm' : '< 300 ppm';
    const acidNum    = Math.max(0.05, 0.9 - wash * 0.12 * washF).toFixed(2);
    const finalVisc  = Math.max(2.5, baseVisc - wash * 0.12 * washF).toFixed(2);
    const sniPass    = parseFloat(finalPurity) >= 96.5 && parseFloat(acidNum) <= 0.5 && phResult.includes('7');

    function g(v, good, ok) { return parseFloat(v) >= good ? '' : parseFloat(v) >= ok ? ' warn' : ' bad'; }

    resultsEl.className = '';
    resultsEl.innerHTML = `
      <div class="result-row"><span class="result-label">Volume Biodiesel Murni</span><span class="result-value">${finalVol} mL</span></div>
      <div class="result-row"><span class="result-label">pH Hasil Pencucian</span><span class="result-value${phResult.includes('7') ? '' : ' warn'}">${phResult}</span></div>
      <div class="result-row"><span class="result-label">Kemurnian FAME</span><span class="result-value${g(finalPurity,96.5,90)}">${finalPurity}%</span></div>
      <div class="result-row"><span class="result-label">Kadar Air</span><span class="result-value">${moisture}</span></div>
      <div class="result-row"><span class="result-label">Angka Asam (mg KOH/g)</span><span class="result-value${parseFloat(acidNum) <= 0.5 ? '' : ' warn'}">${acidNum}</span></div>
      <div class="result-row"><span class="result-label">Viskositas (cSt)</span><span class="result-value">${finalVisc}</span></div>
      <div class="result-score" style="background:${sniPass ? 'rgba(0,229,255,0.08)' : 'rgba(255,59,48,0.08)'};border-color:${sniPass ? 'rgba(0,229,255,0.3)' : 'rgba(255,59,48,0.3)'}">
        <div class="score-num" style="color:${sniPass ? 'var(--cyan)' : 'var(--red)'}">${sniPass ? '✅' : '⚠️'}</div>
        <p style="color:${sniPass ? 'var(--cyan)' : 'var(--orange)'}">${sniPass ? 'Memenuhi SNI 7182 — Biodiesel Siap!' : 'Belum memenuhi SNI — tambah pencucian'}</p>
      </div>
    `;

    if (compDiv && compGrid) {
      compDiv.style.display = 'block';
      const rows = [
        { label: 'Parameter',           v1: 'Tahap 2 (Mentah)', v2: 'Pemurnian (Murni)', h: true },
        { label: 'Kemurnian FAME (%)',   v1: basePurity + '%',  v2: finalPurity + '%',   up: parseFloat(finalPurity) > basePurity },
        { label: 'Viskositas (cSt)',     v1: baseVisc,          v2: finalVisc,           up: parseFloat(finalVisc) < baseVisc },
        { label: 'Volume (mL)',          v1: baseVol,           v2: finalVol,            up: false },
        { label: 'Angka Asam',           v1: '0.90',            v2: acidNum,             up: parseFloat(acidNum) < 0.9 },
      ];
      compGrid.innerHTML = rows.map(r => {
        if (r.h) return `<div class="comp-cell header">${r.label}</div><div class="comp-cell header" style="color:var(--orange)">${r.v1}</div><div class="comp-cell header" style="color:var(--cyan)">${r.v2}</div>`;
        const arrow = r.up !== undefined ? (r.up ? ' ↑' : ' ↓') : '';
        return `<div class="comp-cell label">${r.label}</div><div class="comp-cell val1">${r.v1}</div><div class="comp-cell val2${r.up ? ' improved' : ''}">${r.v2}${arrow}</div>`;
      }).join('');
    }
  }
})();

/* ══════════════════════════════════════════════════════
   6. KUIS
══════════════════════════════════════════════════════ */
(function initKuis() {
  const questions = [
    {
      q: 'Tujuan utama Tahap 1 Esterifikasi dalam pembuatan biodiesel dari minyak jelantah adalah…',
      opts: ['Mengubah trigliserida menjadi FAME', 'Menurunkan kadar Asam Lemak Bebas (FFA)', 'Memisahkan gliserol dari biodiesel', 'Menghilangkan sisa air dari biodiesel'],
      ans: 1
    },
    {
      q: 'Katalis yang digunakan pada Tahap 1 Esterifikasi adalah…',
      opts: ['KOH (Kalium Hidroksida)', 'NaOH (Natrium Hidroksida)', 'H₂SO₄ (Asam Sulfat)', 'HCl (Asam Klorida)'],
      ans: 2
    },
    {
      q: 'Reaksi kimia pada Tahap 2 Transesterifikasi menghasilkan…',
      opts: ['FFA dan air', 'FAME (biodiesel) dan gliserol', 'Metanol dan katalis', 'Sabun dan gliserol'],
      ans: 1
    },
    {
      q: 'Alat yang digunakan untuk memisahkan lapisan biodiesel dari gliserol adalah…',
      opts: ['Labu leher tiga', 'Beaker glass', 'Corong pisah (separatory funnel)', 'Gelas ukur'],
      ans: 2
    },
    {
      q: 'Suhu reaksi optimal pada Tahap 2 Transesterifikasi adalah…',
      opts: ['40°C', '60°C', '80°C', '100°C'],
      ans: 1
    },
    {
      q: 'Pencucian biodiesel dengan air hangat 50°C dihentikan ketika…',
      opts: ['Air cucian berwarna kuning', 'pH air cucian mencapai 7 (netral)', 'Volume biodiesel berkurang 50%', 'Biodiesel berubah warna menjadi coklat'],
      ans: 1
    },
    {
      q: 'Mengapa pengeringan biodiesel dilakukan pada suhu 100–130°C?',
      opts: [
        'Untuk meningkatkan viskositas biodiesel',
        'Untuk menghilangkan sisa katalis KOH',
        'Karena air mendidih pada 100°C sehingga semua sisa air teruapkan',
        'Untuk meningkatkan kadar FAME dalam biodiesel'
      ],
      ans: 2
    },
    {
      q: 'Apa yang terjadi jika kadar FFA minyak jelantah tinggi dan langsung di-transesterifikasi tanpa Tahap 1?',
      opts: [
        'Biodiesel terbentuk lebih cepat',
        'Gliserol tidak terbentuk',
        'FFA bereaksi dengan KOH membentuk sabun (saponifikasi) — yield turun drastis',
        'Suhu reaksi meningkat otomatis'
      ],
      ans: 2
    },
    {
      q: 'Kondensor (pendingin balik) dipasang pada labu leher tiga saat Transesterifikasi berfungsi untuk…',
      opts: [
        'Meningkatkan tekanan dalam labu',
        'Mencegah metanol menguap selama pemanasan',
        'Mengukur suhu reaksi',
        'Menyaring kotoran dalam minyak'
      ],
      ans: 1
    },
    {
      q: 'Standar kualitas biodiesel di Indonesia yang harus dipenuhi adalah…',
      opts: ['SNI 7182', 'ISO 9001', 'ASTM D6751', 'EN 14214'],
      ans: 0
    }
  ];

  const container = document.getElementById('quiz-container');
  const resultEl  = document.getElementById('quiz-result');
  if (!container) return;

  questions.forEach((q, qi) => {
    const card = document.createElement('div');
    card.className = 'quiz-card';
    card.dataset.qi = qi;
    card.innerHTML = `
      <span class="quiz-num">Soal ${qi + 1} / ${questions.length}</span>
      <h4>${esc(q.q)}</h4>
      <div class="quiz-options">
        ${q.opts.map((opt, oi) => `
          <label class="quiz-option" data-oi="${oi}">
            <input type="radio" name="q${qi}" value="${oi}"/>
            ${esc(opt)}
          </label>`).join('')}
      </div>`;
    container.appendChild(card);
  });

  const submitRow = document.createElement('div');
  submitRow.className = 'quiz-submit-row';
  submitRow.innerHTML = `<button class="btn btn-primary" id="quiz-submit-btn">✔ Periksa Jawaban</button>`;
  container.appendChild(submitRow);

  document.getElementById('quiz-submit-btn').addEventListener('click', () => {
    let score = 0, answered = 0;
    questions.forEach((q, qi) => {
      const card    = container.querySelector(`[data-qi="${qi}"]`);
      const opts    = card.querySelectorAll('.quiz-option');
      const checked = card.querySelector('input:checked');
      if (checked) {
        answered++;
        const chosen = parseInt(checked.value, 10);
        opts[q.ans].classList.add('correct');
        if (chosen === q.ans) score++;
        else opts[chosen].classList.add('wrong');
        card.querySelectorAll('input').forEach(r => r.disabled = true);
      } else {
        opts[q.ans].classList.add('correct');
      }
    });

    if (answered < questions.length) {
      alert(`⚠️ Masih ada ${questions.length - answered} soal belum dijawab!`);
      return;
    }

    const pct = Math.round((score / questions.length) * 100);
    const msg = pct === 100 ? '🎉 Sempurna! Kamu menguasai materi ini!' :
                pct >= 80   ? '✅ Bagus sekali!' :
                pct >= 60   ? '👍 Cukup baik, terus belajar!' :
                              '📚 Pelajari kembali materi esterifikasi & transesterifikasi!';

    resultEl.classList.remove('hidden');
    resultEl.innerHTML = `
      <h3>${msg}</h3>
      <div class="quiz-score">${score} / ${questions.length}</div>
      <p>Skor kamu: <strong>${pct}%</strong></p>
      <button class="btn btn-outline retry-btn" id="retry-btn">↺ Coba Lagi</button>`;
    document.getElementById('retry-btn').addEventListener('click', () => location.reload());
    submitRow.style.display = 'none';
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
})();


/* ══════════════════════════════════════════════════════
   7. ANIMASI LAB DIAGRAM — TAHAP 2 (SVG realistis)
══════════════════════════════════════════════════════ */
(function initLabDiagram() {
  const svg         = document.getElementById('labdiag-svg');
  const oilLiquid   = document.getElementById('ld-oilbath-liquid');
  const oilHeat     = document.getElementById('ld-oilbath-heat');
  const flaskLiq    = document.getElementById('ld-flask-liquid');
  const bubblesG    = document.getElementById('ld-bubbles');
  const stirrerBar  = document.getElementById('ld-stirrer-bar');
  const mercury     = document.getElementById('ld-thermo-mercury');
  const tempText    = document.getElementById('ld-temp-text');
  const condWater   = document.getElementById('ld-cond-water');
  const steamG      = document.getElementById('ld-steam');

  if (!svg) return;

  let stirAngle   = 0;
  let stirActive  = false;
  let rafId       = null;

  /* Putar stirrer bar terus menerus saat aktif */
  function spinStirrer() {
    if (!stirActive) return;
    stirAngle = (stirAngle + 2.5) % 360;
    if (stirrerBar) stirrerBar.style.transform = `rotate(${stirAngle}deg)`;
    rafId = requestAnimationFrame(spinStirrer);
  }

  /* Spawn gelembung di dalam flask (SVG circle) */
  function spawnBubbleSVG() {
    if (!bubblesG) return;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const x = 185 + Math.random() * 90;
    const r = 2 + Math.random() * 3;
    c.setAttribute('cx', x);
    c.setAttribute('cy', '268');
    c.setAttribute('r', r);
    c.setAttribute('fill', 'rgba(255,255,255,0.45)');
    c.style.animation = `ldBubble ${0.8 + Math.random() * 0.9}s ease-in forwards`;
    bubblesG.appendChild(c);
    setTimeout(() => c.remove(), 1800);
  }

  /* Reset semua ke kondisi idle */
  function resetDiagram() {
    stirActive = false;
    cancelAnimationFrame(rafId);
    if (stirrerBar)  { stirrerBar.style.transform = ''; }
    if (oilLiquid)   oilLiquid.setAttribute('y', '285');
    if (oilHeat)     oilHeat.setAttribute('fill-opacity', '0');
    if (flaskLiq)    { flaskLiq.setAttribute('y', '248'); flaskLiq.setAttribute('height', '32'); }
    if (mercury)     { mercury.setAttribute('y', '208'); mercury.setAttribute('height', '6'); }
    if (tempText)    tempText.textContent = '– °C';
    if (condWater)   condWater.setAttribute('opacity', '0');
    if (steamG)      steamG.setAttribute('opacity', '0');
    if (bubblesG)    bubblesG.innerHTML = '';
    if (svg)         svg.classList.remove('running');
  }

  /* Update visual berdasarkan progress 0–100 dan suhu */
  function updateDiagram(progress, maxTemp) {
    const curTemp = Math.min(maxTemp, 10 + progress * (maxTemp / 100) * 1.3);

    // Suhu badge
    if (tempText) tempText.textContent = Math.round(curTemp) + '°C';

    // Mercury naik (y turun dari 208 ke 192, height naik 6→22)
    if (mercury) {
      const mh = 6 + Math.min(16, (curTemp / maxTemp) * 16);
      mercury.setAttribute('y', 214 - mh);
      mercury.setAttribute('height', mh);
      mercury.setAttribute('fill', curTemp > 70 ? '#ff3b30' : curTemp > 50 ? '#ff7c2a' : '#ffd60a');
    }

    // Oil bath naik (y turun dari 285 ke 262)
    if (oilLiquid) {
      const oilY = 285 - Math.min(23, progress * 0.23);
      oilLiquid.setAttribute('y', oilY);
      oilLiquid.setAttribute('height', 308 - oilY);
    }

    // Oil bath glow saat panas
    if (oilHeat) {
      const opacity = Math.min(0.3, (curTemp / maxTemp) * 0.4);
      oilHeat.setAttribute('fill-opacity', opacity);
      // warna berubah biru→oranye
      const r = Math.round(26 + (curTemp / maxTemp) * 220);
      const g = Math.round(96 + (curTemp / maxTemp) * 30);
      const b = Math.round(144 - (curTemp / maxTemp) * 100);
      oilHeat.setAttribute('fill', `rgb(${r},${g},${b})`);
    }

    // Cairan flask naik (y turun dari 248 ke 220, height naik)
    if (flaskLiq) {
      const fillH = 32 + Math.min(42, progress * 0.42);
      const fillY = 280 - fillH;
      flaskLiq.setAttribute('y', fillY);
      flaskLiq.setAttribute('height', fillH);
      // Warna berubah kuning → emas → coklat saat bereaksi
      if (progress > 60) {
        flaskLiq.setAttribute('fill', '#c8900a');
      } else {
        flaskLiq.setAttribute('fill', 'url(#flaskLiqGrad)');
      }
    }

    // Stirrer mulai berputar di progress 15
    if (progress >= 15 && !stirActive) {
      stirActive = true;
      svg.classList.add('running');
      spinStirrer();
    }

    // Kondensor aktif (air mengalir) di progress 20+
    if (condWater) {
      const opacity = progress >= 20 ? Math.min(0.85, (progress - 20) * 0.03) : 0;
      condWater.setAttribute('opacity', opacity);
    }

    // Steam dari leher flask di progress 50+
    if (steamG) {
      steamG.setAttribute('opacity', progress >= 50 ? '1' : '0');
    }

    // Bubble di progress 40+
    if (progress >= 40 && progress % 10 === 0) spawnBubbleSVG();
  }

  /* Expose ke window agar initTahap2 bisa memanggilnya */
  window.labDiagram = { update: updateDiagram, reset: resetDiagram };
})();

/* ══ Patch initTahap2 untuk pakai labDiagram ══ */
(function patchTahap2() {
  /* Tunggu DOM siap — patch setelah initTahap2 sudah assign event listener */
  const origRun = window.__t2run;

  /* Override updateVisual dengan labDiagram */
  const runBtn   = document.getElementById('t2-run-btn');
  const resetBtn = document.getElementById('t2-reset-btn');
  if (!runBtn || !resetBtn) return;

  /* Intercept reset button — tambahkan reset diagram */
  const origResetClick = resetBtn.onclick;
  resetBtn.addEventListener('click', () => {
    if (window.labDiagram) window.labDiagram.reset();
  });

  /* Intercept progress via MutationObserver pada progress bar */
  const progBar = document.getElementById('t2-progress');
  const tempEl  = document.getElementById('t2-temp');
  if (!progBar) return;

  const mo = new MutationObserver(() => {
    const pct = parseFloat(progBar.style.width) || 0;
    const temp = tempEl ? parseInt(tempEl.value, 10) : 60;
    if (window.labDiagram) window.labDiagram.update(pct, temp);
  });
  mo.observe(progBar, { attributes: true, attributeFilter: ['style'] });

  /* Reset diagram saat reset button diklik */
  resetBtn.addEventListener('click', () => {
    if (window.labDiagram) window.labDiagram.reset();
  });
})();


/* ══════════════════════════════════════════════════════
   8. ANIMASI LAB DIAGRAM — TAHAP 1 (SVG realistis)
══════════════════════════════════════════════════════ */
(function initT1Diagram() {
  const svg        = document.getElementById('t1-labdiag-svg');
  const beakerLiq  = document.getElementById('t1-beaker-liq-diag');
  const bubblesG   = document.getElementById('t1-bub-diag');
  const stirBar    = document.getElementById('t1-stir-diag');
  const mercury    = document.getElementById('t1-mercury-diag');
  const tempText   = document.getElementById('t1-temp-diag');
  const ffaText    = document.getElementById('t1-ffa-diag');
  const hpGlow     = document.getElementById('t1-hp-glow');
  const hpSurf     = document.getElementById('t1-hp-surf-diag');
  const led        = document.getElementById('t1-led-diag');
  const steamG     = document.getElementById('t1-steam-diag');
  const pourArrow  = document.getElementById('t1-pour-arrow');
  const gukurLiq   = document.getElementById('t1-gukur-liq-diag');

  if (!svg) return;

  let stirAngle  = 0;
  let stirActive = false;
  let rafId      = null;

  function spinStirrer() {
    if (!stirActive) return;
    stirAngle = (stirAngle + 3) % 360;
    if (stirBar) {
      stirBar.style.transformOrigin = '108px 235px';
      stirBar.style.transform = `rotate(${stirAngle}deg)`;
    }
    rafId = requestAnimationFrame(spinStirrer);
  }

  function spawnBubble() {
    if (!bubblesG) return;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const x = 72 + Math.random() * 72;
    const r = 2.5 + Math.random() * 3;
    c.setAttribute('cx', x);
    c.setAttribute('cy', '222');
    c.setAttribute('r', r);
    c.setAttribute('fill', 'rgba(255,255,255,0.4)');
    c.style.animation = `t1Bubble ${0.8 + Math.random()}s ease-in forwards`;
    bubblesG.appendChild(c);
    setTimeout(() => c.remove(), 1900);
  }

  function resetT1Diagram() {
    stirActive = false;
    cancelAnimationFrame(rafId);
    if (stirBar)    stirBar.style.transform = '';
    if (beakerLiq)  { beakerLiq.setAttribute('y', '240'); beakerLiq.setAttribute('height', '0'); }
    if (gukurLiq)   { gukurLiq.setAttribute('y', '234'); gukurLiq.setAttribute('height', '0'); }
    if (mercury)    { mercury.setAttribute('y', '208'); mercury.setAttribute('height', '6'); }
    if (tempText)   tempText.textContent = '– °C';
    if (ffaText)    ffaText.textContent = '–%';
    if (hpGlow)     hpGlow.setAttribute('fill-opacity', '0');
    if (hpSurf)     hpSurf.setAttribute('fill', '#1e1e28');
    if (led)        { led.setAttribute('fill', '#333'); }
    if (steamG)     steamG.setAttribute('opacity', '0');
    if (pourArrow)  pourArrow.classList.remove('pouring');
    if (bubblesG)   bubblesG.innerHTML = '';
    if (svg)        svg.classList.remove('running');
  }

  function updateT1Diagram(progress, maxTemp, ffaInit) {
    const curTemp = Math.min(maxTemp, 10 + progress * (maxTemp / 100) * 1.3);

    // Suhu badge
    if (tempText) tempText.textContent = Math.round(curTemp) + '°C';

    // FFA badge: turun seiring progress
    if (ffaText && ffaInit) {
      const remaining = Math.max(0.2, ffaInit * (1 - (progress / 100) * 0.78)).toFixed(1);
      ffaText.textContent = remaining + '%';
      ffaText.setAttribute('fill', parseFloat(remaining) < 2 ? '#32d74b' : parseFloat(remaining) < 5 ? '#ffd60a' : '#ff7c2a');
    }

    // Mercury naik
    if (mercury) {
      const mh = 6 + Math.min(18, (curTemp / maxTemp) * 18);
      mercury.setAttribute('y', 214 - mh);
      mercury.setAttribute('height', mh);
      mercury.setAttribute('fill', curTemp > 70 ? '#ff3b30' : curTemp > 50 ? '#ff7c2a' : '#ffd60a');
    }

    // Cairan minyak naik dalam beaker
    if (beakerLiq) {
      const h = Math.min(140, progress * 1.4);
      beakerLiq.setAttribute('y', 240 - h);
      beakerLiq.setAttribute('height', h);
    }

    // Gelas ukur metanol: mengosong saat 30–60%
    if (gukurLiq) {
      const h = progress < 30 ? 60
              : progress > 60 ? 0
              : Math.max(0, 60 - (progress - 30) * 2);
      gukurLiq.setAttribute('y', 234 - h);
      gukurLiq.setAttribute('height', h);
    }

    // Panah tuang aktif saat 25–50%
    if (pourArrow) {
      if (progress >= 25 && progress <= 55) pourArrow.classList.add('pouring');
      else pourArrow.classList.remove('pouring');
    }

    // Hot plate menyala di progress 10+
    if (progress >= 10) {
      if (hpGlow) {
        const op = Math.min(0.35, (curTemp / maxTemp) * 0.4);
        hpGlow.setAttribute('fill-opacity', op);
        const r = Math.round(80 + (curTemp / maxTemp) * 175);
        hpGlow.setAttribute('fill', `rgb(${r},40,0)`);
      }
      if (hpSurf) hpSurf.setAttribute('fill', `rgba(${Math.round(40 + (curTemp/maxTemp)*60)},20,20,0.9)`);
      if (led)    { led.setAttribute('fill', '#ff7c2a'); }
    }

    // Stirrer mulai berputar di progress 20
    if (progress >= 20 && !stirActive) {
      stirActive = true;
      svg.classList.add('running');
      spinStirrer();
    }

    // Steam saat panas
    if (steamG) steamG.setAttribute('opacity', curTemp >= 50 ? '1' : '0');

    // Bubble saat cukup panas
    if (progress >= 35 && progress % 12 === 0) spawnBubble();
  }

  /* Expose ke window */
  window.t1Diagram = { update: updateT1Diagram, reset: resetT1Diagram };

  /* Pasang MutationObserver pada progress bar Tahap 1 */
  const progBar = document.getElementById('t1-progress');
  const tempEl  = document.getElementById('t1-temp');
  const oilType = document.getElementById('t1-oil-type');
  if (!progBar) return;

  const mo = new MutationObserver(() => {
    const pct    = parseFloat(progBar.style.width) || 0;
    const temp   = tempEl ? parseInt(tempEl.value, 10) : 60;
    const type   = oilType ? oilType.value : 'jelantah';
    const ffaMap = { jelantah: 8.5, jarak: 12, sawit: 3, kedelai: 5 };
    const ffa0   = ffaMap[type] || 8.5;
    updateT1Diagram(pct, temp, ffa0);
  });
  mo.observe(progBar, { attributes: true, attributeFilter: ['style'] });

  /* Reset saat tombol reset diklik */
  const resetBtn = document.getElementById('t1-reset-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetT1Diagram);
})();
