import { WORLD_ART, HERO, PLANE, ICON } from './art.js';

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- światy ---------- */
const WORLDS = [
  { id: 'cialo', name: 'Ciało i życie', about: 'Jak działa człowiek, od komórki po mózg.', ask: 'Która część ciała zaskoczyła Cię najbardziej? Opowiedz o niej przy kolacji.' },
  { id: 'historia', name: 'Historia i odkrywcy', about: 'Ludzie, którzy zmienili świat.', ask: 'Co było najtrudniejsze dla ludzi, o których był ten film?' },
  { id: 'inzynieria', name: 'Jak to działa', about: 'Maszyny, wynalazki i budowle.', ask: 'Czy umiesz to narysować albo zbudować z klocków?' },
  { id: 'lotnictwo', name: 'Lotnictwo', about: 'Samoloty, śmigłowce i lotniska.', ask: 'Co sprawia, że to lata? Wytłumacz komuś w domu.' },
  { id: 'kosmos', name: 'Kosmos', about: 'Planety, rakiety i astronauci.', ask: 'Dokąd poleciałbyś najpierw i co byś zabrał?' },
  { id: 'ziemia', name: 'Ziemia i przyroda', about: 'Zwierzęta, wulkany, oceany.', ask: 'Co możesz zobaczyć z tego filmu na najbliższym spacerze?' },
  { id: 'bajki', name: 'Bajki z morałem', about: 'Historie, które czegoś uczą.', ask: 'Co bohater zrobił dobrze, a co zrobiłbyś inaczej?' },
  { id: 'wiara', name: 'Biblia i święci', about: 'Opowieści o Bogu i dobrych ludziach.', ask: 'Czego uczy ta historia? Co dobrego możesz dziś zrobić?' },
];
const world = id => WORLDS.find(w => w.id === id);
const LANGS = { pl: 'polski', fr: 'francuski', en: 'angielski' };

/* ---------- pamięć urządzenia ---------- */
const KEY = 'odkrywca.v1';
const DEFAULTS = { hist: {}, days: {}, bonus: {}, fav: [], set: { pin: '', limit: 60, night: true, from: '20:00', to: '07:00', langs: ['pl', 'fr'], hideV: [], hideC: [], custom: [] } };
let db = structuredClone(DEFAULTS);
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s) db = { ...db, ...s, set: { ...db.set, ...s.set } };
} catch { /* pusta pamięć: startujemy od ustawień domyślnych */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* brak miejsca */ } };

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const usedToday = () => db.days[dayKey()] || 0;
const leftToday = () => db.set.limit ? (db.set.limit + (db.bonus[dayKey()] || 0)) * 60 - usedToday() : Infinity;
function isNight() {
  if (!db.set.night || db.bonus[dayKey()]) return false;
  const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
  const p = t => { const [h, k] = t.split(':'); return h * 60 + +k; };
  const a = p(db.set.from), b = p(db.set.to);
  return a > b ? m >= a || m < b : m >= a && m < b;
}
const blocked = () => isNight() ? 'night' : leftToday() <= 0 ? 'limit' : '';

/* ---------- katalog ---------- */
let CAT = { channels: [], videos: [] };
let unlocked = false;
const chan = id => CAT.channels.find(c => c.id === id);
const all = () => [...CAT.videos, ...db.set.custom];
const visible = () => all().filter(v => db.set.langs.includes(v.lang) && !db.set.hideV.includes(v.id) && !db.set.hideC.includes(v.ch));
const find = id => visible().find(v => v.id === id);
const chName = v => chan(v.ch)?.name || 'Dodane przez rodzica';
const mmss = s => s ? (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : Math.floor(s / 60)) + `:${String(Math.floor(s % 60)).padStart(2, '0')}` : '';
const films = n => n === 1 ? '1 film' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? `${n} filmy` : `${n} filmów`;

