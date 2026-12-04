/* app.js – Mellan raderna.
   Läsa mellan raderna i svenska åk 7–9 (Lgr22 SV.7-9.1.1).
   En text, en fråga och tre svarskort. Rätt svar står aldrig ordagrant i texten.
   Ingen talsyntes – bara förinspelade mp3 via __rost. All text skrivs också ut. */
(function () {
'use strict';
const D = window.MR;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 1, i: 0, stjarnor: [0, 0, 0], forsok: 0,
  ljud: true, klar: false, svar: [], ratt: 0, last: -1
};

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}
function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten (samma figur som i hela familjen) ---------- */
function kotten(uttryck) {
  const mun = {
    glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
    hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
    nyfiken: 'M46 64 a10 10 0 0 0 20 0'
  }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- ljud (WebAudio, skapas vid första tryck) ---------- */
let AC = null;
function pip(frek, dur, typ) {
  if (!S.ljud) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = typ || 'sine';
    o.frequency.value = frek;
    g.gain.value = 0.05;
    o.connect(g); g.connect(AC.destination);
    const n = AC.currentTime;
    o.start(n);
    g.gain.exponentialRampToValueAtTime(0.0008, n + dur);
    o.stop(n + dur + 0.02);
  } catch (e) {}
}

/* ---------- uppgifter ---------- */
function nivaUppgifter(n) { return D.uppgifter.filter(function (u) { return u.niva === n; }); }
function uppgift() { return nivaUppgifter(S.niva)[S.i]; }

function blanda(u) {
  const ord = u.svar.map(function (t, k) { return { t: t, ratt: k === u.ratt }; });
  for (let k = ord.length - 1; k > 0; k -= 1) {
    const j = Math.floor(Math.random() * (k + 1));
    const tmp = ord[k]; ord[k] = ord[j]; ord[j] = tmp;
  }
  S.svar = ord;
  S.ratt = ord.findIndex(function (o) { return o.ratt; });
}

function prickar() {
  const rad = nivaUppgifter(S.niva);
  $('#prickar').innerHTML = rad.map(function (_, k) {
    return '<i class="' + (k < S.i ? 'fylld' : '') + '"></i>';
  }).join('');
}

function visa(tyst) {
  const u = uppgift();
  S.forsok = 0;
  S.last = -1;
  blanda(u);
  $('#kotten').innerHTML = kotten('nyfiken');
  $('#texten').textContent = u.text;
  $('#fragan').textContent = u.fraga;
  $('#svarstext').textContent = '';
  $('#svarstext').className = 'tom';
  $('#nastarad').hidden = true;
  $('#svar').innerHTML = '';
  S.svar.forEach(function (o, k) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = o.t;
    b.dataset.k = String(k);
    b.addEventListener('click', function () { svara(k); });
    $('#svar').appendChild(b);
  });
  $('#nivaKnapp').textContent = String(S.niva);
  prickar();
  if (!tyst) {
    tala(u.text);
    setTimeout(function () { if (!S.klar) tala(u.fraga); }, 120);
  }
}

function knapp(k) { return $('#svar').querySelector('button[data-k="' + k + '"]'); }

function svara(k) {
  if (S.klar) return;
  const u = uppgift();
  if (k === S.ratt) {
    const b = knapp(k);
    b.classList.add('ratt');
    b.classList.remove('puls');
    $('#kotten').innerHTML = kotten(S.forsok === 0 ? 'firar' : 'glad');
    $('#svar').querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    const forsta = S.forsok === 0;
    if (forsta) S.stjarnor[S.niva - 1] += 1;
    $('#stjarnText').textContent = String(S.stjarnor.reduce(function (a, b2) { return a + b2; }, 0));
    $('#svarstext').className = '';
    $('#svarstext').textContent = (forsta ? D.fraser.rattStjarna + ' ' : '') + u.forklaring;
    $('#nastarad').hidden = false;
    pip(660, 0.12, 'sine'); setTimeout(function () { pip(880, 0.16, 'sine'); }, 110);
    tala(forsta ? D.fraser.rattStjarna : D.fraser.ratt);
    setTimeout(function () { tala(u.forklaring); }, 900);
    skicka('hint', 0);
  } else {
    const b = knapp(k);
    b.classList.add('fel');
    b.disabled = true;
    S.forsok += 1;
    $('#kotten').innerHTML = kotten('tanker');
    $('#svarstext').className = '';
    if (S.forsok === 1) {
      $('#svarstext').textContent = D.fraser.nästan;
      tala(D.fraser.nästan);
      skicka('hint', 1);
    } else {
      $('#svarstext').textContent = D.fraser.nästan2;
      const r = knapp(S.ratt);
      if (r) r.classList.add('puls');
      tala(D.fraser.nästan2);
      skicka('hint', 2);
    }
    pip(220, 0.18, 'triangle');
  }
}

