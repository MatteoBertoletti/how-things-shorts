# Raw to Real — autonomous daily production runbook
Channel: **Raw to Real** (@RawToRealStudio, id `UC9I7yZhKlFvd6mbtsXb4NMQ`). One 10 s silent 3D cutaway loop Short per day. The owner publishes by hand (a session cannot upload to YouTube). Owner writes Italian: every message to the owner is in **Italian, short (mobile)**, videos/titles/tags are English.

## Daily rhythm (Europe/Rome)
- **21:26 "Analisi e coda idee"**: read results, update `SERIES_BIBLE.md` + `QUEUE.md`, pick tomorrow's idea.
- **04:47 "Produzione video del giorno"**: build tomorrow-noon's video from the top READY item of `QUEUE.md`, QA it, deliver to the owner.
- Owner reviews in the morning and publishes **12:00 Italy** (peak 11–14 Italy; audience India/Philippines/US, 69% mobile, English).
- Nothing is ever published by a session. If the owner rejects a video in chat, fix it and re-deliver.

## Bootstrap in a fresh session (nothing persists between sessions)
1. `mcp__claude-code-remote__add_repo` owner `MatteoBertoletti` repo `how-things-shorts` access `push`; clone as told, then `register_repo_root`. Work in the clone.
2. `git config` is not needed: commit with `git -c user.name=claude -c user.email=noreply@anthropic.com`. End every commit message with the two attribution lines given in the session system-reminder (Co-Authored-By + Claude-Session). Push with `git -c push.negotiate=true push origin main`.
3. Deferred MCP tools (vidIQ, NextLev) must be loaded with ToolSearch `select:` before use.
   - Learned in the first cloud run (EP.13, 1 Dec): the repo is **already cloned in the working dir** (`/home/claude/how-things-shorts`, remote origin, push works with `git -c push.negotiate=true push origin main`); `add_repo` / `register_repo_root` may not even exist as tools -> skip them if so, do not waste time. Run `git pull` first.
   - `soundfile` is missing from the image: `tools/produce.sh` now auto-runs `pip install --break-system-packages soundfile numpy scipy pillow`. `npm i` is also done by the script.
   - Console "404" lines from `tools/stills.py` are harmless. Mixkit SFX download works from the cloud.
   - A produce run takes ~5 min here (not 25): run it in the background with `(nohup bash tools/produce.sh ... > /tmp/p.log 2>&1 &)` and poll with `sleep <=100; tail /tmp/p.log` (one Bash call must stay under 2 min).
   - Do NOT commit `render_ep*/` (126 MB, now git-ignored); commit `episodes/epNN_*` + `QUEUE.md` (+ `git add -f` the single final mp4).
4. Chrome (`/usr/bin/google-chrome`), ffmpeg, node, python (numpy/scipy/soundfile/PIL/playwright) are in the image. `tools/produce.sh` runs `npm i`, downloads the Mixkit SFX previews it needs and renders everything.

## Evening analysis (21:26)
1. vidIQ `vidiq_channel_videos` (videoFormat `short`) + `vidiq_channel_stats` (from = 7 days ago) for the channel. For each video younger than 3 days also `vidiq_video_stats` hourly (to compare at equal age: EP.09 padlock had 3,250 views at 3.5 h).
2. Append/refresh the results table in `SERIES_BIBLE.md` ("Loop experiment log"): views, likes, age, verdict. Known: padlock 14.7K (outlier); pen 1.2K; combination lock 0.9K; door latch 1.5K (all old-band 1–2K).
3. **Decision rule** over the last 10 loops: >=3 above 5K views -> keep the formula; none above 3K -> change the mechanism *type* or the format (do not just change the object) and say so to the owner.
4. Research for new ideas (3–5 vidIQ calls max, each 5 credits): `vidiq_outliers` contentType `short`, maxSubscribers 50000, publishedWithin thisMonth, keywords from QUEUE themes ("mechanism", "cutaway", "how it works 3D", locks/latches/ratchets/engines/tools). Look for 3D cutaway / mechanism Shorts of 8–20 s with breakout >=5 on small channels. Add 2–3 new items to `QUEUE.md` (object, why it is an outlier, its video id/views), remove duplicates, never repeat the same mechanism twice in a row.
5. Mark exactly one item READY for tonight's production (highest priority). Commit + push `QUEUE.md` and `SERIES_BIBLE.md`.
6. `SendUserMessage` (Italian, <=8 lines): yesterday's numbers, decision-rule status, tomorrow's object and why.

