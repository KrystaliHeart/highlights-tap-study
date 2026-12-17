/* Data and page chrome for results.html (final test, versions A/B/C).
   The archived Link A dashboard uses its own frozen copy in archive/dash.js.
   Plain JS, no libraries. results.html calls Dash.start({render}). */
window.Dash = (() => {
  const TARGET = 6;                 // planned participants per version
  const VERSIONS = ['A', 'B', 'C', 'D'];
  const POLL_MS = 10000, STORY_S = 20, ENDCARD_FROM = 17, LEFT_ZONE = 125;
  // Task page show info per group, in the 375×812 frame (Figma "Finalized task page" 20332:7844). Zones: [part, x, y, w, h]
  const CARDS = {
    A: {x:24, y:545, w:328, h:80, name:'dark card',            zones:[['show-art',36,557,56,56],['content-type',104,560,177,13],['iheart-logo',287,561,46,11],['title',104,576,234,34]]},
    B: {x:22, y:550, w:331, h:91, name:'show info with show name over a dark fade', zones:[['show-art',34,563.5,64,64],['content-type',110,562,147,13],['iheart-logo',293,563,46,11],['title',110,578,226,34],['show-name',110,615,108,14]]},
    C: {x:24, y:124, w:326, h:56, name:'show info at the top, smaller video', zones:[['show-art',24,124,56,56],['content-type',92,128,146,13],['iheart-logo',304,129,46,11],['title',92,146,258,34]]},
    D: {x:27, y:549, w:320, h:95, name:'show name on the video, iHeart logo under it', zones:[['show-art',27,549,60,60],['show-name',95,549,244,24],['title',95,577,244,32],['iheart-logo',145,625,84,19]]},
  };
  const CARD = CARDS.A;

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
  const PARTS = {'left-third':'left side','right-third':'right side','center':'center','title':'title','show-art':'show art','show-name':'show name',
    'content-type':'“HIGHLIGHTS” label','iheart-logo':'iHeart logo','icon':'icon','text':'text','chevron':'arrow','right':'right side',
    'send-message':'message field','like':'like','send':'send'};
  const CARD_PARTS = {'title':'Title','show-art':'Show art','content-type':'“HIGHLIGHTS” label','iheart-logo':'iHeart logo','show-name':'Show name','':'Card background'};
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
  const versionOf = id => /^V[ABCD]-/.test(id) ? id[1] : id.startsWith('HB-') ? 'A' : null; // HB- = final test before versions; HA-/HL- = archived Link A

  // ---------- State ----------
  // version = the group tab (all/A/B/C); person = the participant picked in the side list (null = "All")
  const state = {data:{taps:[], events:[]}, sample:false, version:'all', person:null, render:null, lastSig:'', lastOk:null};
  state.sessions = (() => { try { const v = localStorage.getItem('tapstudy.sessions'); if (['real','pilot','both'].includes(v)) return v; return localStorage.getItem('tapstudy.incTest') === '1' ? 'both' : 'real'; } catch (e) { return 'real'; } })();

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

  function build(which = 'real'){
    if (which === true) which = 'both'; if (which === false) which = 'real';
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

      // End card (the last 3 s of the story video, 17–20 s): how far into the video each visit got, and how it ended.
      // The video restarts at 0 s on every visit. Reach = video time of the tap that left the page, 20 s if the story
      // ran out, at least 17 s if `endcard_shown` was logged; otherwise estimated from the clock (est).
      s.ecVisits = mains.map((g, i) => {
        const v = i + 1, inV = s.tries.filter(t => t.visit === v);
        const exitTap = [...inV].reverse().find(t => !['nothing', 'pause'].includes(t.result)) || null;
        const auto = s.events.find(e => e.type === 'nav_auto' && e.screen === 'story' && Math.abs(e.t_ms - g.t1) < 60);
        const shown = s.events.some(e => e.type === 'endcard_shown' && e.t_ms >= g.t0 - 5 && e.t_ms <= g.t1 + 5);
        let reach, est = false, exit;
        if (exitTap && exitTap.result === 'app') { exit = 'link'; reach = exitTap.video_time; }
        else if (auto) { exit = 'auto'; reach = STORY_S; }
        else if (exitTap) { exit = 'tap'; reach = exitTap.video_time; }
        else { exit = 'left'; reach = null; }
        if (reach == null) { reach = Math.min(STORY_S, (g.t1 - g.t0) / 1000); est = true; }
        if (shown && reach < ENDCARD_FROM) { reach = ENDCARD_FROM; est = false; }
        // Seconds of the 3 s end card that played on this visit (video time, so press-and-hold pauses don't count)
        const ecSec = exit === 'auto' ? STORY_S - ENDCARD_FROM : Math.max(0, Math.min(STORY_S - ENDCARD_FROM, reach - ENDCARD_FROM));
        return {v, reach, est, exit, saw: shown || reach >= ENDCARD_FROM, full: exit === 'auto', ecSec:+ecSec.toFixed(1)};
      });
      const ecSeen = s.ecVisits.filter(x => x.saw);
      s.ecSaw = ecSeen.length > 0;                          // the end card was on screen at least once
      s.ecFull = s.ecVisits.some(x => x.full);              // watched it to the end (the story ran out)
      s.ecFirstVisit = ecSeen.length ? ecSeen[0].v : null;
      s.ecTimes = ecSeen.length;
      s.ecMaxSec = ecSeen.length ? Math.max(...ecSeen.map(x => x.ecSec)) : null;   // the most of the end card they watched on one visit
      s.ecEst = ecSeen.some(x => x.est);
      // After seeing it: tapped the link while it showed / on a later visit / never
      s.ecAfter = !s.ecSaw ? null : s.endcardLink ? 'during' : s.done && s.doneVisit > s.ecFirstVisit ? 'later' : 'never';
      s.ecBefore = s.done && !s.ecSaw;                      // found the link before the end card ever started
      s.lastActive = s.done ? s.timeToDone : (s.events.find(e => e.type === 'page_hidden') || {}).t_ms ?? s.lastT;

      // iHeart player
      const leave = opened && s.events.find(e => e.t_ms > opened.t_ms && e.type === 'page_hidden');
      s.appTime = leave ? leave.t_ms - opened.t_ms : null;
      const ev = k => s.events.filter(e => e.type === k || e.type.startsWith(k + '_')).length;
      s.player = {like:ev('app_like'), unlike:ev('app_unlike'), mute:ev('app_mute'), unmute:ev('app_unmute'), pause:ev('app_pause'), play:ev('app_play'), replay:ev('app_replay'), seek:ev('app_seek')};
      s.playerUsed = ['like','mute','pause','replay','seek'].some(k => s.player[k] > 0);
      all.push(s);
    });

    // P1, P2… in the order people opened the link. Pilot sessions (#pilot / #debug links; the Sheet's `debug` column) get PL1, PL2…
    all.sort((a, b) => String(a.opened || '').localeCompare(String(b.opened || '')) || a.id.localeCompare(b.id));
    let p = 0, tn = 0;
    all.forEach(s => { s.p = s.debug ? 'PL' + (++tn) : 'P' + (++p); s.n = s.debug ? 1000 + tn : p; });
    return all.filter(s => which === 'both' || (which === 'pilot' ? s.debug : !s.debug));
  }

  function inScope(all){ return state.version === 'all' ? all : all.filter(s => s.version === state.version); }

  // ---------- Small shared pieces ----------
  const sq = (s, extra = '', tip = null) => `<button class="sq ${s.p === state.person ? 'on' : ''} ${s.debug ? 'pilot' : ''} ${extra}" style="background:${OUT_COLOR[s.outcome]}" data-p="${esc(s.p)}" title="${esc(tip || `${s.p} · group ${s.version} · ${OUTCOME[s.outcome]}`)}" aria-label="${esc(`${s.p}, ${OUTCOME[s.outcome]}`)}"><span>${esc(s.p)}</span></button>`;
  const pid = s => `<button class="pid" data-p="${esc(s.p)}"><i style="background:${OUT_COLOR[s.outcome]}"></i>${esc(s.p)}</button>`;
  const vtag = s => `<span class="vtag v${s.version}">${s.version}</span>`;
  const PLAYER_LABEL = {like:'liked', mute:'muted', unmute:'unmuted', pause:'paused', replay:'replayed', seek:'dragged the progress bar'};
  const playerActions = s => Object.entries(PLAYER_LABEL).filter(([k]) => s.player[k]).map(([k, l]) => l + (s.player[k] > 1 ? ' ×' + s.player[k] : ''));

  // Clicking a person anywhere opens their page
  function openPerson(p){ state.person = p || null; setHash(); rerender(); window.scrollTo({top:0}); }
  function wirePeople(root){ root.querySelectorAll('[data-p]').forEach(b => { b.onclick = e => { e.stopPropagation(); openPerson(b.dataset.p); }; }); }

  // ---------- URL hash: #v=A&p=P3 (group, participant) ----------
  function readHash(){
    const h = new URLSearchParams(location.hash.slice(1));
    state.version = h.get('v') && VERSIONS.includes(h.get('v')) ? h.get('v') : 'all';
    state.person = h.get('p') || null;
    if (h.get('s')) state.pendingCode = h.get('s');     // old links: #s=<session code>
  }
  function setHash(){
    const h = new URLSearchParams();
    if (state.version !== 'all') h.set('v', state.version);
    if (state.person) h.set('p', state.person);
    history.replaceState(null, '', location.pathname + (h.toString() ? '#' + h : ''));
  }

  // ---------- Top bar, banner, dialogs ----------
  function mountChrome(){
    document.getElementById('bar').innerHTML = `<div class="wrap">
      <h1><img class="brand" src="assets/iheart-logo.svg" alt="iHeart" width="64" height="15"><i class="brandsep" aria-hidden="true"></i>Highlights share <span>· Instagram tap study</span></h1>
      <button class="navlink" id="aboutBtn">About study</button>
      <div class="seg sessseg" id="sessSeg" role="group" aria-label="Which sessions" title="Pilot sessions come from links ending in #pilot (or your own #debug runs), numbered PL1, PL2…"><button data-s="real">Participants</button><button data-s="pilot">Pilot</button><button data-s="both">Both</button></div>
      <div class="status" id="status"><i></i><span>Connecting</span></div>
      <button class="navlink" id="settingsBtn">Settings</button>
      <div class="navgroup"><button class="navlink" id="exportBtn">Download CSV</button><a class="navlink" id="manageBtn" href="manage.html">Manage</a></div></div>
      <div class="gbar"><div class="wrap"><nav class="gtabs" id="verSeg" aria-label="Group">
        <button data-v="all">All</button>${VERSIONS.map(v => `<button data-v="${v}">Group ${v}</button>`).join('')}</nav></div></div>`;
    document.querySelector('main').insertAdjacentHTML('afterbegin',
      '<div class="banner" id="banner">You’re looking at <b>sample data</b>, not real participants. <button id="bannerBtn">Connect your Google Sheet</button> to see live results.</div>');
    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="settings"><form method="dialog">
        <h3>Connect your Google Sheet</h3>
        <p>Paste the web app URL from Apps Script and the dashboard key you set in the script. They’re saved in this browser only.</p>
        <label for="urlIn">Web app URL</label><input id="urlIn" placeholder="https://script.google.com/macros/s/…/exec">
        <label for="keyIn">Dashboard key</label><input id="keyIn" type="password" autocomplete="new-password" spellcheck="false" placeholder="The DASHBOARD_KEY from the script">
        <div class="row"><button class="btn" value="cancel">Cancel</button><button class="btn primary" value="save">Save and connect</button></div>
      </form></dialog>`);
  }
  function syncChrome(){
    document.querySelectorAll('#verSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === state.version));
    document.querySelectorAll('#sessSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === state.sessions));
  }

  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  // NFKC turns full-width characters (e.g. ２０２７ typed with a Chinese/Japanese keyboard) into plain ones; also drop invisible spaces
  const clean = v => String(v || '').normalize('NFKC').replace(/[\s\u200b-\u200d\ufeff]/g, '');
  const cfg = () => ({ url: clean(store.get('tapstudy.url')) || (window.STUDY_CONFIG && window.STUDY_CONFIG.sheetUrl) || '', key: clean(store.get('tapstudy.key')) });

  function wireChrome(){
    document.querySelectorAll('#verSeg button').forEach(b => b.onclick = () => { state.version = b.dataset.v; state.person = null; setHash(); rerender(); window.scrollTo({top:0}); });
    const dlg = document.getElementById('settings'), urlIn = document.getElementById('urlIn'), keyIn = document.getElementById('keyIn');
    const openSettings = () => { const c = cfg(); urlIn.value = c.url; keyIn.value = c.key; dlg.showModal(); };
    document.getElementById('settingsBtn').onclick = openSettings;
    document.getElementById('bannerBtn').onclick = openSettings;
    dlg.addEventListener('close', () => { if (dlg.returnValue !== 'save') return;
      store.set('tapstudy.url', clean(urlIn.value)); store.set('tapstudy.key', clean(keyIn.value)); state.lastSig = ''; poll(); });
    document.querySelectorAll('#sessSeg [data-s]').forEach(b => b.onclick = () => {
      state.sessions = b.dataset.s; store.set('tapstudy.sessions', state.sessions); state.person = null; setHash(); rerender(); });

    document.getElementById('exportBtn').onclick = exportCsv;
  }

  // ---------- Download CSV: one row per tap (story screens), participant summary on every row ----------
  function exportCsv(){
    const S = inScope(build(state.sessions));
    const cols = ['participant','group','session_code','pilot','device','opened_link_at','outcome','finished','finished_on_try','finished_on_visit','time_to_finish_s',
      'tries','visits_to_task_page','first_tap','first_tap_after_s','sticker_card_taps','tapped_card_again_after_leaving','wrong_way_trips','story_ran_out','press_and_hold',
      'saw_end_card','end_card_visits','end_card_seconds_watched_max','end_card_seconds_by_visit','watched_end_card_to_end','after_end_card','link_during_end_card','time_in_iheart_s','player_actions',
      'tap_number','on_screen','visit','try_number','element','part','label','area','what_happened','x','y','time_s','video_time_s','long_press','press_ms','input'];
    const q = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v; };
    const sec = ms => ms == null ? '' : (ms/1000).toFixed(1);
    const lines = [cols.join(',')];
    [...S].sort((a,b) => a.n - b.n).forEach(s => {
      const base = [s.p, s.version, s.id, s.debug, device(s.ua), s.opened, OUTCOME[s.outcome], s.done, s.doneTry ?? '', s.doneVisit ?? '', sec(s.timeToDone),
        s.tries.length, s.visits, s.firstTry ? name(s.firstTry.element, s.firstTry.part) : '', sec(s.firstDelay), s.cardTaps.length, s.cardRepeat, s.trips, s.autoAdv, s.holds,
        s.ecSaw, s.ecTimes, s.ecMaxSec ?? '', s.ecVisits.filter(x => x.saw).map(x => `visit ${x.v}: ${x.ecSec}${x.est ? ' (about)' : ''}`).join('; '), s.ecFull, s.ecBefore ? 'found link before it' : s.ecAfter || '', s.endcardLink, sec(s.appTime), playerActions(s).join('; ')];
      if (!s.taps.length) lines.push([...base, ...Array(cols.length - base.length).fill('')].map(q).join(','));
      s.taps.forEach((t, i) => lines.push([...base, i + 1, t.screen, t.visit ?? '', t.try ?? '', t.element, t.part, name(t.element, t.part), AREAS[cat(t.element)].label,
        RESULT[t.result] || '', t.x, t.y, (t.t_ms/1000).toFixed(2), t.video_time, t.long_press, t.press_ms, t.pointer].map(q).join(',')));
    });
    const d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], {type:'text/csv'}));
    a.download = `highlights-tap-study-${state.version === 'all' ? 'all-groups' : 'group-' + state.version}${state.sessions === 'pilot' ? '-pilot' : state.sessions === 'both' ? '-with-pilot' : ''}-${stamp}${state.sample ? '-SAMPLE' : ''}.csv`;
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
    const all = build(state.sessions);
    if (state.pendingCode) { const s = all.find(x => x.id === state.pendingCode); if (s) state.person = s.p; state.pendingCode = null; }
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

  // ---------- Sample data: made-up sessions for versions A, B, C and D, shown only until a Sheet is connected ----------
  function sampleData(){
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const between = (a, b) => a + rnd() * (b - a);
    const taps = [], events = [], now = Date.now();
    const code = () => (1200 + Math.floor(rnd()*8000)) + String.fromCharCode(65 + Math.floor(rnd()*26));
    // Wrong spots, weighted: the sticker card most of all
    const WRONG = [
      ['sticker-card','title',[112,340],[560,596],7], ['sticker-card','show-art',[38,90],[544,596],3], ['sticker-card','content-type',[112,215],[542,554],1],
      ['sticker-card','iheart-logo',[300,342],[539,554],2], ['background-video','center',[140,240],[200,440],3], ['background-video','right-third',[262,360],[150,460],2],
      ['background-video','left-third',[15,115],[150,460],1], ['username','',[62,110],[66,77],1], ['avatar','',[16,42],[66,92],1], ['action-send','',[214,236],[734,752],1]];
    const pickWrong = () => { let r = rnd() * WRONG.reduce((a, w) => a + w[4], 0), i = 0; while ((r -= WRONG[i][4]) > 0) i++; return WRONG[i]; };
    const UA = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)', 'Mozilla/5.0 (Linux; Android 15; Pixel 8)', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'];
    // [version, base chance of tapping the link on a try, most tries before giving up]
    // (a base of 0 = never finds the link)
    const PLAN = [['A',.6,4,true],['B',0,3,true],['A',.25,6],['A',0,5],['B',.5,6],['A',.2,8],['C',.3,6],['B',.35,5],['A',.55,6],['C',0,4],['B',.25,7],['A',.15,6],['B',.45,6],['C',.4,6],['A',0,7],['C',.2,5],['D',.45,6],['D',.2,6],['D',0,5],['D',.6,4]];
    PLAN.forEach(([v, base, maxTries, pilot = false], i) => {
      const id = 'V' + v + '-' + code(), at = new Date(now - (PLAN.length + 1 - i) * 29 * 60000).toISOString();
      const ua = i === 9 ? UA[2] : rnd() > .2 ? UA[0] : UA[1];
      let t = 0, seq = 0, screen = 'start', visitStart = 0;
      const ev = (type, extra = {}) => events.push({session:id, type, t_ms:Math.round(t), screen, received_at:at, ...extra});
      const tap = (el, part, x, y, extra = {}) => taps.push({session:id, seq:++seq, screen, element:el, part, x:+x.toFixed(1), y:+y.toFixed(1), t_ms:Math.round(t),
        video_time: screen === 'story' ? +((t - visitStart)/1000).toFixed(2) : null, story_loop:0, pointer:'touch', press_ms:Math.round(between(70, 200)), long_press:false, received_at:at, ...extra});
      ev('page_open', {debug:pilot, user_agent:ua, viewport:'390x844@3'});
      screen = 'story'; ev('story_start', {debug:pilot, user_agent:ua, viewport:'390x844@3'});
      t = between(1500, 6500);
      let tries = 0, done = false;
      while (tries < maxTries) {
        if (rnd() < .1 && t - visitStart < 12000) {        // watched until the story ran out, then came back
          t = visitStart + 17000; ev('endcard_shown'); t = visitStart + 20000; ev('nav_auto'); screen = 'story-next'; t += between(1500, 4000);
          tap('next-story', 'left-third', between(30, 110), between(250, 600)); ev('nav_prev'); screen = 'story'; visitStart = t; t += between(1500, 5000); continue;
        }
        if (rnd() < .08) { tap('background-video', 'center', between(150, 230), between(250, 420), {long_press:true, press_ms:Math.round(between(700, 2200))}); ev('long_press_pause'); t += between(1500, 3500); }
        // Some people let the video play into the end card (17–20 s) before tapping; the end card points at the link
        let inEnd = false;
        if (rnd() < .22 && t - visitStart < 15000) { t = visitStart + 17000; ev('endcard_shown'); t = visitStart + between(17300, 19700); inEnd = true; }
        tries++;
        if (base > 0 && rnd() < Math.min(.9, base + .14 * (tries - 1) + (inEnd ? .25 : 0))) {
          tap('attribution-link', ['text','text','icon','chevron'][Math.floor(rnd()*4)], between(58, 205), between(86, 100));
          ev('link_tapped'); t += 1950; screen = 'app'; ev('app_opened');
          const act = type => { t += between(2000, 11000); ev(type); };
          if (rnd() < .4) act('app_like');
          if (rnd() < .45) { act('app_pause_video'); act('app_play_video'); }
          if (rnd() < .35) act(rnd() < .7 ? 'app_seek_forward' : 'app_seek_back');
          if (rnd() < .2) act('app_mute');
          t += between(8000, 50000); ev('page_hidden'); done = true; break;
        }
        let w = pickWrong();
        // Card taps land on that group's own layout (same part if it has one, else the title)
        if (w[0] === 'sticker-card') { const Z = CARDS[v].zones, z = Z.find(q => q[0] === w[1]) || Z.find(q => q[0] === 'title'); w = [w[0], z[0], [z[1] + 2, z[1] + z[3] - 2], [z[2] + 1, z[2] + z[4] - 1]]; }
        const x = between(...w[2]), y = between(...w[3]), dir = x < LEFT_ZONE ? 'prev' : 'next';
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

  return {TARGET, VERSIONS, STORY_S, ENDCARD_FROM, LEFT_ZONE, CARD, CARDS, AREAS, CARD_PARTS, OUTCOME, OUT_SHORT, OUT_COLOR, RESULT,
    cat, name, esc, median, fmtS, ord, people, when, device, isDesktop, playerActions, sq, pid, vtag, state, start, rerender, openPerson, wirePeople, setHash,
    build, cfg, store, sampleData};
})();