function nasta() {
  if (S.klar) return;
  if (S.i < nivaUppgifter(S.niva).length - 1) {
    S.i += 1;
    visa();
  } else {
    nivaKlar();
  }
}

function nivaKlar() {
  const summa = S.stjarnor.reduce(function (a, b) { return a + b; }, 0);
  if (S.niva < 3) {
    visaRuta(D.fraser['n' + S.niva + 'klar'], String(S.stjarnor[S.niva - 1]) + ' av 5', D.fraser['n' + (S.niva + 1)], function () {
      startaNiv(S.niva + 1);
    });
    tala(D.fraser['n' + S.niva + 'klar']);
  } else {
    S.klar = true;
    visaRuta(D.fraser.alla, '★ ' + summa + ' av 15', D.fraser.start, function () {
      S.stjarnor = [0, 0, 0];
      S.klar = false;
      startaNiv(1);
    });
    tala(D.fraser.alla);
    skicka('round_done', Math.round((summa / 15) * 100));
  }
}

function visaRuta(text, siffra, knappText, fn) {
  $('#rutaText').textContent = text;
  $('#rutaSiffra').textContent = siffra;
  $('#rutaKotte').innerHTML = kotten(text === D.fraser.alla ? 'firar' : 'hejar');
  $('#ruta').hidden = false;
  $('#rutaKnapp').onclick = function () {
    $('#ruta').hidden = true;
    fn();
  };
  $('#rutaKnapp').setAttribute('aria-label', text === D.fraser.alla ? 'Spela igen' : 'Fortsätt');
  $('#rutaKnapp').textContent = text === D.fraser.alla ? '▶' : '▶';
}

function startaNiv(n) {
  S.niva = n;
  S.i = 0;
  S.klar = false;
  $('#ruta').hidden = true;
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#stjarnText').textContent = String(S.stjarnor.reduce(function (a, b) { return a + b; }, 0));
  skicka('level', n);
  tala(D.fraser['n' + n]);
  visa(true);
  setTimeout(function () {
    if (S.niva === n && !S.klar) {
      const u = uppgift();
      if (u) tala(u.text);
    }
  }, 2400);
}

/* ---------- start ---------- */
function init() {
  $('#startkotte').innerHTML = kotten('hejar');
  $('#spela').addEventListener('click', function () {
    if (window.__rostUpplas) window.__rostUpplas();
    skicka('round_start');
    startaNiv(1);
    tala(D.fraser.start);
  });
  $('#nasta').addEventListener('click', nasta);
  $('#lasIgen').addEventListener('click', function () {
    const u = uppgift();
    if (u) { tala(u.text); setTimeout(function () { tala(u.fraga); }, 200); }
  });
  $('#nivaKnapp').addEventListener('click', function () {
    startaNiv(S.niva === 3 ? 1 : S.niva + 1);
  });
  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    $('#ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('#ljud').setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
    $('#ljud').setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      skicka('sound_off');
      if (window.__rostStopp) window.__rostStopp();
    }
  });
  if (window.__rostUpplas) {
    document.addEventListener('pointerdown', function () { window.__rostUpplas(); }, { once: true });
  }
  window.__mr = { S: S, startaNiv: startaNiv, visa: visa, svara: svara, nasta: nasta, uppgift: uppgift };
}
init();
})();