## Production (04:47)
Goal: `out/<ep>_final.mp4` that passes `tools/qa_final.py`, plus `youtube.md`.
1. Take the READY item; next episode number = highest `episodes/epNN_*` + 1. Create `episodes/epNN_<slug>/` with `episode.js`, `script.json` (`{"ep":"epNN","title":"...","format":"9x16","voice":false,"lines":[]}`), `sound.json` (copy from the latest episode), `youtube.md`.
2. Write `episode.js` by **copying the closest template and changing the object** — best templates: `ep12_door_latch` (glossy opaque hero -> x-ray -> close-ups -> hero, 4 cycles), `ep11_combo_lock` (rotating wheels, bar, linkage), `ep10_click_pen` (plunger/cam/ratchet), `ep09_lock_loop`. Contract: `export async function build(ctx, script, timing)` returns `{ seek, END, sfx, lines:[], shots, caps:[], lockTicks }`; `seek(t, g)` poses everything as a pure function of t.
3. **Frame 0 rule (most important):** the first frame must show ONE big, instantly recognisable, full-bleed object (fills >=70% of the frame height/width, never a small object in dark empty space). Padlock (14.7K) did this; pen/combination lock/door latch with small or cropped frame 0 did not (but the door latch with a full-bleed door also got only 1.5K, so frame 0 alone is not sufficient — keep testing).
4. Loop rules: exactly 10 s, no text, no voice; periodic motion (cycles of 2.5/5 s), camera periodic (return to the wide shot at t=10), last frame ~ first frame; first visible change within 3 frames; zero static stretches >1 s.
5. Look rules (the owner rejected the grey/flat pen and the orange wood door): polished brass/steel with env reflections, a dark radial-gradient backdrop plane, semi-transparent glass shell + blue edge lines for x-ray, warm key light + blue fill (copy the rig), no chunky flat primary colours, no blown whites, thin parts rather than boxes, a small orange/green emissive glow only where the mechanism engages. Exposure: luma per second >= 60 and no clipping.
6. Render stills first and LOOK at them: `python3 tools/stills.py out/s 0 1 2.5 5 7.5 9.9 && python3 tools/sheet.py out/s` then Read `out/s/sheet.jpg`. Fix framing/materials until it looks premium and the mechanism is readable. Max 3 iterations.
7. SFX: names in `sound.json` (pen_click, plastic_click, metal_tink, metal_click, ui_tick, press_thud, whoosh_soft ...). Put events on the 96 BPM grid (beat = 0.625 s). Music is generated: `tools/loopmusic.py` (transposition arg: use a different semitone shift per episode, 0..5); loop is seamless (`bed_loop: true`, `bed_db_fx -4`).
8. Run `bash tools/produce.sh epNN_<slug> <shift>` (~8 min, can exceed 10 min: run it in the background and poll). It prints PASS/FAIL lines; if FAIL, fix `episode.js` (exposure, camera speed, loop closure) and rerun. Read `out/epNN_*_sheet.jpg` and judge it honestly.
8b. QA tuning learned on EP.13: a black hero object on a dark backdrop fails "luma per second >= 60" -> raise `toneMappingExposure` (~1.3-1.5) and use a mid-blue radial backdrop (`#3a5690 -> #1d3052 -> #0b1222`); "no jump > 14" fails on fast camera moves and on the x-ray fade at the loop end -> keep each camera move >= 1.5 s and the x-ray fade ~1.6 s. Typical: 3-4 produce runs.
9. Packaging `youtube.md` (template: `episodes/ep12_door_latch/youtube.md`): TITLE `How a <Object> Works (3D Cutaway)` (<=70 chars; score it with `vidiq_score_title` type `short`, >=85); each score call = 5 credits and variants of the plain template score within 81-84 for 'Hair Clipper': try at most 2 variants, then keep the plain template and say the score, DESCRIPTION 3–4 lines + `Simplified 3D visualization, not real footage.` + hashtags incl. #Shorts, TAGS <=480 chars, PINNED COMMENT, TIME 12:00 Italy, CATEGORY Education.
10. Commit + push `episodes/epNN_*` (the mp4 is committed in the episode folder and git-ignored by `*.mp4` -> use `git add -f` only for the single final mp4) and update `QUEUE.md` (item -> DONE with ep number).
11. Deliver: `SendUserFile` the final mp4 (status `proactive`, display `render`) and `SendUserMessage` in Italian, <=12 lines: one line what it is + why chosen, then separate copy blocks (separate ``` blocks so each copies with one tap): Titolo, Descrizione, Tag, Commento fisso; "Da pubblicare alle 12:00, categoria Education".
12. If after 3 honest attempts the video is not good or QA keeps failing: do NOT deliver a bad video. Send a short Italian message saying what failed and what you tried, and deliver the best attempt only if the owner could still reasonably use it (say so).

## Fixed facts / rules learned
- Titles keep the plain template (one variable at a time). Pinned comment: "Which everyday mechanism should I open up next?" (or "Which lock should I open up next?" for locks).
- Competitors that broke out post 1–2 Shorts/day for 10–20 videos before takeoff; we are at ~13 loops/videos. Subscriber conversion ~0.03–0.12%.
- Never reproduce someone else's video: take the *theme* (door latch, hair clipper) and build our own 3D scene.
- Safe to modify: everything in `episodes/`, `tools/`, `QUEUE.md`, `SERIES_BIBLE.md`. Do not touch old episodes except as templates.
- vidIQ credits are limited: budget ~25 credits per run (5 per call).