// Ta sama kolejność przez cały dzień, jutro inna.
function daily(list, salt = '') {
  const h = s => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822507); return (x ^ x >>> 13) >>> 0; };
  const k = dayKey() + salt;
  const m = new Map(list.map(v => [v, (db.hist[v.id]?.done ? 2 ** 33 : 0) + h(k + v.id)]));
  return [...list].sort((a, b) => m.get(a) - m.get(b));
}
// Przeplata kanały, żeby jeden nie zajął całego rzędu.
function mix(list) {
  const by = new Map();
  for (const v of list) by.set(v.ch, [...(by.get(v.ch) || []), v]);
  const q = [...by.values()], out = [];
  while (out.length < list.length) for (const a of q) if (a.length) out.push(a.shift());
  return out;
}

/* ---------- elementy ---------- */
const thumb = (v, big) => `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/${big ? 'hq720' : 'mqdefault'}.jpg`;
function pic(v, big) {
  const h = db.hist[v.id];
  const p = h && !h.done && h.t > 15 && v.dur ? Math.min(98, h.t / v.dur * 100) : 0;
  return `<span class="pic"><img src="${thumb(v, big)}" ${big ? '' : 'loading="lazy"'} alt="" ${big ? `data-alt="${thumb(v).replace('mqdefault', 'hqdefault')}"` : ''}>${v.dur ? `<span class="len">${mmss(v.dur)}</span>` : ''}${h?.done ? `<span class="done">${ICON.check}</span>` : ''}${p ? `<span class="prog"><i style="width:${p}%"></i></span>` : ''}</span>`;
}
const card = v => `<a class="card" href="#/film/${esc(v.id)}">${pic(v)}<b>${esc(v.title)}</b><small>${esc(chName(v))}</small></a>`;
const row = (title, list, more) => list.length ? `<section><div class="head"><h2>${title}</h2>${more ? `<a class="more" href="${more}">Wszystkie</a>` : ''}</div><div class="row">${list.map(card).join('')}</div></section>` : '';
const btn = (href, icon, label, cls = '') => `<a class="round ${cls}" href="${href}" aria-label="${label}">${icon}</a>`;
const bar = (title, right = '') => `<header class="bar">${btn('#/', ICON.back, 'Wróć', 'b')}<h1>${title}</h1>${right}</header>`;

