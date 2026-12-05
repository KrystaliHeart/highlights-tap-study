/* Data and page chrome for results.html (final test, versions A/B/C).
   The archived Link A dashboard uses its own frozen copy in archive/dash.js.
   Plain JS, no libraries. results.html calls Dash.start({render}). */
window.Dash = (() => {
  const TARGET = 6;                 // planned participants per version
  const VERSIONS = ['A', 'B', 'C'];
  const POLL_MS = 10000, STORY_S = 20, ENDCARD_FROM = 17, LEFT_ZONE = 125;
  const CARD = {x:24, y:482, w:328, h:80};   // sticker card in the 375×812 frame

  // ---------- Labels ----------
  const AREAS = {
    link:{label:'Play on iHeartRadio', color:'var(--link)'},
    sticker:{label:'Sticker card', color:'var(--sticker)'},
    video:{label:'Background video', color:'var(--video)'},
    profile:{label:'Name and avatar', color:'var(--profile)'},
    igui:{label:'Instagram buttons', color:'var(--igui)'},
    otherstory:{label:'Another story', color:'var(--otherstory)'},
    other:{label:'Other', color:'var(--other)'},
  };
  const NAMES = {
    'attribution-link':'Play on iHeartRadio','sticker-card':'Sticker card','background-video':'Video','avatar':'Avatar',
    'username':'Username','timestamp':'Timestamp “2m”','progress-bar':'Progress bar','status-bar':'Status bar',
    'action-activity':'Activity button','action-highlight':'Highlight button','action-send':'Send button','action-mention':'Mention button',
    'action-more':'More button','action-bar-empty':'Bottom bar (empty)','home-indicator':'Home bar','story-empty':'Empty area',
    'outside-phone-frame':'Outside the phone','unknown':'Unknown','prev-story':'Previous story','next-story':'Next story','reply-bar':'Reply bar'
  };
  const PARTS = {'left-third':'left side','right-third':'right side','center':'center','title':'title','show-art':'show art',
    'content-type':'“HIGHLIGHTS” label','iheart-logo':'iHeart logo','icon':'icon','text':'text','chevron':'arrow','right':'right side',
    'send-message':'message field','like':'like','send':'send'};
  const CARD_PARTS = {'title':'Title','show-art':'Show art','content-type':'“HIGHLIGHTS” label','iheart-logo':'iHeart logo','':'Card background'};
  const OUTCOME = {first:'Finished on the 1st try', later:'Finished after more tries', never:'Didn’t finish', none:'Opened the link, didn’t start'};
  const OUT_SHORT = {first:'1st try', later:'more tries', never:'didn’t finish', none:'didn’t start'};
  const OUT_COLOR = {first:'var(--first)', later:'var(--later)', never:'var(--never)', none:'var(--none)'};
  const RESULT = {app:'opened iHeart', next:'went to the next story', prev:'went to the previous story', task:'came back to the task page',
    restart:'restarted that story', end:'nothing (last story)', pause:'paused the story (press and hold)', nothing:'nothing happened'};

  // ---------- Helpers ----------
  const cat = el => el === 'prev-story' || el === 'next-story' ? 'otherstory' : el === 'reply-bar' ? 'igui' : el === 'attribution-link' ? 'link'
    : el === 'sticker-card' ? 'sticker' : el === 'background-video' ? 'video' : ['avatar','username','timestamp'].includes(el) ? 'profile'
    : (el || '').startsWith('action-') ? 'igui' : 'other';
  const name = (el, part) => (NAMES[el] || el) + (part && el !== 'attribution-link' ? ' · ' + (PARTS[part] || part) : '');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const median = a => { a = a.filter(x => x != null && !isNaN(x)); if (!a.length) return null; const s = [...a].sort((x,y)=>x-y), m = s.length>>1; return s.length%2 ? s[m] : (s[m-1]+s[m])/2; };
  const fmtS = ms => ms == null ? '–' : (ms/1000 < 10 ? (ms/1000).toFixed(1) : Math.round(ms/1000)) + ' s';
  const truthy = v => v === true || v === 'TRUE' || v === 'true';
  const device = ua => !ua ? '–' : /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Other';
  const isDesktop = s => /Mac|Windows/.test(device(s.ua));
  const ord = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
  const people = n => n === 1 ? '1 person' : n + ' people';
  const when = iso => iso ? new Date(iso).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}) : '–';
  const versionOf = id => /^V[ABC]-/.test(id) ? id[1] : id.startsWith('HB-') ? 'A' : null; // HB- = final test before versions; HA-/HL- = archived Link A

  // ---------- State ----------
  const state = {data:{taps:[], events:[]}, sample:false, view:'summary', version:'all', person:null, render:null, lastSig:'', lastOk:null};

  // ---------- Sessions ----------
  const SCREEN = {'story':'main','story-prev':'prev','story-next':'next'};
  const navTo = (from, type) => from === 'main' ? (type === 'nav_prev' ? 'prev' : 'next')
    : from === 'prev' ? (type === 'nav_prev' ? 'prev' : 'main') : (type === 'nav_prev' ? 'main' : 'next');
  function timeline(s){ // which story was on screen over time
    const segs = []; let cur = 'main', t = 0;
    const push = (to, at) => { if (at > t) segs.push({kind:cur, t0:t, t1:at}); cur = to; t = Math.max(t, at); };
    s.events.forEach(e => {
      if (e.type.startsWith('nav_')) { const from = SCREEN[e.screen] || cur, to = navTo(from, e.type); if (to !== cur || from !== cur) push(to, e.t_ms); }
      else if (e.type === 'app_opened') push('app', e.t_ms);
      else if (e.type === 'page_hidden' && cur !== 'gone') push('gone', e.t_ms);
    });
    if (cur !== 'gone') push('gone', Math.max(t + 1500, s.lastT));
    return segs.filter(g => g.kind !== 'gone');
  }

  function build(includeTest){
    const by = new Map();
    const get = id => { if (!by.has(id)) by.set(id, {id:String(id), taps:[], events:[], debug:false, ua:'', viewport:'', openedAt:null, startAt:null}); return by.get(id); };
    state.data.events.forEach(e => { if (!e.session) return; const s = get(e.session);
      s.events.push({...e, type:String(e.type || ''), t_ms:+e.t_ms || 0});
      if (e.type === 'page_open' || e.type === 'story_start') { if (truthy(e.debug)) s.debug = true; if (e.user_agent) s.ua = e.user_agent; if (e.viewport) s.viewport = e.viewport; }
      if (e.type === 'page_open' && !s.openedAt) s.openedAt = e.received_at;
      if (e.type === 'story_start') s.startAt = e.received_at; });
    state.data.taps.filter(t => t.session && String(t.screen).startsWith('story')).forEach(t => get(t.session).taps.push({...t,
      x:+t.x, y:+t.y, t_ms:+t.t_ms || 0, seq:+t.seq || 0, long_press:truthy(t.long_press),
      video_time: t.video_time === '' || t.video_time == null ? null : +t.video_time}));

    const all = [];
    by.forEach(s => {
      s.version = versionOf(s.id); if (!s.version) return;
      s.taps.sort((a,b) => a.seq - b.seq); s.events.sort((a,b) => a.t_ms - b.t_ms);
      s.started = !!s.startAt || s.taps.length > 0;
      s.opened = s.openedAt || s.startAt || (s.taps[0] && s.taps[0].received_at) || (s.events[0] && s.events[0].received_at) || null;
      s.lastT = Math.max(0, ...s.taps.map(t => t.t_ms), ...s.events.map(e => e.t_ms));
      s.segments = s.started ? timeline(s) : [];
      const mains = s.segments.filter(g => g.kind === 'main');
      s.visits = mains.length;
      const visitAt = t => { let v = 1; mains.forEach((g, i) => { if (g.t0 <= t + 1) v = i + 1; }); return v; };

      // What each tap did: match it to the story change it caused
      const used = new Set();
      s.taps.forEach(t => {
        t.onTask = t.screen === 'story';
        t.visit = t.onTask ? visitAt(t.t_ms) : null;
        if (t.onTask && t.element === 'attribution-link') { t.result = 'app'; return; }
        if (t.long_press) { t.result = 'pause'; return; }
        const nav = s.events.find(e => e.type.startsWith('nav_') && e.type !== 'nav_auto' && !used.has(e) && e.screen === t.screen && e.t_ms >= t.t_ms - 50 && e.t_ms - t.t_ms < 4000);
        if (!nav) { t.result = 'nothing'; return; }
        used.add(nav);
        const from = SCREEN[t.screen], to = navTo(from, nav.type);
        t.result = to === 'main' ? (from === 'main' ? 'restart' : 'task') : from === to ? (to === 'next' ? 'end' : 'restart') : to;
      });
      s.tries = s.taps.filter(t => t.onTask);
      s.tries.forEach((t, i) => t.try = i + 1);
      s.away = s.taps.filter(t => !t.onTask);

      const opened = s.events.find(e => e.type === 'app_opened');
      s.linkTap = s.tries.find(t => t.element === 'attribution-link') || null;
      s.done = !!opened || !!s.linkTap;
      s.doneTry = s.linkTap ? s.linkTap.try : null;
      s.doneVisit = s.linkTap ? s.linkTap.visit : null;
      s.timeToDone = opened ? opened.t_ms : s.linkTap ? s.linkTap.t_ms + 1950 : null;
      s.outcome = !s.started ? 'none' : !s.done ? 'never' : s.doneTry === 1 ? 'first' : 'later';
      s.firstTry = s.tries[0] || null;
      s.firstDelay = s.taps.length ? s.taps[0].t_ms : null;

      // Searching and frustration signals
      s.cardTaps = s.tries.filter(t => t.element === 'sticker-card');
      s.cardVisits = new Set(s.cardTaps.map(t => t.visit)).size;
      s.cardRepeat = s.cardTaps.some((t, i) => (t.result === 'next' || t.result === 'prev') && s.cardTaps.slice(i + 1).length > 0);
      s.wrong = s.tries.filter(t => t.result !== 'app');
      s.trips = s.tries.filter(t => t.result === 'next' || t.result === 'prev').length;
      s.autoAdv = s.events.filter(e => e.type === 'nav_auto' && e.screen === 'story').length;
      s.holds = s.taps.filter(t => t.long_press).length;
      s.endcardLink = !!(s.linkTap && s.linkTap.video_time != null && s.linkTap.video_time >= ENDCARD_FROM);
      s.lastActive = s.done ? s.timeToDone : (s.events.find(e => e.type === 'page_hidden') || {}).t_ms ?? s.lastT;

      // iHeart player
      const leave = opened && s.events.find(e => e.t_ms > opened.t_ms && e.type === 'page_hidden');
      s.appTime = leave ? leave.t_ms - opened.t_ms : null;
      const ev = k => s.events.filter(e => e.type === k || e.type.startsWith(k + '_')).length;
      s.player = {like:ev('app_like'), unlike:ev('app_unlike'), mute:ev('app_mute'), unmute:ev('app_unmute'), pause:ev('app_pause'), play:ev('app_play'), replay:ev('app_replay'), seek:ev('app_seek')};
      s.playerUsed = ['like','mute','pause','replay','seek'].some(k => s.player[k] > 0);
      all.push(s);
    });

    // P1, P2… in the order people opened the link (test sessions get T1, T2…)
    all.sort((a, b) => String(a.opened || '').localeCompare(String(b.opened || '')) || a.id.localeCompare(b.id));
    let p = 0, tn = 0;
    all.forEach(s => { s.p = s.debug ? 'T' + (++tn) : 'P' + (++p); s.n = s.debug ? 1000 + tn : p; });
    return all.filter(s => includeTest || !s.debug);
  }

  function inScope(all){ return state.version === 'all' ? all : all.filter(s => s.version === state.version); }

  // ---------- Small shared pieces ----------
  const sq = (s, extra = '') => `<button class="sq ${s.p === state.person ? 'on' : ''} ${extra}" style="background:${OUT_COLOR[s.outcome]}" data-p="${esc(s.p)}" title="${esc(`${s.p} · version ${s.version} · ${OUTCOME[s.outcome]}`)}" aria-label="${esc(`${s.p}, ${OUTCOME[s.outcome]}`)}"><span>${esc(s.p)}</span></button>`;
  const pid = s => `<button class="pid" data-p="${esc(s.p)}"><i style="background:${OUT_COLOR[s.outcome]}"></i>${esc(s.p)}</button>`;
  const vtag = s => `<span class="vtag v${s.version}">${s.version}</span>`;
  const PLAYER_LABEL = {like:'liked', mute:'muted', unmute:'unmuted', pause:'paused', replay:'replayed', seek:'dragged the progress bar'};
  const playerActions = s => Object.entries(PLAYER_LABEL).filter(([k]) => s.player[k]).map(([k, l]) => l + (s.player[k] > 1 ? ' ×' + s.player[k] : ''));

  // Clicking a person anywhere opens their page
  function openPerson(p){ state.view = 'people'; state.person = p; setHash(); rerender(); window.scrollTo({top:0}); }
  function wirePeople(root){ root.querySelectorAll('[data-p]').forEach(b => { b.onclick = e => { e.stopPropagation(); openPerson(b.dataset.p); }; }); }

  // ---------- URL hash: #view=people&p=P3&v=A ----------
  function readHash(){
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('v') && (h.get('v') === 'all' || VERSIONS.includes(h.get('v')))) state.version = h.get('v');
    state.view = h.get('view') === 'people' ? 'people' : 'summary';
    if (h.get('p')) { state.person = h.get('p'); state.view = 'people'; }
    if (h.get('s')) state.pendingCode = h.get('s');     // old links: #s=<session code>
  }
  function setHash(){
    const h = new URLSearchParams();
    if (state.version !== 'all') h.set('v', state.version);
    if (state.view === 'people') { h.set('view', 'people'); if (state.person) h.set('p', state.person); }
    history.replaceState(null, '', location.pathname + (h.toString() ? '#' + h : ''));
  }

  // ---------- Top bar, banner, dialogs ----------
  function mountChrome(){
    document.getElementById('bar').innerHTML = `<div class="wrap">
      <h1>Highlights share <span>· Instagram tap study</span></h1>
      <div class="segc" id="viewSeg" role="group" aria-label="View"><button data-view="summary">Summary</button><button data-view="people">Participants</button></div>
      <div class="segc" id="verSeg" role="group" aria-label="Version"><button data-v="all">All versions</button>${VERSIONS.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>
      <label class="toggle"><input type="checkbox" id="incTest"> Include my test sessions</label>
      <div class="status" id="status"><i></i><span>Connecting</span></div>
      <button class="btn" id="exportBtn">Download CSV</button>
      <button class="btn" id="clearBtn">Clear data</button>
      <button class="btn" id="settingsBtn">Settings</button></div>`;
    document.querySelector('main').insertAdjacentHTML('afterbegin',
      '<div class="banner" id="banner">You’re looking at <b>sample data</b>, not real participants. <button id="bannerBtn">Connect your Google Sheet</button> to see live results.</div>');
    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="clearDlg"><form method="dialog">
        <h3>Clear all data?</h3>
        <p>This clears every version (and the archived Link A data), and the dashboard starts again from zero at P1. Nothing is lost: the current data is moved to “archive” tabs in your Google Sheet, which you can delete there later.</p>
        <p id="clearMsg" style="color:var(--first);display:none"></p>
        <div class="row"><button class="btn" value="cancel">Cancel</button><button class="btn danger" id="clearGo" value="go">Clear data</button></div>
      </form></dialog>
      <dialog id="settings"><form method="dialog">
        <h3>Connect your Google Sheet</h3>
        <p>Paste the web app URL from Apps Script and the dashboard key you set in the script. They’re saved in this browser only.</p>
        <label for="urlIn">Web app URL</label><input id="urlIn" placeholder="https://script.google.com/macros/s/…/exec">
        <label for="keyIn">Dashboard key</label><input id="keyIn" type="password" placeholder="The DASHBOARD_KEY from the script">
        <div class="row"><button class="btn" value="cancel">Cancel</button><button class="btn primary" value="save">Save and connect</button></div>
      </form></dialog>`);
  }
  function syncChrome(){
    document.querySelectorAll('#viewSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
    document.querySelectorAll('#verSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state.version));
  }

  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const cfg = () => ({ url: store.get('tapstudy.url') || (window.STUDY_CONFIG && window.STUDY_CONFIG.sheetUrl) || '', key: store.get('tapstudy.key') || '' });

  function wireChrome(){
    document.querySelectorAll('#viewSeg button').forEach(b => b.onclick = () => { state.view = b.dataset.view; setHash(); rerender(); });
    document.querySelectorAll('#verSeg button').forEach(b => b.onclick = () => { state.version = b.dataset.v; setHash(); rerender(); });
    const dlg = document.getElementById('settings'), urlIn = document.getElementById('urlIn'), keyIn = document.getElementById('keyIn');
    const openSettings = () => { const c = cfg(); urlIn.value = c.url; keyIn.value = c.key; dlg.showModal(); };
    document.getElementById('settingsBtn').onclick = openSettings;
    document.getElementById('bannerBtn').onclick = openSettings;
    dlg.addEventListener('close', () => { if (dlg.returnValue !== 'save') return;
      store.set('tapstudy.url', urlIn.value.trim()); store.set('tapstudy.key', keyIn.value.trim()); state.lastSig = ''; poll(); });
    const inc = document.getElementById('incTest');
    inc.checked = store.get('tapstudy.incTest') === '1';
    inc.onchange = () => { store.set('tapstudy.incTest', inc.checked ? '1' : '0'); rerender(); };

    const clearDlg = document.getElementById('clearDlg'), clearMsg = document.getElementById('clearMsg'), clearGo = document.getElementById('clearGo');
    document.getElementById('clearBtn').onclick = () => { const c = cfg(); if (!c.url || !c.key) { openSettings(); return; }
      clearMsg.style.display = 'none'; clearGo.disabled = false; clearGo.textContent = 'Clear data'; clearDlg.showModal(); };
    clearGo.onclick = async ev => {
      ev.preventDefault(); const c = cfg(); clearGo.disabled = true; clearGo.textContent = 'Clearing…';
      try {
        const r = await fetch(`${c.url}?key=${encodeURIComponent(c.key)}&action=clear&t=${Date.now()}`); const j = await r.json();
        if (!j.cleared) throw new Error(j.error === 'wrong_key' ? 'Wrong dashboard key.' : 'The script didn’t confirm. Update the Apps Script code to the latest version.');
        clearDlg.close(); state.person = null; state.lastSig = ''; state.data = {taps:[], events:[]}; rerender(); poll();
      } catch (e) { clearMsg.textContent = 'Couldn’t clear: ' + e.message; clearMsg.style.display = 'block'; clearGo.disabled = false; clearGo.textContent = 'Try again'; }
    };
    document.getElementById('exportBtn').onclick = exportCsv;
  }

  // ---------- Download CSV: one row per tap (story screens), participant summary on every row ----------
  function exportCsv(){
    const S = inScope(build(document.getElementById('incTest').checked));
    const cols = ['participant','version','session_code','test','device','opened_link_at','outcome','finished','finished_on_try','finished_on_visit','time_to_finish_s',
      'tries','visits_to_task_page','first_tap','first_tap_after_s','sticker_card_taps','tapped_card_again_after_leaving','wrong_way_trips','story_ran_out','press_and_hold',
      'link_during_end_card','time_in_iheart_s','player_actions',
      'tap_number','on_screen','visit','try_number','element','part','label','area','what_happened','x','y','time_s','video_time_s','long_press','press_ms','input'];
    const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v; };
    const sec = ms => ms == null ? '' : (ms/1000).toFixed(1);
    const lines = [cols.join(',')];
    [...S].sort((a,b) => a.n - b.n).forEach(s => {
      const base = [s.p, s.version, s.id, s.debug, device(s.ua), s.opened, OUTCOME[s.outcome], s.done, s.doneTry ?? '', s.doneVisit ?? '', sec(s.timeToDone),
        s.tries.length, s.visits, s.firstTry ? name(s.firstTry.element, s.firstTry.part) : '', sec(s.firstDelay), s.cardTaps.length, s.cardRepeat, s.trips, s.autoAdv, s.holds,
        s.endcardLink, sec(s.appTime), playerActions(s).join('; ')];
      if (!s.taps.length) lines.push([...base, ...Array(cols.length - base.length).fill('')].map(q).join(','));
      s.taps.forEach((t, i) => lines.push([...base, i + 1, t.screen, t.visit ?? '', t.try ?? '', t.element, t.part, name(t.element, t.part), AREAS[cat(t.element)].label,
        RESULT[t.result] || '', t.x, t.y, (t.t_ms/1000).toFixed(2), t.video_time, t.long_press, t.press_ms, t.pointer].map(q).join(',')));
    });
    const d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], {type:'text/csv'}));
    a.download = `highlights-tap-study-${state.version === 'all' ? 'all' : 'version-' + state.version}-${stamp}${state.sample ? '-SAMPLE' : ''}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Live data ----------
  function setStatus(kind, text){ const el = document.getElementById('status'); el.className = 'status ' + kind; el.querySelector('span').textContent = text; }
  async function poll(){
    const c = cfg();
    if (!c.url || !c.key) {
      if (!state.sample) { state.data = sampleData(); state.sample = true; rerender(); }
      document.getElementById('banner').classList.add('show'); setStatus('', 'Sample data'); return;
    }
    try {
      const r = await fetch(`${c.url}?key=${encodeURIComponent(c.key)}&t=${Date.now()}`); const j = await r.json();
      if (j.error === 'wrong_key') { setStatus('err', 'Wrong dashboard key'); return; }
      if (j.error) throw new Error(j.error);
      document.getElementById('banner').classList.remove('show');
      if (state.sample) { state.sample = false; state.lastSig = ''; }
      state.lastOk = Date.now();
      const sig = (j.taps || []).length + ':' + (j.events || []).length;
      if (sig !== state.lastSig) { state.lastSig = sig; state.data = {taps:j.taps || [], events:j.events || []}; rerender(); }
      setStatus('live', 'Live · updated just now');
    } catch (e) { setStatus('err', 'Can’t reach the Sheet. Retrying'); }
  }

  function rerender(){
    const inc = document.getElementById('incTest');
    const all = build(inc && inc.checked);
    if (state.pendingCode) { const s = all.find(x => x.id === state.pendingCode); if (s) { state.person = s.p; state.view = 'people'; } state.pendingCode = null; }
    syncChrome();
    state.render(inScope(all), all);
  }

  function start({render}){
    state.render = render;
    readHash(); mountChrome(); wireChrome();
    addEventListener('hashchange', () => { readHash(); rerender(); });
    setInterval(() => { const el = document.getElementById('status');
      if (state.lastOk && el.classList.contains('live')) { const s = Math.round((Date.now() - state.lastOk)/1000); el.querySelector('span').textContent = `Live · updated ${s < 5 ? 'just now' : s + ' s ago'}`; } }, 1000);
    setInterval(poll, POLL_MS);
    poll();
  }

  // ---------- Sample data: made-up sessions for versions A, B and C, shown only until a Sheet is connected ----------
  function sampleData(){
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const between = (a, b) => a + rnd() * (b - a);
    const taps = [], events = [], now = Date.now();
    const code = () => (1200 + Math.floor(rnd()*8000)) + String.fromCharCode(65 + Math.floor(rnd()*26));
    // Wrong spots, weighted: the sticker card most of all
    const WRONG = [
      ['sticker-card','title',[112,340],[512,548],7], ['sticker-card','show-art',[38,90],[496,548],3], ['sticker-card','content-type',[112,215],[494,506],1],
      ['sticker-card','iheart-logo',[300,342],[491,506],2], ['background-video','center',[140,240],[200,440],3], ['background-video','right-third',[262,360],[150,460],2],
      ['background-video','left-third',[15,115],[150,460],1], ['username','',[62,110],[66,77],1], ['avatar','',[16,42],[66,92],1], ['action-send','',[214,236],[734,752],1]];
    const pickWrong = () => { let r = rnd() * WRONG.reduce((a, w) => a + w[4], 0), i = 0; while ((r -= WRONG[i][4]) > 0) i++; return WRONG[i]; };
    const UA = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)', 'Mozilla/5.0 (Linux; Android 15; Pixel 8)', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'];
    // [version, base chance of tapping the link on a try, most tries before giving up]
    // (a base of 0 = never finds the link)
    const PLAN = [['A',.25,6],['A',0,5],['B',.5,6],['A',.2,8],['C',.3,6],['B',.35,5],['A',.55,6],['C',0,4],['B',.25,7],['A',.15,6],['B',.45,6],['C',.4,6],['A',0,7],['C',.2,5]];
    PLAN.forEach(([v, base, maxTries], i) => {
      const id = 'V' + v + '-' + code(), at = new Date(now - (PLAN.length + 1 - i) * 29 * 60000).toISOString();
      const ua = i === 9 ? UA[2] : rnd() > .2 ? UA[0] : UA[1];
      let t = 0, seq = 0, screen = 'start', visitStart = 0;
      const ev = (type, extra = {}) => events.push({session:id, type, t_ms:Math.round(t), screen, received_at:at, ...extra});
      const tap = (el, part, x, y, extra = {}) => taps.push({session:id, seq:++seq, screen, element:el, part, x:+x.toFixed(1), y:+y.toFixed(1), t_ms:Math.round(t),
        video_time: screen === 'story' ? +((t - visitStart)/1000).toFixed(2) : null, story_loop:0, pointer:'touch', press_ms:Math.round(between(70, 200)), long_press:false, received_at:at, ...extra});
      ev('page_open', {debug:false, user_agent:ua, viewport:'390x844@3'});
      screen = 'story'; ev('story_start', {debug:false, user_agent:ua, viewport:'390x844@3'});
      t = between(1500, 6500);
      let tries = 0, done = false;
      while (tries < maxTries) {
        if (rnd() < .1 && t - visitStart < 12000) {        // watched until the story ran out, then came back
          t = visitStart + 20000; ev('nav_auto'); screen = 'story-next'; t += between(1500, 4000);
          tap('next-story', 'left-third', between(30, 110), between(250, 600)); ev('nav_prev'); screen = 'story'; visitStart = t; t += between(1500, 5000); continue;
        }
        if (rnd() < .08) { tap('background-video', 'center', between(150, 230), between(250, 420), {long_press:true, press_ms:Math.round(between(700, 2200))}); ev('long_press_pause'); t += between(1500, 3500); }
        tries++;
        if (base > 0 && rnd() < Math.min(.9, base + .14 * (tries - 1))) {
          tap('attribution-link', ['text','text','icon','chevron'][Math.floor(rnd()*4)], between(58, 205), between(86, 100));
          ev('link_tapped'); t += 1950; screen = 'app'; ev('app_opened');
          const act = type => { t += between(2000, 11000); ev(type); };
          if (rnd() < .4) act('app_like');
          if (rnd() < .45) { act('app_pause_video'); act('app_play_video'); }
          if (rnd() < .35) act(rnd() < .7 ? 'app_seek_forward' : 'app_seek_back');
          if (rnd() < .2) act('app_mute');
          t += between(8000, 50000); ev('page_hidden'); done = true; break;
        }
        const w = pickWrong(), x = between(...w[2]), y = between(...w[3]), dir = x < LEFT_ZONE ? 'prev' : 'next';
        tap(w[0], w[1], x, y); ev(dir === 'prev' ? 'nav_prev' : 'nav_next'); screen = 'story-' + dir; t += between(1200, 4000);
        if (tries >= maxTries) break;
        if (dir === 'next') { tap('next-story', 'left-third', between(25, 110), between(250, 600)); ev('nav_prev'); }
        else { tap('prev-story', 'right', between(180, 350), between(250, 600)); ev('nav_next'); }
        screen = 'story'; visitStart = t; t += between(1200, 6000);
      }
      if (!done) { t += 2000; ev('page_hidden'); }
    });
    // Someone who opened the link but never tapped "Tap to start"
    const idle = 'VB-' + code();
    events.push({session:idle, type:'page_open', t_ms:0, screen:'start', debug:false, user_agent:UA[0], viewport:'390x844@3', received_at:new Date(now - 20 * 60000).toISOString()});
    return {taps, events};
  }

  return {TARGET, VERSIONS, STORY_S, ENDCARD_FROM, LEFT_ZONE, CARD, AREAS, CARD_PARTS, OUTCOME, OUT_SHORT, OUT_COLOR, RESULT,
    cat, name, esc, median, fmtS, ord, people, when, device, isDesktop, playerActions, sq, pid, vtag, state, start, rerender, openPerson, wirePeople, setHash};
})();
