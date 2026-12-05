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
  reply bar). Measures real-world first-try success. Session codes start with `HB-`.
  The mode-A code paths are still in the file but inactive.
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
- The script: `doPost` appends rows; `doGet?key=…` returns `{taps, events}`;
  `doGet?key=…&action=clear` renames the tabs to "… archive <date>" (nothing is deleted).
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
- Types: `story_start` (carries debug, viewport, user_agent), `link_tapped`, `splash_shown`,
  `app_opened`, `page_hidden`, `page_visible`, `autoplay_muted`, `app_autoplay_muted`,
  `nav_next`, `nav_prev`, `nav_auto` (screen = the story it left), `long_press_pause`.
- iHeart player (screen `app`): `app_like`, `app_unlike`, `app_mute`, `app_unmute`,
  `app_pause_button|video`, `app_play_button|video`, `app_replay_button|video` (suffix = side button
  or tap on the video), `app_seek_forward|back` (progress bar drag released).
- Archived Link A data also has `story_loop`, `back_to_instagram` and `task_opened`.
- Sessions opened with `#debug` in the URL have `debug=true` and are hidden in the dashboards
  unless "Include my test sessions" is ticked. `#debug` also shows a researcher panel on the test page.

## Dashboards
- **Study size: 9 participants.** One square / row / column per person, counts written as
  "4 of 9" (no percentages). `Dash.TARGET = 9` in `dash.js` sets the number of planned slots.
- `dash.js` + `dash.css` – shared: top bar with "Results" / "Link A (archived)" tabs (`PAGES`), settings,
  Clear data, Download CSV (final test + archived A, one row per tap with participant columns incl.
  `player_actions`), polling, session building (`s.player` counts of player events), outcome cards
  (the main page shows only the final test; the archived A page also shows the A card), "After the link
  opened iHeart" list (time in iHeart + player-action chips), sample data (9 + 9).
  Outcomes, same colors everywhere: link on the first tap/try (red), found it later (pink), never found it (gray).
- `results.html` – final test (was the Link B dashboard): headline + outcome card, findings;
  1) per-session timelines (which story was on screen) and an end-card dot plot; 2) first-tap zone
  map with a list of first-tap spots; 3) after the link (one-way, player actions); participants
  table with journeys and player actions.
- `archive/results-a.html` – archived Link A dashboard (`<base href="../">`): taps in order, spot
  matrix and tap map, after the link, participants table.
- Selecting a person anywhere (square, name, matrix cell, table row, timeline) highlights them on
  the whole page. Links like `results.html#s=HB-1234A` open with that person selected.
- Both show clearly labeled sample data until Settings has the URL and key. Keep that behavior.
- No build step and no external JS libraries; plain HTML/CSS/JS, Inter from Google Fonts.
  Visual language: cool gray paper `#f3f4f6`, white panels, iHeart red `#c6002b` reserved for the
  link / success, colors defined as CSS variables at the top of `dash.css`.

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
  Test link: `https://krystaliheart.github.io/highlights-tap-study/`, dashboard `…/results.html`;
  archived Link A at `…/archive/link-a.html` and `…/archive/results-a.html`.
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