/* ---------- ekrany ---------- */
function home() {
  const vis = visible();
  const cont = Object.entries(db.hist).filter(([, h]) => !h.done && h.t > 15).sort((a, b) => b[1].at - a[1].at).map(([id]) => vis.find(v => v.id === id)).filter(Boolean).slice(0, 12);
  const top = daily(vis.filter(v => v.top), 'top')[0] || daily(vis)[0];
  const ws = WORLDS.map(w => ({ ...w, list: vis.filter(v => v.w === w.id) })).filter(w => w.list.length);
  return `<div class="hero"><div class="wrap"><header class="bar"><span class="logo">Odkrywca</span><span class="sp"></span>${btn('#/szukaj', ICON.search, 'Szukaj')}${btn('#/ulubione', ICON.heart, 'Ulubione')}${btn('#/rodzic', ICON.lock, 'Panel rodzica')}</header></div>
  <div class="sky">${HERO}<div class="tow"><h1>Dokąd dziś lecimy?</h1><i></i>${PLANE}</div></div></div>
  <div class="wrap">
  ${top ? `<a class="today" href="#/film/${esc(top.id)}">${pic(top, true)}<div class="txt"><p>Odkrycie dnia · ${esc(world(top.w).name)}</p><h2>${esc(top.title)}</h2><p>${esc(chName(top))}</p><span class="btn">${ICON.play} Oglądaj</span></div></a>` : '<p class="empty">Nie ma jeszcze filmów w wybranych językach. Rodzic może to zmienić w swoim panelu.</p>'}
  ${row('Oglądaj dalej', cont)}
  <section><div class="head"><h2>Wybierz świat</h2></div><nav class="worlds">${ws.map(w => `<a class="world" href="#/swiat/${w.id}">${WORLD_ART[w.id]}<b>${w.name}</b><small>${progress(w.list)}</small></a>`).join('')}</nav></section>
  ${row('Wielkie opowieści', mix(daily(vis.filter(v => v.set), 'set')).slice(0, 14), '#/opowiesci')}
  ${ws.map(w => row(w.name, mix(daily(w.list)).slice(0, 14), `#/swiat/${w.id}`)).join('')}
  <footer></footer></div>`;
}
const progress = l => { const d = l.filter(v => db.hist[v.id]?.done).length; return d ? `${d} z ${l.length} odkryte` : films(l.length); };

function worldView(id, ch) {
  const w = world(id);
  if (!w) return home();
  const list = visible().filter(v => v.w === id);
  const chs = [...new Set(list.map(v => v.ch))];
  const shown = ch ? list.filter(v => v.ch === ch) : mix(list);
  return `<div class="banner">${WORLD_ART[id]}<div class="wrap in"><header class="bar">${btn('#/', ICON.back, 'Wróć', 'b')}</header><div class="lab"><h1>${w.name}</h1><p>${w.about} ${progress(list)}.</p></div></div></div>
  <div class="wrap">${chs.length > 1 ? `<nav class="chips"><a class="chip ${ch ? '' : 'on'}" data-r href="#/swiat/${id}">Wszystko</a>${chs.map(c => `<a class="chip ${c === ch ? 'on' : ''}" data-r href="#/swiat/${id}/${esc(c)}">${esc(chan(c)?.name || 'Od rodzica')}</a>`).join('')}</nav>` : '<br>'}
  <div class="grid">${shown.map(card).join('')}</div><footer></footer></div>`;
}

const norm = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let query = '';
function hits() {
  const q = norm(query).split(/\s+/).filter(Boolean);
  if (!q.length) return `<p class="empty">Wpisz, co Cię ciekawi, na przykład „samolot” albo „serce”.</p>`;
  const r = visible().filter(v => { const t = norm(`${v.title} ${chName(v)} ${world(v.w).name}`); return q.every(x => t.includes(x)); }).slice(0, 80);
  return r.length ? `<div class="grid">${r.map(card).join('')}</div>` : `<p class="empty">Nic takiego tu nie ma. Spróbuj innego słowa.</p>`;
}
const searchView = () => `<div class="wrap">${bar('Szukaj')}<br><input class="field" id="q" type="search" placeholder="Czego szukasz?" autocomplete="off" value="${esc(query)}"><br><br><div id="hits">${hits()}</div><footer></footer></div>`;
const setView = () => `<div class="wrap">${bar('Wielkie opowieści')}<br><div class="grid">${visible().filter(v => v.set).map(card).join('')}</div><footer></footer></div>`;
function favView() {
  const l = db.fav.map(find).filter(Boolean);
  return `<div class="wrap">${bar('Ulubione')}<br>${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<p class="empty">Stuknij serce pod filmem, a znajdziesz go tutaj.</p>'}<footer></footer></div>`;
}

/* ---------- odtwarzacz ---------- */
// Ramka bez zgody na wyskakujące okna i nawigację: linki do YouTube w odtwarzaczu są martwe.
const YT = 'https://www.youtube-nocookie.com';
const EXTRA = 30 * 60; // tyle najdłużej można dokańczać film po końcu czasu
let P = null;
const nextUp = v => { const s = visible().filter(x => x.w === v.w && x.id !== v.id); const same = s.filter(x => x.ch === v.ch), i = CAT.videos.findIndex(x => x.id === v.id); const after = same.filter(x => CAT.videos.indexOf(x) > i); return [...after.slice(0, 3), ...mix(daily(s.filter(x => !after.slice(0, 3).includes(x)), v.id))].slice(0, 8); };

function watchView(id) {
  const v = find(id);
  if (!v) return `<div class="wrap">${bar('Ups')}<p class="empty">Tego filmu tu nie ma.</p></div>`;
  const h = db.hist[id], start = h && !h.done && h.t > 15 ? Math.floor(h.t) - 3 : 0;
  const src = `${YT}/embed/${encodeURIComponent(id)}?` + new URLSearchParams({ enablejsapi: 1, origin: location.origin, playsinline: 1, rel: 0, iv_load_policy: 3, autoplay: 1, hl: 'pl', start });
  return `<div class="wrap watching">${bar(world(v.w).name)}<div class="watch"><div><div class="stage"><iframe id="yt" src="${esc(src)}" title="${esc(v.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation"></iframe></div>
  <div class="meta"><div><h1>${esc(v.title)}</h1><p>${esc(chName(v))}</p></div><button class="round ${db.fav.includes(id) ? 'on' : ''}" id="fav" aria-label="Ulubione" aria-pressed="${db.fav.includes(id)}">${ICON.heart}</button></div></div>
  <aside><h2>Potem</h2><br><div class="next">${nextUp(v).map(card).join('')}</div></aside></div><footer></footer></div>`;
}
function startPlayer(id) {
  const f = document.getElementById('yt');
  if (!f) return;
  P = { id, f, playing: false, t: 0, dur: find(id)?.dur || 0, tick: Date.now(), saved: 0 };
  const hello = () => { P?.f === f && f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'yt', channel: 'widget' }), YT); };
  f.addEventListener('load', hello);
  P.timer = setInterval(() => {
    if (!P) return;
    if (!P.heard) hello();
    const now = Date.now(), dt = Math.min(3, (now - P.tick) / 1000);
    P.tick = now;
    if (P.playing) {
      const k = dayKey();
      db.days[k] = (db.days[k] || 0) + dt;
      if (now - P.saved > 5000) { P.saved = now; remember(); }
      if (blocked() && (P.extra = (P.extra || 0) + dt) > EXTRA) { stopPlayer(); render(); }
    }
  }, 1000);
}
const cmd = (func, args = []) => P?.f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT);
function remember(done) {
  if (!P) return;
  const old = db.hist[P.id];
  if (P.t > 3 || done) db.hist[P.id] = { t: done ? 0 : P.t, done: !!(done || old?.done && P.t < 15), at: Date.now() };
  save();
}
function stopPlayer() {
  if (!P) return;
  if (!P.ended) remember();
  clearInterval(P.timer);
  P = null;
}
addEventListener('message', e => {
  if (!P || e.origin !== YT || e.source !== P.f.contentWindow) return;
  let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
  P.heard = true;
  if (m.event === 'onError') return finish('error');
  const i = m.info;
  if (m.event === 'onStateChange') state(i);
  if (i && typeof i === 'object') {
    // Odtwarzacz przeskoczył na film spoza listy: zamykamy go.
    const now = i.videoData?.video_id;
    if (now && now !== P.id) return finish('away');
    if (i.duration) P.dur = i.duration;
    if (typeof i.currentTime === 'number') P.t = i.currentTime;
    if (typeof i.playerState === 'number') state(i.playerState);
    if (P?.playing && P.dur > 20 && P.t > P.dur - .8) finish('end');
  }
});
function state(s) { if (!P || P.ended) return; P.playing = s === 1; if (s === 0) finish('end'); }
function finish(why) {
  if (!P || P.ended) return;
  P.ended = true; P.playing = false;
  cmd('stopVideo');
  if (why === 'end') remember(true); else if (why === 'away') remember();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const v = find(P.id), stage = P.f.parentNode, n = v && nextUp(v)[0];
  P.f.remove();
  if (why !== 'error' && blocked()) { setTimeout(render, 50); return; }
  const o = document.createElement('div');
  o.className = 'over';
  o.innerHTML = why === 'error'
    ? `<h2>Ten film nie działa</h2><p>Wybierz inny, na przykład ten następny.</p><div class="btns">${n ? `<a class="btn" href="#/film/${esc(n.id)}">${ICON.play} Następny</a>` : ''}</div>`
    : why === 'away' ? `<h2>Tego filmu nie ma na liście</h2><p>Wracamy do tego, co było.</p><div class="btns"><button class="btn" id="again">${ICON.play} Oglądaj dalej</button></div>`
    : `<h2>Brawo, odkryte!</h2><p>${v ? world(v.w).ask : ''}</p><div class="btns">${n ? `<a class="btn" href="#/film/${esc(n.id)}">${ICON.play} Następny</a>` : ''}<a class="btn alt" href="#/swiat/${v?.w}">Inne filmy</a></div>`;
  stage.append(o);
}

