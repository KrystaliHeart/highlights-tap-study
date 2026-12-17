# Highlights share – Instagram tap study

Unmoderated UserTesting study for iHeartRadio's "Highlights share to Instagram Stories" feature
(Genuin x iHeart). A shared Highlight appears in an Instagram Story as a 20-second video with a
sticker card, plus Instagram's app attribution link "Play on iHeartRadio" under the poster's name.
In Meta's setup, only that attribution link opens iHeartRadio; the sticker is just an image.

## Research questions
1. **Do viewers notice the attribution link** ("Play on iHeartRadio")?
2. **Where else do they expect to tap?** (sticker card, video, name, etc.)
3. **Does the link take them where they expect?** (the iHeart full screen player)

## Test link (final) and archived Link A
- **Final test – `index.html`** (was Link B): realistic Instagram. `index.html` sets
  `window.STUDY_MODE = "B"` before `config.js`. Left third of the story = previous story, anywhere
  else = next story, press and hold = pause, the 20 s story moves on by itself when it ends.
  There is one story before (HelloTester's earlier "sunday reset ☕️" text story, 5 s) and one
  after (another account, "nina.lee", "rainy day plans" text story, 5 s, with a "Send message"
  reply bar). Measures real-world first-try success. The mode-A code paths are still in the file but inactive.
- **Versions A, B, C, D**: the versions differ only in the sticker card on the task page (the iHeart story).
  `window.STUDY_VERSION` (default `"A"`, set in `index.html`) picks the version; it's on `<body data-version>`
  so CSS can switch the card. Session codes are `VA-…`, `VB-…`, `VC-…`, `VD-…`. Older `HB-…` sessions count
  as version A.
- **Task page designs (Dec 2026, Figma "Finalized task page" 20332:7844, frames Option A–D)**. All four are dark, no white card.
  Each group's sticker card has `data-el="sticker-card"`; CSS shows only the one for `body[data-version]`. Frame coords
  (story top = frame y 48) are in `CARDS` in dash.js (card box + part zones, used by the dashboard and the sample data):
  - **A** (`index.html`, `.sticker`): **solid black** card (#000, user's choice so it reads as a card, unlike B), radius 16, 56 px art, HIGHLIGHTS (#f4747c) ·
    2 min 22 sec + white iHeart logo, 2-line white title. Frame x 24–352, y 545–625. Parts show-art / content-type / iheart-logo / title.
    The story video is **zoomed 1.72× from the top in A only** (`#storyVideo` transform) so the card sits on sharp video (the
    recording's bottom third is a blurred fill). That pushes the burned-in captions below the story, so **`.acap` redraws the
    captions above the card** (Poppins 600 19px, word-by-word fade-in) from `ACAP_CUES` in index.html, timings read off
    story.mp4 at 10 fps. Zoom and redrawn captions are off from 17 s (`#storyMain.endcard`) so the end card shows in full.
    If story.mp4 is ever replaced, redo `ACAP_CUES`.
  - **B** (`version-b.html`, `.sticker-b` + `.sgrad` bottom scrim): no card background; 64 px art, HIGHLIGHTS row + logo,
    2-line title, "The Breakfast Club" (#939697). Frame x 22–353, y 550–641. Parts + show-name.
  - **C** (`version-c.html`, `.sticker-c` + `.sgrad`; was Group D until Dec 17 2026): no card; 60 px art, "The Breakfast Club" (Open Sans 600 16px), title
    (Open Sans 12px), and a large white iHeart logo (84×19) centered under them. Frame x 27–347, y 549–644.
    Parts show-art / show-name / title / iheart-logo.
  - **D** (`version-d.html`, `.sticker-d`; was Group C until Dec 17 2026): the story video is **inset** (241×428 at story 66,163, radius 20) over a blurred,
    dimmed copy of itself (`#storyBlur` canvas, drawn ~15 fps from the video, only in D) and a taller top fade (174 px).
    The sticker card sits at the **top**, under the header: frame x 24–350, y 124–180. Parts show-art / content-type / iheart-logo / title.
    Taps on the blurred area beside the video still log as `background-video` (same navigation as the other groups).
  - `.sgrad` is the story's bottom fade (B, C). Don't reuse `.botgrad`: that's the iHeart player's fade.
  - Logos: `assets/iheart-logo-white.svg` (46×10.4) and `assets/iheart-logo-white-lg.svg` (84×16.6), from Figma.
  - **Round 1 (designs before Dec 17 2026) is archived** in `archive/round-1/` (`index.html` = A, `version-b.html`, `version-d.html`,
    frozen from commit 85be531, `<base href="../../">`, **sheetUrl blank so they send no data**; old dashboard backgrounds in
    `archive/round-1/assets/`). Its 32 sessions were moved to the Sheet's "… archive <date>" tabs with Manage → Clear all data.
    Don't edit the archive unless asked.
  `version-b.html`, `version-c.html` and `version-d.html` are **generated** from `index.html` (only the STUDY_VERSION line differs).
  After any edit to `index.html`, regenerate all three (change D/d to B/b and C/c for the others):
  `sed 's|window.STUDY_VERSION = window.STUDY_VERSION \|\| "A";|window.STUDY_VERSION = "D"; /* version-d.html: generated from index.html, do not edit by hand */|' index.html > version-d.html`
- **Link A – archived** in `archive/link-a.html` (frozen copy, `<base href="../">` so it loads
  assets and `config.js` from the root; git tag `link-a-final`). Taps anywhere except the link do
  nothing. Session codes `HA-`; old `HL-` sessions are Link A data from before the split.
  Don't edit the archive unless asked.
- `b.html` and `results-b.html` are only redirects (to `./` and `results.html`, keeping the `#…`
  hash) so old Link B links keep working. `b.html` is **no longer generated** from `index.html`.

## Participant flow
1. Start screen: task prompt card, "Tap to start / Turn your sound on" + session code at the bottom
   (needed so browsers allow sound; the code shows in the UserTesting recording).
2. Instagram story (Figma frame 19812:107191): status bar, story progress bars, avatar +
   "HelloTester 2m", "Play on iHeartRadio" link, sticker card (Option C), Instagram action bar.
   The story is the poster's own view (Activity / Highlight / Send / Mention / More).
3. Tapping "Play on iHeartRadio": link dims 0.14 s → story shrinks/darkens and the iHeart splash
   grows from the link position (0.5 s) → red iHeart splash (Figma 19692:104874) held 1.3 s →
   full screen player (Figma 19812:107338) fades in and plays the highlight with sound.
4. The iHeart player is **one-way**: there is no back button. It has working controls:
   thumbs up (`#ctlLike`), mute/unmute (`#ctlMute`), pause/play (`#ctlPlay`, becomes replay when the
   video ended), tap the video to pause/play/replay (a center icon flashes), and a draggable
   progress bar (`#appProg`, maps to the real ~103 s video; shows a time tooltip while dragging).
   Seeking needs a server with HTTP range support (GitHub Pages has it; `python3 -m http.server` does not).
- `page_open` is logged as soon as the page loads (before "Tap to start"), so the dashboard can number
  participants P1, P2… in the order they opened the link.
- **Task prompt** (`TASK_HTML` in `index.html`): shown **only on the start screen**, not on the story
  or the player.
- Taps are logged **only on Instagram story screens** (`story`, `story-prev`, `story-next`), not on
  the splash or player. Player use is logged as events (below).
- The whole UI is a 375×812 frame scaled to fit the screen; all tap x/y are in that frame's coordinates.

## Data pipeline
prototype → Google Apps Script web app → Google Sheet "Highlights_Share_Tap study data"
(tabs `Taps` and `Events`) → dashboards poll every 10 s.

- `config.js` holds `sheetUrl`, the Apps Script `/exec` URL (general `script.google.com/macros/s/…`
  form, not the `/a/macros/iheart.com/` one). Used by the prototype and the dashboards.
- `google-apps-script.gs` is the script source. The real dashboard key is set in the deployed
  script only. **Never write the dashboard key into any file in this folder** (the folder can be public).
  The dashboards ask for it once in Settings and keep it in localStorage.
- **Manage passcode:** `MANAGE_PASSCODE` in the script (placeholder `'change-me'` in the repo; the real one
  is set only in the deployed script, **never written into any file here**, same rule as the dashboard key).
  `action=check_pass|clear|remove|restore` need `&pass=` to match; while it's `'change-me'` they return
  `passcode_not_set`. manage.html shows a passcode screen first (checked via `check_pass`), keeps the passcode
  in sessionStorage for that tab only, has a Lock button, and relocks on `wrong_passcode`. Without a connected
  Sheet it offers "preview with sample data" (no changes possible).
- The script: `doPost` appends rows; `doGet?key=…` returns `{taps, events}`;
  `action=clear` renames the tabs (incl. Removed tabs) to "… archive <date>" (nothing is deleted);
  `action=remove&sessions=CODE` / `action=restore&sessions=CODE` move one participant's rows between
  Taps/Events and "Removed taps"/"Removed events"; `action=removed` returns `{removed_taps, removed_events}`.
- **Sheet columns are fixed in the script.** Adding a new field means editing `TAP_COLS` /
  `EVENT_COLS` in the script *and* redeploying; otherwise new fields are silently dropped.
  Prefer encoding new information in existing fields or event `type` names when possible.
- Redeploying the script: Apps Script → Deploy → **Manage deployments** → pencil → Version: New
  version → Deploy. **Never "New deployment"**: that creates a new URL and breaks `config.js`.
- Access must stay "Anyone" so participants (not logged in) can post data.

### Tap row (Taps tab)
`session, seq, screen, element, part, x, y, t_ms, video_time, story_loop, pointer, press_ms, long_press, received_at`
- `element` values come from `data-el` attributes: `attribution-link` (parts icon/text/chevron),
  `sticker-card` (show-art, content-type, iheart-logo, title), `background-video`
  (left-third / center / right-third), `avatar`, `username`, `timestamp`, `progress-bar`,
  `status-bar`, `action-activity|highlight|send|mention|more`, `action-bar-empty`, `home-indicator`,
  `story-empty`, `outside-phone-frame`, final test (B) only: `prev-story`, `next-story` (part left-third/right),
  `reply-bar`.
- `t_ms` = ms since "Tap to start". Taps are sent on pointerup (so press_ms is known).

### Event row (Events tab)
`session, type, t_ms, screen, loop, debug, viewport, user_agent, received_at`
- Types: `page_open` and `story_start` (both carry debug, viewport, user_agent), `link_tapped`, `splash_shown`,
  `app_opened`, `page_hidden`, `page_visible`, `autoplay_muted`, `app_autoplay_muted`,
  `nav_next`, `nav_prev`, `nav_auto` (screen = the story it left), `long_press_pause`,
  `endcard_shown` (once per visit to the task page, when the story video passes 17 s = the 3 s iHeart end card starts;
  added Dec 2026, older sessions don't have it).
- iHeart player (screen `app`): `app_like`, `app_unlike`, `app_mute`, `app_unmute`,
  `app_pause_button|video`, `app_play_button|video`, `app_replay_button|video` (suffix = side button
  or tap on the video), `app_seek_forward|back` (progress bar drag released).
- Archived Link A data also has `story_loop`, `back_to_instagram` and `task_opened`.
- **Pilot sessions:** links ending in `#pilot` (pilot participants: looks exactly like the real test) or
  `#debug` (your own runs: also shows the researcher panel) log `debug=true` (the Sheet column keeps the name
  `debug`). The UI calls them **pilot**: numbered PL1, PL2…, dashed outline on their squares, "pilot" tag.
  The dashboard header has a **Participants · Pilot · Both** switch (`state.sessions` = real / pilot / both,
  remembered in `tapstudy.sessions`; default Participants). `build(which)` filters by it; the eyebrow and CSV
  file name say when pilots are shown; Pilot view hides the 6-planned placeholder squares. The Manage page lists them with an
  All / Participants / Pilot filter so they can be removed.

## Dashboard (`results.html`)
- Goal: can people **finish the task** (= tap "Play on iHeartRadio" and land in the iHeart app)?
  Hypothesis: the link isn't noticed; people tap the sticker card and get bounced to other stories.
- Terms: **task page** = the iHeart story; **try** = one tap on the task page; **visit** = each time the
  task page is on screen (`segments` of kind `main`).
- Layout (the UI says **Group** for version):
  - Header: title; on the right the test-session toggle, status, Settings, then **Download CSV** and
    **Manage** side by side. Manage opens `manage.html`: a table of all participants with **Remove** per
    row (rows move to the Removed tabs; P numbers after them shift up), a "Removed participants" table
    with **Restore**, and **Clear all data** at the top. Remove/Restore need the updated Apps Script; the
    page shows a notice if the deployed script is older. With sample data it only changes the preview.
  - Under the header, a tab row: **All · Group A · Group B · Group C · Group D**.
  - Under each tab, a side list: **All** (the summary for that group) + **P1, P2…** (one participant).
  - URL hash keeps the state: `#v=A&p=P3`; old `#s=<session code>` links still work.
- **Participants are numbered P1, P2… across all versions** in the order they opened the link
  (`page_open`, else `story_start`). Pilot (`#pilot` / `#debug`) sessions are numbered PL1, PL2… and hidden unless Pilot or Both is chosen.
  `Dash.TARGET = 6` planned participants per group.
- **About study** button in the top bar opens a dialog (`about()` / `mountAbout()` / `RQ` in results.html): study purpose,
  the 6-per-design caution, and the three research questions, each linking to the sections that answer it
  (RQ1 → 01, 02, 03, 05; RQ2 → 04; RQ3 → 07, 03, 04); a link closes the dialog and jumps to the section (instant
  scroll; it returns to the summary first if a participant is open). Sections carry RQ labels. **Naming (user's choice):** the area on the task page with the clip's info (show art, HIGHLIGHTS label, title, show name,
  iHeart logo) is always called the **sticker card** on the dashboard, whatever it looks like in each group (section 04
  "Sticker card tapping behavior" defines it in its subtitle). Don't call it "show info" or "white box". Note: in the final test only the link opens iHeart;
  other taps move stories (the "only the link can be tapped" wording was Link A).
- Summary ("All" in the side list): headline "X of N people finished the task" with an outcome list
  (**finished on the 1st try** highlighted, finished after more tries, didn't finish, average tries to
  finish) and a "Tries until they found the link" bar chart; group squares; findings; "Groups side by
  side" (All tab, 2+ groups with data); 1) tap map ("Where did they tap?") with ONE control: 1st tap /
  2nd tap / 3rd tap / 4th tap + / All taps (the Nth tap on the task page; keep it a single toggle, the user
  found two combined toggles confusing); 2) who finished on which try / visit;
  3) **The end card (last 3 seconds)** (`endcard()` / `ecChart()`): stat strip (reached the story → saw the end card →
  watched it to the end → tapped the link during it), the answer sentence counting only people who saw it before finding
  the link, a 5-row split (found the link before it / during / on a later visit / never / never saw it and didn't finish),
  and "When each visit to the iHeart story ended" (counts visits, says so; visits stacked by the second they ended, end card zone shaded, colored by
  how the visit ended). Per visit `s.ecVisits` in dash.js: video restarts at 0 s each visit; reach = video_time of the
  tap that left, 20 s if `nav_auto`, ≥17 s if `endcard_shown`, else estimated from the clock. `ecSec` = seconds of the
  end card that played on that visit (0–3, video time, so press-and-hold pauses don't add); `s.ecMaxSec` = most on one
  visit. Shown as "How much of the end card they watched" (counts **people**, each once by their most on one visit: all 3 s / 2–3 /
  1–2 / under 1 s / never reached it; hover a square for each visit), the participant's
  End card tile and story, the table column "End card watched" and CSV columns. Also in the participant
  story/tiles/journey (red line = end card on screen)/steps, the table ("Saw end card"), Groups side by side and the CSV;
  4) **Sticker card tapping behavior** (tiles, heat map / numbered dots drawn on a crop of each group's
  page screenshot, box + zones from `CARDS` in dash.js (frame coords; the story starts 48 px below the frame top), which part, what the tap did, which time on the task page, each card tapper and
  whether they still found the link); 5) time to finish / give up / first tap; 6) table; 7) after iHeart.
- One participant (P… in the side list), within the selected group tab: narrative, tiles, journey strip, phone with numbered
  taps (filter by visit, Replay), step-by-step list, their card taps, iHeart player use. ↑/↓ keys move.
- `dash.js` = data (sessions, visits, tries, what each tap did, P numbering), chrome, CSV, sample data
  (A/B/C/D sample sessions, some give up, one never starts). `results.html` = rendering. `dash.css` = styles.
- `assets/story-bg.jpg` is a screenshot of the current story page (375×812 @2x) so taps line up with it.
  Retake it if the story layout changes. `assets/story-bg-b.jpg` / `story-bg-c.jpg` / `story-bg-d.jpg` are the same for Groups B / C / D (all taken with headless Chrome at
  375×812 @2x, video paused at 6 s); the dashboard picks the background per group (`bgOf`), and on the All tab with
  several groups the tap map (section 01) shows **one phone per group**, each on its own page with only that group's taps, then the
  combined list with a "By group" column (people who tapped there / people in that group who started; user asked for this because
  the sticker cards differ by group). Section 04 draws each group's sticker card from a crop of its image
  (`CARDS[v]`), with one drawing per group on the All tab.
- The archived Link A dashboard (`archive/results-a.html`) uses frozen copies `archive/dash.js` and
  `archive/dash.css`; it's not linked from the main dashboard.
- Both show clearly labeled sample data until Settings has the URL and key. Keep that behavior.
- **Say what is counted.** People, visits and taps are different units; every count says which ("of 32" people, "81 visits",
  "· taps"). Prefer counting people, each once; when a chart counts visits or taps, say so in its title or subtitle.
  The side list says "32 started of 40" (started = tapped “Tap to start”); group progress says "30 started · 6 planned" once over target.
- No build step and no external JS libraries; plain HTML/CSS/JS, Geist + Geist Mono from Google Fonts.
  Visual language (Vercel / Linear-like, minimal): near-white paper `#fafafa`, white panels with 1px hairlines,
  no shadows, radius 6px controls / 10px panels, one neutral gray family, one segmented-control style,
  stat strips (one container split by hairlines) instead of separate cards, neutral gray bars behind list
  labels, colors defined as CSS variables at the top of `dash.css`. **Outcome colors (user's choice): green `--first` = finished on the 1st try, orange
  `--later` = finished after more tries, gray `--never` = didn't finish**; solid, never faded (faded
  colors read as invalid data). **Groups A/B/C are not color-coded** (one neutral tag), to keep the
  number of color codes down. iHeart red stays only for the "Play on iHeartRadio" link in tap maps.

## Assets (`assets/`)
- `story.mp4` (20 s, 1080×1920): 17 s trimmed from a screen recording of the iHeart app with the app
  UI removed (blurred soft fill top and bottom, captions kept), loudness raised to about −10 LUFS,
  then a 3 s end card animation ("Watch the full Highlight in iHeart", up arrow pointing at the link,
  phone mockup sliding up, iHeart logo) with the first 3 s of the iHeart sonic logo, lowered 3 dB.
- `app.mp4` (~103 s): the full highlight from a second app recording, UI removed the same way,
  stopped before an in-app "double tap to like" tip; about −11 LUFS.
- SVG icons exported from Figma; `showart.jpg` cropped from the recording; `story-bg.jpg` and
  `app-bg.jpg` are screenshots used as dashboard backgrounds.
- The source recordings are not in this folder. Figma file: UKZm9bBjHmtPZM3TcLfbkc
  ("[External] Genuin x iHeart – Highlights").

## Publishing
- Participant links are hosted on **GitHub Pages** from the personal public repo
  `KrystaliHeart/highlights-tap-study` (this folder is that repo's checkout, branch `main`).
  iHeart's GitHub org only allows private repos, so Pages can't serve public links from there.
  Test link (version A): `https://krystaliheart.github.io/highlights-tap-study/`, Group B: `…/version-b.html`, Group C: `…/version-c.html`, Group D: `…/version-d.html`, dashboard `…/results.html`;
  archived Link A at `…/archive/link-a.html` and `…/archive/results-a.html`; round 1 (old designs, no data sent) at `…/archive/round-1/`, `…/archive/round-1/version-b.html`, `…/archive/round-1/version-d.html`.
  Pages rebuilds about a minute after a push.
- **While the project is running, push every change to the personal repo only** (commit in this
  folder, `git push` to `origin`). Do **not** push to `iheartradio/UXD` along the way.
- **When the project is finished**, copy the final folder into `iheartradio/UXD`
  (`~/UXD`, folder `prototypes/highlights-tap-study`) and update the pull request there
  (branch `add-highlights-tap-study`, PR #98, needs an approving review before it can merge).
  Only do this when the user says the project is done.
- Older Netlify links (`https://<site>.netlify.app/…`) may still exist from before the move.

## Before pushing or deploying, check
- Open `index.html#debug`: tap around, open the app, try the player controls and the progress bar;
  the researcher panel logs taps and there are no console errors. `b.html` still redirects.
- Dashboards load with sample data when no key is set, and with live data after Settings.
- `config.js` still points at the `/exec` URL; no dashboard key anywhere in the files.
