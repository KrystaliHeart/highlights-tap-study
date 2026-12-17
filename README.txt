Highlights share – tap study prototype + live results

FILES
- index.html ............ the final test, version A (realistic Instagram: left = previous story, right = next story)
- version-b.html ........ the same test, Group B (show info with show name over a dark fade). Generated from index.html.
- version-c.html ........ the same test, Group C (show name on the video, iHeart logo under it). Generated from index.html.
- version-d.html ........ the same test, Group D (show info at the top, smaller video). Generated from index.html.
- results.html .......... live results dashboard for the final test (for you)
- manage.html ........... remove / restore participants, clear all data (opened with Manage on the dashboard)
- b.html, results-b.html  redirects so old Link B links keep working
- archive/ .............. Link A, archived: link-a.html (taps other than the link do nothing) and results-a.html
- archive/round-1/ ...... round 1 links with the old designs (A, B, D), frozen; they send no data
- dash.js, dash.css ...... dashboard code and styles
- config.js ............. where the Google Sheet URL goes
- google-apps-script.gs . the code that saves taps to your Google Sheet
- assets/ ............... videos and images

ONE-TIME SETUP (about 10 minutes)
1. Make a new Google Sheet (use your work Google account if iHeart uses Google Workspace).
2. In the Sheet: Extensions > Apps Script. Delete the sample code, paste everything from google-apps-script.gs.
3. On the line  const DASHBOARD_KEY = 'change-me';  replace change-me with a password of your own.
   On the line  const MANAGE_PASSCODE = 'change-me';  replace change-me with the passcode for the Manage page.
   Save. (Set both only in Apps Script, never in this folder: the repo is public.)
4. Click Deploy > New deployment > gear icon > Web app.
   Execute as: Me.  Who has access: Anyone.  Click Deploy, then approve the permission prompts
   (if Google warns the app isn't verified: Advanced > Go to project).
5. Copy the Web app URL (ends in /exec). Open config.js in a text editor and paste it between the quotes after sheetUrl. Save.
6. Push the folder to the GitHub repo KrystaliHeart/highlights-tap-study. GitHub Pages publishes it about a minute later.

USING IT
- Test link for participants:  https://krystaliheart.github.io/highlights-tap-study/  (Group A)
                                https://krystaliheart.github.io/highlights-tap-study/version-b.html  (Group B)
                                https://krystaliheart.github.io/highlights-tap-study/version-c.html  (Group C)
                                https://krystaliheart.github.io/highlights-tap-study/version-d.html  (Group D)
- Your dashboard:               https://krystaliheart.github.io/highlights-tap-study/results.html
- Archived Link A:              https://krystaliheart.github.io/highlights-tap-study/archive/link-a.html
                                https://krystaliheart.github.io/highlights-tap-study/archive/results-a.html
- Archived round 1 (old designs, no data sent):
                                https://krystaliheart.github.io/highlights-tap-study/archive/round-1/  (Group A)
                                https://krystaliheart.github.io/highlights-tap-study/archive/round-1/version-b.html  (Group B)
                                https://krystaliheart.github.io/highlights-tap-study/archive/round-1/version-d.html  (Group D)
- Planned: 6 participants per version (A now; B and C later). The dashboard numbers people P1, P2… in the order
  they opened the link. Tabs at the top: All / Group A / Group B / Group C / Group D. Under each tab, the side list has
  "All" (the summary) and P1, P2… (one participant at a time).
  First time: click Settings, paste the same /exec URL and your dashboard key. It refreshes every 10 seconds.
- Without a key the dashboard shows only sample data; the key keeps the real data private.
- Each participant's start screen shows a session code: VA-… / VB-… / VC-… / VD-… for versions A/B/C/D (HB-… = version A before versions existed; HA-… / HL-… = archived Link A). It appears in their UserTesting
  recording and matches the Session column in the dashboard.
- Pilot sessions: send pilot participants the test link with #pilot at the end
  (https://krystaliheart.github.io/highlights-tap-study/#pilot). It looks exactly like the real test.
  For your own runs use #debug instead (adds the researcher panel). Both are tagged "pilot", numbered PL1, PL2…,
  and kept out of the results: use the Participants · Pilot · Both switch at the top of the dashboard to see
  only pilots or everyone. The Manage page has a Pilot filter
  where you can remove them.

RESEARCHER VIEW ON THE TEST PAGE
- Add #debug to the test link to see taps live on that device, with red dots and CSV download.

WHAT IS LOGGED (per tap)
Only taps on the Instagram story are logged.
session, seq, screen (story), element, part, x, y (in the 375x812 Figma frame),
t_ms (since "Tap to start"), video_time, story_loop, pointer (touch/mouse), press_ms, long_press
Events: page_open (link opened), story_start, link_tapped, splash_shown, app_opened, page_hidden/visible, nav_next/prev/auto, long_press_pause,
endcard_shown (the story video reached the 3 s iHeart end card at 17 s),
and in the iHeart player: app_like/unlike, app_mute/unmute, app_pause_*/app_play_*/app_replay_* (_button or _video),
app_seek_forward/back (dragged the progress bar). The iHeart player is one-way: there is no way back to Instagram.
(Archived Link A also logged story_loop and back_to_instagram.)

DASHBOARD BUTTONS
- Download CSV: one file for the selected group tab, one row per story tap, with each participant's summary (outcome, time, taps before) repeated on every row.
- Manage: opens manage.html. It asks for the Manage passcode first (checked by your Apps Script), and asks
  again in a new browser tab or after you click Lock. Then it shows a list of every participant.
  Remove: takes one participant off the dashboard (their rows move to "Removed taps" / "Removed events" in the Sheet;
  people after them are renumbered). Restore puts them back. Clear all data (top of the page): starts from zero;
  old data is kept in "archive" tabs in the Google Sheet.