/* ---------- koniec czasu ---------- */
const stopView = why => `<div class="stop"><div>${PLANE}<h1>${why === 'night' ? 'Samoloty już śpią' : 'Lądujemy na dziś'}</h1><p>${why === 'night' ? `Oglądanie wraca o ${esc(db.set.to)}. Dobranoc!` : 'Czas oglądania się skończył. Teraz zbuduj, narysuj albo opowiedz komuś to, co dziś odkryłeś.'}</p><a class="btn" href="#/rodzic">${ICON.lock} Dla rodzica</a></div></div>`;

/* ---------- panel rodzica ---------- */
let pin = '', first = '', msg = '';
function gateView() {
  const fresh = !db.set.pin;
  return `<div class="wrap">${bar('Panel rodzica')}<div class="gate"><h2>${fresh ? (first ? 'Powtórz PIN' : 'Ustaw PIN rodzica') : 'Podaj PIN'}</h2><p>${msg || (fresh ? 'Cztery cyfry, których dziecko nie zna.' : 'Tu ustawia się czas oglądania i filmy.')}</p>
  <div class="dots">${[0, 1, 2, 3].map(n => `<i class="${n < pin.length ? 'on' : ''}"></i>`).join('')}</div>
  <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? 'Usuń' : k}">${k}</button>`).join('')}</div></div></div>`;
}
let fails = 0, waitUntil = 0;
function key(k) {
  if (Date.now() < waitUntil) return;
  if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
  msg = '';
  if (pin.length === 4) {
    if (db.set.pin) {
      if (pin === db.set.pin) { unlocked = true; fails = 0; }
      else { msg = 'Zły PIN.'; if (++fails >= 5) { waitUntil = Date.now() + 60000; fails = 0; msg = 'Za dużo prób. Spróbuj za minutę.'; } }
    } else if (!first) first = pin;
    else if (first === pin) { db.set.pin = pin; save(); unlocked = true; first = ''; }
    else { first = ''; msg = 'PIN-y się różnią. Ustaw go od nowa.'; }
    pin = '';
  }
  render(true);
}
const sw = (attr, on, label, small = '') => `<label class="opt"><span>${label}${small ? `<small>${small}</small>` : ''}</span><input type="checkbox" class="sw" ${attr} ${on ? 'checked' : ''}></label>`;
function parentView() {
  const s = db.set, days = [...Array(7)].map((_, n) => { const d = new Date(); d.setDate(d.getDate() - 6 + n); return { n: d.toLocaleDateString('pl', { weekday: 'short' }), m: Math.round((db.days[dayKey(d)] || 0) / 60) }; });
  const max = Math.max(30, ...days.map(d => d.m));
  const last = Object.entries(db.hist).sort((a, b) => b[1].at - a[1].at).slice(0, 15).map(([id, h]) => [all().find(v => v.id === id), h]).filter(x => x[0]);
  return `<div class="wrap set">${bar('Panel rodzica', '')}
  <section><h2>Czas oglądania</h2>
  <div class="week">${days.map(d => `<div>${d.m} min<div class="col"><i style="height:${d.m / max * 100}%"></i></div>${d.n}</div>`).join('')}</div><br>
  <label class="opt"><span>Dzienny limit<small>Zaczęty film można dokończyć, najwyżej 30 minut ponad limit.</small></span><select id="limit">${[0, 20, 30, 45, 60, 90, 120].map(m => `<option value="${m}" ${m === s.limit ? 'selected' : ''}>${m ? m + ' minut' : 'bez limitu'}</option>`).join('')}</select></label>
  <div class="opt"><span>Dodatkowy czas na dziś<small>Działa też wieczorem. Dodano: ${db.bonus[dayKey()] || 0} minut.</small></span><button class="more" id="bonus">+15 minut</button></div>
  ${sw('id="night"', s.night, 'Przerwa nocna', 'Aplikacja nie odtwarza filmów w tych godzinach.')}
  <div class="opt"><span>Godziny przerwy</span><input type="time" id="from" value="${esc(s.from)}" aria-label="Od"><input type="time" id="to" value="${esc(s.to)}" aria-label="Do"></div></section>
  <section><h2>Języki filmów</h2>${Object.entries(LANGS).map(([k, n]) => sw(`data-lang="${k}"`, s.langs.includes(k), n, films(CAT.videos.filter(v => v.lang === k).length))).join('')}</section>
  <section><h2>Kanały i filmy</h2><p>Wyłączony kanał lub film znika dziecku od razu.</p>${WORLDS.map(w => { const cs = [...new Set(CAT.videos.filter(v => v.w === w.id).map(v => v.ch))]; return cs.length ? `<details data-d="${w.id}"><summary>${w.name}</summary>${cs.map(c => { const l = CAT.videos.filter(v => v.ch === c && v.w === w.id); return sw(`data-ch="${esc(c)}"`, !s.hideC.includes(c), esc(chan(c).name), `${esc(chan(c).why || '')} ${films(l.length)}, ${LANGS[l[0].lang]}.`) + `<details data-d="${w.id}-${esc(c)}"><summary>Filmy: ${esc(chan(c).name)}</summary>${l.map(v => sw(`data-v="${esc(v.id)}"`, !s.hideV.includes(v.id), esc(v.title), mmss(v.dur))).join('')}</details>`; }).join('')}</details>` : ''; }).join('')}</section>
  <section><h2>Dodaj własny film</h2><p>Wklej link z YouTube. Dziecko zobaczy tylko ten jeden film.</p>
  <input class="txt" id="cu" placeholder="Link do filmu" inputmode="url" autocapitalize="off"><input class="txt" id="ct" placeholder="Tytuł, jaki zobaczy dziecko"><select class="txt" id="cw" aria-label="Świat">${WORLDS.map(w => `<option value="${w.id}">${w.name}</option>`).join('')}</select><p id="cm" role="status"></p><button class="btn" id="cadd">Dodaj film</button>
  ${s.custom.map(v => `<div class="opt"><span>${esc(v.title)}<small>${world(v.w).name}</small></span><button class="more" data-del="${esc(v.id)}">Usuń</button></div>`).join('')}</section>
  <section><h2>Ostatnio oglądane</h2>${last.length ? last.map(([v, h]) => `<div class="opt"><span>${esc(v.title)}<small>${esc(chName(v))} · ${new Date(h.at).toLocaleString('pl', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${h.done ? ' · do końca' : ''}</small></span></div>`).join('') : '<p>Jeszcze nic.</p>'}</section>
  <section><h2>PIN</h2><div class="opt"><span>Zmień PIN rodzica</span><button class="more" id="repin">Zmień</button></div></section>
  <footer></footer></div>`;
}
const toggle = (arr, x, on) => { const i = arr.indexOf(x); if (on && i < 0) arr.push(x); if (!on && i >= 0) arr.splice(i, 1); };
const ytId = s => { const m = String(s).trim().match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/) || String(s).trim().match(/^([\w-]{11})$/); return m?.[1]; };

/* ---------- zdarzenia ---------- */
app.addEventListener('click', e => {
  const t = e.target.closest('button,a');
  if (!t) return;
  if (t.dataset.r !== undefined) { e.preventDefault(); location.replace(t.href); return; }
  if (t.classList.contains('b') && depth > 0) { e.preventDefault(); depth -= 2; history.back(); return; }
  if (t.dataset.k) return key(t.dataset.k);
  if (t.id === 'again') return render();
  if (t.id === 'fav' && P) { const on = !db.fav.includes(P.id); if (on) db.fav.unshift(P.id); else toggle(db.fav, P.id, false); t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); return save(); }
  if (!unlocked) return;
  if (t.id === 'bonus') { const k = dayKey(); db.bonus[k] = (db.bonus[k] || 0) + 15; }
  else if (t.id === 'repin') { db.set.pin = ''; unlocked = false; scrollTo(0, 0); }
  else if (t.dataset.del) db.set.custom = db.set.custom.filter(v => v.id !== t.dataset.del);
  else if (t.id === 'cadd') {
    const id = ytId(document.getElementById('cu').value), title = document.getElementById('ct').value.trim(), m = document.getElementById('cm');
    if (!id) { m.textContent = 'To nie wygląda na link do filmu z YouTube.'; return; }
    if (all().some(v => v.id === id)) { m.textContent = 'Ten film już jest w aplikacji.'; return; }
    if (!title) { m.textContent = 'Wpisz jeszcze tytuł.'; return; }
    db.set.custom.push({ id, title, w: document.getElementById('cw').value, ch: 'rodzic', lang: 'pl', dur: 0 });
  } else return;
  save(); render(true);
});
app.addEventListener('input', e => { if (e.target.id === 'q') { query = e.target.value; document.getElementById('hits').innerHTML = hits(); } });
app.addEventListener('change', e => {
  const t = e.target, s = db.set;
  if (!unlocked) return;
  if (t.id === 'limit') s.limit = +t.value;
  else if (t.id === 'night') s.night = t.checked;
  else if ((t.id === 'from' || t.id === 'to') && t.value) s[t.id] = t.value;
  else if (t.dataset.lang) toggle(s.langs, t.dataset.lang, t.checked);
  else if (t.dataset.ch) toggle(s.hideC, t.dataset.ch, !t.checked);
  else if (t.dataset.v) toggle(s.hideV, t.dataset.v, !t.checked);
  else return;
  save();
});
// Starsze filmy nie mają dużej miniatury: YouTube oddaje wtedy szary obrazek 120 × 90.
const swapThumb = e => { const i = e.target; if (i.dataset?.alt && (e.type === 'error' || i.naturalWidth <= 120)) { i.src = i.dataset.alt; delete i.dataset.alt; } };
app.addEventListener('error', swapThumb, true);
app.addEventListener('load', swapThumb, true);

/* ---------- nawigacja ---------- */
let depth = -1;
const scrolls = {};
let current = '';
function render(keep) {
  const [, page = '', a, b] = location.hash.split('/').map(decodeURIComponent);
  if (page !== 'rodzic') { unlocked = false; pin = ''; first = ''; msg = ''; }
  stopPlayer();
  const open = [...app.querySelectorAll('details[open]')].map(d => d.dataset.d), y = scrollY;
  const stop = page !== 'rodzic' && blocked();
  app.innerHTML = stop ? stopView(stop)
    : page === 'swiat' ? worldView(a, b)
    : page === 'film' ? watchView(a)
    : page === 'szukaj' ? searchView()
    : page === 'opowiesci' ? setView()
    : page === 'ulubione' ? favView()
    : page === 'rodzic' ? (unlocked ? parentView() : gateView())
    : home();
  if (keep === true) { for (const d of app.querySelectorAll('details')) d.open = open.includes(d.dataset.d); scrollTo(0, y); }
  else scrollTo(0, page === 'film' ? 0 : scrolls[location.hash] || 0);
  if (page === 'film' && !stop) startPlayer(a);
  current = location.hash;
}
addEventListener('scroll', () => { if (current === location.hash) scrolls[current] = scrollY; }, { passive: true });
addEventListener('hashchange', () => { depth++; render(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { remember(); save(); unlocked = false; }
  else if (!P && !location.hash.startsWith('#/rodzic')) render(true);
  else if (location.hash.startsWith('#/rodzic')) render(true);
});
addEventListener('pagehide', () => { remember(); save(); });

/* ---------- start ---------- */
try {
  CAT = await (await fetch('catalog.json')).json();
  depth = 0;
  render();
} catch {
  app.innerHTML = '<p class="loading">Brak internetu. Połącz się z Wi-Fi i otwórz aplikację ponownie.</p>';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
