# HOW THINGS — series bible

Vertical 3D shorts (1080x1920, 30 fps), built entirely in code (three.js + cannon-es + Playwright + ffmpeg).
Every episode stands alone. On-screen text and narration in English. Always "Simplified 3D visualization, not real footage".

## Episode list

| EP | Object | Angle | Material family | Length | Audio | Palette | Next-episode choice (green / red) |
|----|--------|-------|-----------------|--------|-------|---------|------------------------------------|
| 01 | Zipper (#5 metal, generic) | How it works inside | Metal + textile | ~49 s | ElevenLabs narrator (EN) | Brass & Blueprint | Glass bottle / Ballpoint pen |
| 02 | Glass bottle (generic long-neck) | How it's made (sand → bottle) | Glass | ~45 s | ElevenLabs "Brian" (EN) | Ember & Slate | Gummy bear / Pencil |
| 03 | Pencil (hexagonal, yellow, HB, no brand) | How it's made (tree → pencil); twist: no lead, two halves glued | Wood + mineral | ~38 s | ElevenLabs "Brian" (EN) | Cedar & Graphite | Gummy bear / Toy brick |
| 04 | Toy brick 2x4 (red hero, yellow + blue support, no brand, no logo) | Why it sticks (interference fit), then how it's made; twist: no glue, no click, the stud is slightly too big | Plastic | ~32 s | ElevenLabs "Brian" (EN) | Signal red on graphite-blue | Gummy bear / Ballpoint pen |
| 05 | Ballpoint pen (click pen, round white barrel, blue button and grip ring, no brand) | Why it has a ball, then how it's made; twist: the ball is the cap and the roller in one; callback to EP 04 (injection molding) | Plastic + metal | ~29 s | ElevenLabs "Brian" (EN) | Ink blue & brass on night navy | Crayon / Paper clip |
| 06 | Paper clip (galvanized steel wire, no brand) | How one wire becomes a paper clip: straighten, cut, three bends (structure A, answer only in the last third); twist: no glue, the steel springs back and that is the grip | Metal wire | 23.95 s | ElevenLabs "Brian" (EN), speed 0.9, new chain | Night navy + signal orange | Crayon / Rubber band |
| 07 | Rubber band (natural rubber, no brand) | How a rubber band is made: press out a tube, bake on a rod, slice into rings (structure A, answer only in the last third); twist: one tube, hundreds of bands, no seam, it snaps back | Rubber | 23.93 s | ElevenLabs "Brian" (EN), speed 0.9, new chain | Night navy + amber | Crayon / Gummy bear |
| LONG 01 | Pencil (long form 16:9, 4:45) | How pencils are made: no lead, history, graphite layers, core, wood, sandwich, paint/ferrule/eraser | Graphite + wood | 4:44.8 | ElevenLabs "Brian" (EN), stretched 10 % | Graphite / cedar / pencil yellow on slate | — (end screen: next = ballpoint pen) |
| LONG 02 | Zipper (long form 16:9, 4:20, mechanism video) | How zippers work: offset rows, bump and hollow, the Y channel (x-ray), the wedge, stops and lock pin, three kinds of teeth, short history, failures + verified fixes | Metal + plastic + textile | 4:20.1 | ElevenLabs "Brian" (EN), new settings, no stretch | Graphite / cold blue / yellow on slate; x-ray = blue glass + white-blue glowing Y | — (end screen: next = glass bottle) |

Material rotation: food, plastic, metal, glass, paper, textile, electronics, rubber, ceramics, everyday gadgets.
EP 04 should not be wood, glass or metal (gummy bear = food, toy brick = plastic; decided by comments).
EP 06 is decided by comments between a crayon (wax) and a paper clip (metal wire).

## Shorts safe area (since EP 02)
iPhone crops ~50 px per side; the top bar covers ~230 px; the action icons cover x > 870 between y ≈ 900 and 1870;
channel name + title sit below ~1600. Everything that must be read lives in x 70–870, y 250–1560 (`SAFE` in js/overlay.js).
The 3D camera is shifted 70 px left (`setViewOffset`) so the subject sits in the safe centre (x ≈ 470).
Check with `python tools/safe_preview.py out.jpg still1.jpg ...` before rendering.
Render in two layers: `tools/render.py render plate`, `tools/render.py render over`, then `tools/composite.sh`.

## On-screen text rules (since EP 02 v2, js/overlay.js v2 helpers)
- NEVER STATIC: after the pop-in every text keeps moving (scale drift 1.00 → 1.06, ±1.5° sway, accent glow/colour pulse, or word-by-word reveal). No hold longer than 1.6 s; split long lines into 2–3 beats.
- TIMING: each text starts on the real start of its word (voice alignment, within 80 ms) or on its sound-effect hit, and ends with a pop-out (scale 1.0 → 0.85 + fade, 0.1 s), never a plain cut.
- RHYTHM: a new text change every 1.0–1.5 s from 2 s to the end card; about 26–32 text events per episode (stickers included).
- PLACEMENT: text never covers the subject; if the subject fills the lower half, use the top band (y ≈ 400–600). Check with tools/safe_preview.py.
- NUMBERS: Anton, big, accent/heat colour with glow, and they COUNT (`counter()`): up to the value in 0.5–0.7 s, then a glow beat; temperatures use the hot-glass colour ramp.
- MOTION MIRRORS ACTION (`captionFx` fx): flip rotates with the mechanism, inflate follows a blow, shake (3 frames) + white flash on hits, stamps slam in with a shake.
- 3D labels: `tag()` = small accent label with a leader line from a projected 3D point (used for ingredients).
- Stickers: hold 1.2 s with a small wobble (`sticker(..., { hold: 1.2, wobble: true })`).
- Hook title (`hookTitle2`): full and readable on frame 0 (it is the thumbnail); from frame 1 a gloss band sweeps the big word once, the big word breathes on a 0.5 s beat, the raw-material word turns accent for 0.4 s when spoken, the big word punches (1.12 + 2-frame shake) when the object appears, exits by scaling up into the cut; on the loop frames it re-enters with the same punch and settles on the frame-0 look (same grain seed), so the first and last frames match.

## Motion grammar (since EP 03, js/motion.js — re-exported by js/overlay.js; EP 01-02 helpers unchanged)
- OPENING TITLE "RAW TO REAL" (`titleRawReal`): frame 0 = the big word as a RAW blueprint (cream outline, cyan hatching, baseline / cap-height guides, corner ticks), readable on its own. 0.15-0.85 s a linear scan line turns it REAL behind it (accent gradient fill, gloss, ink outline, 7-copy extrusion down-right, sparks / graphite specks, guides fade). The small line drops word by word on the narration (spring overshoot + 1-frame RGB split); the raw-material word turns accent and gets a hand-drawn underline with a tiny pencil following it. On the object reveal: squash-and-stretch punch (1.14 x 0.92), extrusion pulse, 2-frame shake, light shockwave ring. Idle: per-letter breathing wave (40 ms offset), gloss band every 0.8 s, extrusion parallax. Exit: top line slides up, big word scales to 1.2 with blur. Loop frames rebuild the blueprint letter by letter and settle exactly on frame 0. Cover frame ≈ 1.0 s.
- ENTRANCES BY WORD TYPE (`kcap` words[].k): noun = scale pop with 4 % anticipation; verb = whip slide from the side with skew that snaps straight; q = drop with bounce, the "?" wobbles; twist = glitch hit (RGB split + 3 frames of slice jitter) then clean.
- NUMBERS (`odometer`): every digit rolls on its own with a staggered stop and blur, glow pulse on landing; the unit (or a `sub` line) always appears with the number. Shared-element morph: the number shrinks into its tag (1,100 °C -> BAKED).
- STRIKE-THROUGH (`strike`): wrong word, graphite scribble across it (0.25 s, dust), shake, letters fall with gravity, the right word whips in below in accent and rises into place (LEAD -> GRAPHITE, ONE PIECE? -> TWO HALVES.).
- CALLOUTS (`callout`): a line draws out of a 3D anchor (re-projected every sub-sample, lags for follow-through), the dark label expands and types its text with a cursor.
- STEPS: an ink swipe (`inkSwipe`, 5 frames, accent bars) carries the sticker in only on step changes; `stepSticker` slaps down with a tape strip, shakes, holds 1.0 s, then shrinks and docks into the progress `dock` (5 dots at the top of the safe area, current one filled and pulsing, `STEP n/5 · WORD` types underneath). The dock stays until the end card.
- EXITS: 0.1 s pop-out + small slide in the direction of motion. DEPTH: soft shadow plate behind every block, moving against the camera (`setParallax`). PARTICLES only on hits (graphite specks, wood chips).
- MOTION BLUR: the overlay is drawn with 6 temporal sub-samples (180° shutter) and averaged (`blurred`); held text stays crisp.
- EASING: springs with their own stiffness per property (position / scale / rotation), staggered parts, follow-through; linear only for scan lines.
- SOUND: soft tick/whoosh only on the title, the stickers (swipe) and the strike-throughs.
- Test bench: episodes/ep03_pencil/typo_test/ (render any page with tools/page.py).

## Retention rules (since EP 04, from the Studio data of EP 01-03; tightened in EP 05)
About half of the viewers swipe in the first seconds (49-53 %), the average viewer watches 23-31 s. EP 01 held above 100 % for 4 s, then lost ~40 points between 4 and 12 s while the narration listed static facts before showing the mechanism; once the mechanism appeared the curve stayed flat; it dropped again in the last 5 s (a stat, then the comment question).
Studio data read for EP 05: EP 01 and EP 02 both hold above 100 % for the first 4 s, then lose 30-45 points between 4 and 12 s, exactly where the narration listed nouns and numbers right after the opening question; both lose about 30 more points in the last 6 s (a last stat, then the comment question). Viewed vs swiped away: 47 % (EP 01), 59 % (EP 02), 49 % (EP 03).
- R1. The first mechanism shot starts at 1.2 s at the latest; the first twist is said before 5.5 s (6 s until EP 04).
- R2. No standalone fact, number or size before the first twist. A number only appears together with the image that explains it.
- R3. Frame 0 is already in motion (mid-fall, mid-press, mid-swing), never a settled pose, and the title is readable on it. The loop frames replay the motion so the last frame lands exactly on frame 0.
- R4. Payoff in the last 4 s, end card at most 2.5 s, last spoken sentence at most 7 words, no extra stat before the comment question.
- R5. Nothing between 4 and 12 s is a list; something visually new every 1.2-2.0 s there.
- R7 (since EP 06). No jargon, numbers or names before the answer; the answer comes in the last third (EP 06: 14.70 s of 23.95 s). R1 was overridden for EP 06 only (structure A has no early twist).
- R6 (since EP 05). One idea per line of narration, and every line shows a cause or an action on screen (something moves or changes), never only a label.
- Length now 28-32 s (EP 05; hard max 36 s). If the voice comes out short, stretch the pauses between lines (script.json `gaps`), never pay for a second take.

## Callback tag (since EP 05)
When a process repeats one from an earlier episode, say it in a few words of narration ("like the toy brick") and show a small pill tag "SAME TRICK AS EP. NN" with a tiny icon of that episode's hero object, and put the old hero object in the 3D scene next to the new part (EP 05: the red toy brick on the tray beside the freshly molded pen barrel). It costs no extra explanation time and rewards returning viewers. At most one callback per episode, never in the hook.

## Hands
No cartoon hands. Use the leather work glove `hand()` in js/parts.js (four 3-phalanx fingers with knuckles, 2-segment thumb, smooth palm, stitched cuff, work-jacket sleeve, leather grain bump, no outline shell), lit by the scene (warm light from hot objects). `pose(grip)` tightens the fist; give it an idle sway. Fallback if a pose cannot be made to read: a mechanical gripper from the factory set.
EP 03: no hands at all (owner's call: "la mano iniziale è brutta"). The hook shows the raw material alone (a floating cedar log section shedding sawdust) and snap-cuts to the finished object in the same spot. Prefer hand-free hooks from now on.

## Fixed channel language (never changes)

- **HUD** (optional since EP 02: `"hud": false` in the episode's script.json hides it): JetBrains Mono, top-left at (70, 250), cream text `#F3E9D2` at 90% on a 40% navy plate.
  - line 1: `EP. 01`
  - line 2: `STEP 3/6 · TILT`
  - line 3: one live readout (EP 01: `TEETH LOCKED 042/104`)
  - progress bar: thin 6 px, `PARTS ▸ ZIPPER` labels (adapt the two words: raw ▸ finished)
- **Step sticker**: cream `#F3E9D2` card, 6 px near-black outline `#101418`, tilted −6°, hard offset shadow (10 px, 35% black).
  Small mono label `STEP 3` + huge Anton title with full stop: `TILT.` Slides in with overshoot, holds ~1.6 s.
- **Captions**: Archivo Black, 1–3 words, uppercase, cream with 10 px dark outline; key word in the episode accent colour.
  Pop-in scale 0.85 → 1.0 in 0.12 s. Centred on x = 470, max 790 px wide, y ≈ 1290. Min 0.6 s on screen.
- **Hook** (rule since EP 02): the question title is readable from frame 0 (it is also the feed thumbnail), set high (y ≈ 400) so the subject stays visible;
  in the first second show the raw material turning into the object (EP 02: a fistful of sand pouring → snap cut → the same hand holding a glowing bottle that cools to clear).
  The loop frames repeat frame 0 with the title.
  Since EP 04 the hook follows the Retention rules R1-R5 (R6 since EP 05): frame 0 already in motion with the title readable, the first mechanism shot by 1.2 s, the first twist spoken before 6 s (5.5 s since EP 05), no fact or number before the twist, no lists between 4 and 12 s, end card at most 2.5 s.
- **End card**: "NEXT EPISODE?" title, two pedestals with real 3D objects, green rim light (left) vs red rim light (right),
  "COMMENT BELOW", then "FOLLOW FOR EP. N+1" (EP 04+: "FOLLOW: NEW ONE EVERY DAY"), at most 2.5 s. Last frame = first frame (clean hook plate) for a seamless loop.
- **Lens**: light vignette, fine grain, slight chromatic fringe at the edges. Bloom only on hot / emissive accents.
- **Light**: one warm key, one cold fill, one strong accent.
- **No** characters (stickman only on request, for scale), no emojis, no brands/logos, no vocal music.

## Per-episode palette log

| EP | Background | Warm key | Cold fill | Accent | Hero material |
|----|------------|----------|-----------|--------|---------------|
| 01 | Navy `#0E1A2B` | Brass lamp `#FFC777` | Cyan `#5EC8E5` | Safety orange `#FF5A1F` | Brass teeth `#D9A441`, nickel slider `#C9CED6`, denim tape `#2E4A6B` |
| 04 | Graphite-blue `#10151D` | `#FFB26B` | `#6FA8FF` | Signal red `#FF4B3E` | Glossy ABS (red `#E8261C`, yellow, blue `#2F6BFF`), x-ray = opaque horizontal section with bright cut faces + translucent ghost of the removed half + cyan edges, stress glow where it bends; brushed steel mould (CSG cavity); melt = `hotMat` |
| 05 | Night navy `#0F1420` | `#FFC27A` | `#7FB0FF` | Ink blue `#2F7BFF` | Textured carbide-grey ball `#8E9AA8`, brass socket `#C9A24B` with pale cut faces, glossy blue oil paste with a stringy stretch, cream paper `#F2E8D5` with a wet line that dulls as it dries; x-ray = section in the plane of motion through tip, barrel and refill + translucent brass ghost + cyan outline; ENLARGED tag while the tip is enlarged |
| 06 | Night navy `#0F1420` | `#FFC27A` | `#7FB0FF` | Signal orange `#FF7A3D` | Galvanized steel wire `#B9C0C8` (radius 0.5 mm, real scale), black rollers with spoke caps, cyan reference line, translucent paper sheet for the grip, exposure x1.22 plus a gamma 1.15-1.35 grade on the dark shots (luma 63-102) |
| 07 | Night navy `#0F1420` | `#FFC27A` | `#7FB0FF` | Amber `#FFB52E` | Natural rubber `#B8681C` (matte, speckle, light stripe = spin cue), brushed aluminium rod, bright steel blade, orange oven glow; exposure x0.8 (rubber blows out to cream above that) |
| 03 | Graphite `#14181F` | Cedar amber `#E39A52` | `#7FB3D9` | Pencil yellow `#FFD23A` | Cedar with growth rings, graphite (matte black, metallic sheen), clay grey, cream glue, yellow lacquer, brushed ferrule, pink eraser; kiln = furnaceMouth with a redder `hotMat` |
| 02 | Slate `#0F1A21` | Furnace ember `#FF8A2B` | Cyan `#6FD0E6` | Molten gold `#FFB62E` | Soda-lime glass `#9ADBC0`; hot ramp `#FFE9A8` (1,550 °C) → `#FF8A2B` (1,100 °C) → `#B8330F` (~580 °C) → clear |

## Reusable parts library (js/parts.js)

workbench, cutting mat (mm grid), tray, conveyor + rollers, pedestal, desk lamp, pegboard wall, shelf + bins, generic coin, dimension line, gauge.
EP 02 added: brick/refractory material, factory floor, hopper, furnace mouth, forehearth channel (+ feeder, plunger), shear blades, CSG moulds (blank / blow), invert arm, lehr belt + tunnel, stylised hand, gummy bear, pencil.
js/glass.js: glass material (fresnel rim + temperature glow), morphing lathe gob → parison → bottle with capped cutaway, molten-glass shader.
The HUD readout can be a value/total (EP 01) or label + text with an optional flag pill (EP 02). Accent colour is per episode (setAccent).
EP 03 added (js/pencil.js): procedural cedar side/end grain + bark, graphite/clay/paste/glue/lacquer materials, `hotMat` (emissive gradient + fresnel), pencil geometry (+ HB stamp decal), unpainted stick, instanced pencil field, grooved slat, slat -> hexagon section morph, generic toy brick, stroke font for handwriting. parts.js `hand(R, {curl, len, thumbJoint})`.
EP 05 added (js/pen.js): textured ball, brass socket lathe with an open/crimped lip (`setOpen`) and x-ray clip, ink film band, transparent refill with ink level, spring, click pen parts (front barrel with grip ring, rear with clip, button) and `makePen().setClick`, crayon and paper clip for end cards. motion.js callout `pre` (small qualifier like USUALLY); overlay.js endCard2 `leftColor` / `rightColor`.
Episode-specific: js/zipper.js (tooth via CSG, chain layout from a gap function, slider with cutaway caps, tape sweep).

## Long form (since LONG 01, "How Pencils Are Made")
Format profile 16:9: 1920x1080, 30 fps, 4:15-4:45 (hard max 5:00). `script.json` "format": "16x9" switches the renderer, page and tools (js/core.js `FMT`, film.html, tools/*.py viewport). Text safe box x 90-1830, y 90-960; nothing readable in the bottom 120 px (player controls). Type at 70 % of the vertical sizes: the motion helpers are drawn on a virtual canvas (W/0.7 x H/0.7) under `g.scale(0.7)`, with `SAFE` set in virtual units. Compact title card (2.5 s, top-left) instead of the big opening title; chapter lower-thirds (x 90-900, y 820-950, 3.4 s, animated, then gone). Motion blur 3 sub-samples. Render one file per shot (resumable), concat per chapter, then the film.
Hybrid shot mix (target 35/35/15/15; LONG 01 actual over the 4:25 body, end screen excluded): 3D 40.4 %, 2D 32.4 %, kinetic type 15.6 %, archival 11.6 %. 66 shots, 14.7 shots/min, mean 4.1 s, longest body shot 7.5 s (L2 cap 8 s: a long diagram is cut in two, the second half a punch-in on the same drawing, `punch()` in episode.js, with text kept in the safe area). 2D/archival/type plates are drawn in canvas (episodes/long01_pencil/d2.js) and get the same grade as 3D (vignette + grain), so the layers match; 2D frames cost ~0.1 s vs 1.5-2 s for 3D.
Archival rules: only public domain, CC0 or CC BY (never BY-SA); no faces, no people, no logos, no coins; license read from the Commons wikitext (tools/commons.py) and logged in credits.md + the description; credit line bottom-left on screen.
Look: the luma gate 60-140 per second rules out the #14181F graphite background for full-frame 2D; long form uses a slate gradient (#536072 centre, #262c37 edge) and paper darkened 36 %; 3D stations get slate floors/backdrops. Bloom threshold 0.82 / strength 0.25 so yellow lacquer does not turn into neon.
Voice: ~665 words for 4:25 of narration. Brian reads ~190 wpm inside sentences even at speed 0.95: slow him with a pitch-preserving rubberband stretch (`tempo` in script.json, 0.9 = ~10 %) and pauses (`min_gap` 0.55, chapter breaks +0.85) instead of paying for a new take. Music bed: synthesised in code (tools/ambient.py), 21 dB under the voice, ducked 5 dB more while he speaks. Captions: tools/srt.py from the word timestamps.
Pipeline: `tools/render.py <dir> plate a b` (one MP4 per shot, resumable) + `over` (overlay PNGs) -> `tools/compose_long.py` (per-chapter files chap_NN.mp4 with the overlay, cached, then joined with -c copy + the mix) -> `tools/qa_long.py` (all quality gates with numbers -> qa_report.md). Per-shot luma fixes go in the episode's `grade.json` (gain per shot index, baked into the plate before the overlay), not in the scene. Archival paper scans are multiplied to ~90 % white (no clipping). Delivery: master at CRF 15, then a 2-pass H.264 file under 95 MB (GitHub's 100 MB limit) for the direct link.
End screen: last 20 s, quiet factory loop, text only in y 120-330, two video slots (150-870 / 1050-1770 x 380-785) and the subscribe circle (960, 880) kept clean and slightly darkened.

## Voice chain (since LONG 02; replaces the LONG 01 stretch)
A viewer called the LONG 01 narration "gritty and sharp" (10 % time-stretch + speaker boost + too much 5-9 kHz). From LONG 02 on:
- No time-stretch. Generate at the target pace (ElevenLabs speed ~0.9); pauses with punctuation, line gaps and `<break time="0.4s"/>` (stripped for captions and alignment by tools/voice_align.py).
- Settings: stability 0.55-0.65 (0.6), similarity 0.75, style 0, speaker boost OFF. Voice picked blind from a 4-sample test (old chain / new chain / two other premade voices); LONG 02 = Brian, new settings.
- Chain (tools/voice_chain.py `NEW`, `"voice_chain": "new"` in script.json): highpass 70 Hz, de-esser (i 0.4), -3 dB around 7 kHz (1 octave), light compression (2:1 at -20 dB).
- Mix (tools/mix.py `"limiter": "soft"` in sound.json): gentle bus compression + soft limiter (no more +8 dB into a hard limiter), loudnorm, then an exact trim to -14.0 LUFS with true peak <= -1.5 dBFS.
- Gate: sibilance ratio = energy 5-9 kHz / energy 0.3-3 kHz on speech frames (tools/sibilance.py), new voice vs LONG 01 voice, both numbers in qa_report.md. LONG 01 voice 0.046; LONG 02 0.032 (same hook text: old chain 0.070, new 0.034).

## Mechanism videos (since LONG 02)
When the story is a moving mechanism seen from the inside, the mix shifts to 3D: ~55 % 3D hero shots, ~25 % 2D diagrams, ~5 % archival, ~15 % kinetic type; 45-55 shots, mean 4-5 s, nothing over 8 s (except a slowed macro). At most 5 NEW 3D set-ups per video; everything else re-staged from the Short of the same object (LONG 02 reused js/zipper.js from EP. 01 and added: x-ray slider glass + glowing Y path, coil chain, molded-plastic teeth, lock pin, worn slider). The hook's frame 0 and the payoff's last frame are the same "run" (the slider stays put, the chain slides under it by whole teeth), so the end screen loop is seamless too (4 teeth = 4 s, rendered once and repeated by tools/render.py `endLoop`).
Thumbnails: the owner makes them; deliver two clean plate PNGs (no overlay) with exact timecodes (`tools/stills.py out p12.5`).

## Long-form retention rules L1-L8 (since LONG 01; L8 since LONG 02)
- L1. Motion from frame 0 and the twist spoken before 8 s; the first 30 s contain no list (a promise is split into beats, one image each).
- L2. A visual change at least every 4-6 s, a new shot at least every 8 s; no static slide: every diagram draws itself, moves or counts.
- L3. Each chapter opens with a question or a surprising visual; one idea per sentence.
- L4. A re-hook about every 60-70 s (a question or a teaser for what is coming).
- L5. Numbers appear with their unit and with the image that explains them.
- L6. No text static for more than 2 s; callouts anchored to the object; captions never cover the subject.
- L7. Under 4 s of pure silence in the narration, no filler, "subscribe" said once, at the end.
- L8. The end is short: the last spoken sentence at most 7 words, no long outro (the pencil Short lost ~27 points of viewers in its last 4 s). Studio note: viewers leave 4-12 s after the hook when the narration gives numbers or lists nouns before showing something; one idea revealed step by step holds better than stacked numbers.

## Performance log and experiment plan (since 20 Nov 2026)
Views read with vidIQ on 20 Nov 2026 (flat vs 18 Nov: every Short is still between 1.4k and 1.9k, none above 3,000).

| Video | Views | Likes | Comments |
|-------|-------|-------|----------|
| EP 05 ballpoint pen (29 s) | 1,914 | 19 | 0 |
| EP 04 toy brick (33 s) | 1,380 | 23 | 0 |
| EP 03 pencil (39 s) | 1,686 | 32 | 1 |
| EP 02 glass bottle (45 s) | 1,580 | 38 | 0 |
| EP 01 zipper (50 s) | 1,515 | 27 | 2 |
| LONG 01 pencil (4:45) | 168 | 5 | 2 |
| LONG 02 zipper (4:21) | 11 | 0 | 0 |

What we learned: the five Shorts sit in a narrow band (1.4k-1.9k) whatever the length (29-50 s) or the object, so the format is stable but not breaking out; the shortest Short (EP 05, 29 s) is the best so far, which supports shorter and simpler. Likes are 1-2 % of views, comments almost none (the "comment below" end card is not working). Long form is not pulling anything (168 and 11): no long on the bottle until a Short passes 3,000 views.
Rule: a Short above 3,000 views -> repeat its format with another object. Long on the bottle only after that.

Experiment calendar (one variable at a time, one video a day):
- E1 EP 06 paper clip. Structure A: step-by-step transformation (wire -> straighten -> bend -> bend -> clip), answer only in the last third, NO jargon before the answer, ~22 s. Variable: structure + length.
- E2 same structure A, another object.
- E3-E4 Shorts with no voice: on-screen text and music only.
- E5-E6 loops of 12-15 s with no end card.
- Reading each result: viewed vs swiped away (was 47-59 %) and average view duration, 48 h after upload.

EP 06 (E1) uploaded: reading rule. 48 h after upload compare with EP 05 (29 s, 1,914 views, swiped away 49 %): viewed vs swiped away, average view duration, views. Above 3,000 views -> repeat structure A with another object (crayon or rubber band, chosen by the end card). Between 1.4k and 2.5k -> length/structure is not the lever, go to E3 (no voice). Below 1.4k -> structure A hurts, drop it. EP 06 specs: 23.95 s, 16 shots, 9 text events, voice 197 characters, last frame = frame 0 (loop), end card 2.5 s, loudness -14.0 LUFS, true peak -3.1 dBFS, sibilance ratio 0.0176.

EP 07 (E2) uploaded: reading rule. Same as E1 (EP 06): 48 h after upload, viewed vs swiped away, average view duration, views. EP 06 at ~15 h: 44.8 % kept watching, 55.2 % swiped, ~1k views, retention not yet available. Compare EP 07 with EP 06 first (same structure, different object): if both sit in the same band, the structure is not the lever and E3 (no voice) is next; if EP 07 is clearly above EP 06, the object matters more than the structure. EP 07 specs: 23.93 s, 16 shots, 11 text events, answer at 16.07 s (67 %), last frame = frame 0, end card 2.5 s, -14.0 LUFS, true peak -2.8 dBFS, sibilance ratio 0.028.

EP 08 (E3) padlock: NO voice (on-screen text + SFX + ambient bed 2504 at -7 dB under effects; no real music track). First frame = the finished object (closed padlock), title text animates over it. Mechanical object for the male 25-44 audience. Reading rule: 48 h after upload, viewed vs swiped away, average view duration, views; compare EP 08 with EP 06/07 (both ~1.1-1.9k band, 55 % swiped). If swiped away drops clearly below 50 % or views leave the band, the no-voice / object-first opening is the lever; if not, the lever is elsewhere (title/thumbnail, topic, audience). EP 08 specs: 22.9 s, 15 shots, answer at 15.4 s (67 %), last frame ~ frame 0, end card 2.5 s, -14.0 LUFS, true peak -1.5 dBFS, luma 59-103, longest unchanged text 0.70 s. Palette: steel blue-grey, brass pins, orange key, red shear line, exposure 0.78.
Findings 22-23 Nov: all 7 Shorts sit in 1.1-1.9k views whatever object/structure/length (~0.2 % views->subs, 19 subs). Audience: India/Philippines/US, English, 69 % mobile, 72 % male, 25-44 core, peak 11-14 Italy time -> fixed publishing slot 12:00 Italy every day.

Outlier research 23 Nov (vidIQ outliers, Shorts, channels <20-30k subs, last 3 months; winners only, so selection bias):
- Pattern 1, pure mechanism loops 8-14 s, silent, seamless loop, 3D cutaway (often split screen: overview + close cross-section). KnowFrame wooden lock 17.7M, sewing machine 13.8M (16.9k subs total -> views do not become subs). Channels with 600-2k subs get 600-900k on gearbox / engine valve / 2-stroke / transmission cutaways.
- Pattern 2, everyday-object mystery 35-75 s with voice + captions + story: pop-up turkey timer 1.5M (972 subs, 53 s, hook "no clock inside"), "How a Box Becomes an Elevator" 2.2M, bedsheet -> parachute 1.4M (1k subs), pen dies when dropped 463k (18 s), zipper hidden Y 328k (59 s). Engagement 1-3 % vs 0.3 % on loops.
- Our 22-24 s Shorts sit between the two. "How X is made" is nearly absent among outliers; "how X works / hidden mechanism / why does X" dominates.
- Keyword: "how locks work" ~32k searches/month (+38 %), "how a key works" ~8k.
- Next batch: A = 10 s silent loops (reuse padlock cutaway), B = 40-55 s voiced mystery explainer. Compare 48 h reads.


## Loop experiment log (updated Fri 4 Dec, evening)
| EP | object | views | note |
|---|---|---|---|
| 09 | padlock loop | 14.7K (53 likes), Tue 24 Nov | engagement 66.3% stayed / 33.7% swiped, avg view 0:13 on 10 s (121.6%, loops are rewatched). Cover: whole padlock + key + glowing pins fill the frame. Only loop above 5K |
| 10 | click pen | 1.2K (10 likes), Wed 25 Nov | flat. Frame 0 = small pen in empty dark space |
| 11 | combination lock | 0.9K (3 likes), Wed 25 Nov | same family as padlock, so topic alone is not the driver. Frame 0 = small lock low in frame |
| 12 | door latch | 1.5K (6 likes), Fri 27 Nov | full-bleed door frame 0 and still in the old band: frame 0 alone is not the lever |
| 13 | hair clipper | 1.43K at 33 h (9 likes), Tue 1 Dec 12:00 (read Wed 2 Dec, 20:26) | 1,236 at 5 h, 1,290 at 9 h, 1,364 at 17 h, 1,396 at 26 h, 1,429 at 33 h (vph 3.5-5): dead flat in the old band. Padlock had 3,250 at 3.5 h, so it is clearly below. Reciprocating eccentric-cam, small-channel outlier topic (138K / 178K for EngineeredWithin), did not transfer |
| 14 | planetary gear set | NOT ON THE CHANNEL YET (Wed 2 Dec 20:26, Thu 3 Dec and Fri 4 Dec evening) | vidIQ lists 13 Shorts, the newest is the hair clipper (1 Dec); channel video count still 15. EP.14 was delivered but has not been published, so the pivot test (engine/drivetrain type) has not started |

Channel (vidIQ, 2 Dec 20:26): 26 subs (27 on 1 Dec, 23 on 25 Nov), 32.1K total views (+1.4K in the last day), 15 videos (13 Shorts + 2 long). Views of the last 8 days (~11K) are almost all the padlock.

### Decision rule status (1 Dec)
Last loops counted: 5 of the 10 needed (ep09-ep13). Above 5K: 1 (padlock). Above 3K: 1. Rule not triggered formally (it needs 10 loops and the padlock is above 3K), but the trajectory is bad: 4 loops in a row at 0.9-1.5K, all everyday-object / lock-family cutaways with the same look. If loops 6-10 stay under 3K, the rule fires: change mechanism type or format.
Early pivot decided 1 Dec (the owner is told): test a different **mechanism type** now instead of waiting 5 more days, inside the same loop format. Reason (vidIQ outliers, Shorts, <50K subs, last month, 8-11 s silent 3D cutaway loops): the big breakouts are **engines / gear trains / drivetrain**, not small everyday objects: 2-stroke engine 708K (649 subs), engine valve mechanism 817K (1.6K subs), gear rack 793K (3.8K subs), locomotive gearbox 661K, jet engine gearbox 497K, automatic gearbox 457K (13.9K subs), motorcycle kick start 134K (430 subs), engine oil 79K (1.1K subs), bar-clamp ratchet 136K. Everyday objects top out at 17-38K (SeeThroughWorks, 2.2K subs) or 372K (KnowFrame door latch, a bigger channel). Caveat: winners only, many are AI-labelled, engagement 0.1-0.3%, and we have no evidence yet that the audience for engines converts to subs.
Test: ep14 planetary gear set (automatic transmission). If it is above 3K at 24 h, continue with drivetrain/engine objects (2-stroke, valve train, rack and pinion); if it is in the 1-1.5K band, the lever is not the object type and we go to a format change (split screen overview + close cross-section, or a title/cover test).

### Decision rule status (2 Dec, evening)
Loops counted: still 5 (ep09-ep13), because ep14 is not published. Above 5K: 1 (padlock 14.7K). Above 3K: 1. Last 4 loops: 0.9-1.5K (hair clipper 1.43K at 33 h, flat). Rule not formally triggered (needs 10 loops, padlock is above 3K). The pivot test (ep14 planetary gear set) cannot be read until the owner publishes it: owner told.
Research 2 Dec (vidIQ outliers, Shorts, <50K subs, last month, 2 calls): the breakouts are still engines / gear trains / drivetrain, 7-17 s silent 3D loops: steam engine 280K (E0yjFKT6YU4, KnOw WiTH AniMatioN, 2.8K subs, 15 s, 611x) + steam locomotive 88K (yzOsnLwLRQY, 1.9K subs, 17 s), helicopter swashplate 310K (qm9aMgPDTOA, Mechanic Animation, 3.4K subs, 11 s), engine valve 817K, gear rack 793K, bar-clamp ratchet 136K, car hand brake 41K, hand water pump 34K (8 s, 70x), differential 44K. Mixed-in non-mechanism "satisfying" Short at 760K (ThinkFast, 33 s) is a different format, ignored. Caveats as before: winners only, many AI-labelled, engagement 0.1-0.3%.
Next test order: ep15 steam locomotive engine (crank + connecting rod + slide valve, wheel turning; it follows ep14 gear train and ep13 clipper, so no same-mechanism back-to-back), then freewheel ratchet, swashplate.

Hypothesis: frame 0 must be a big, recognisable, full-bleed object. Outliers: KnowFrame door latch 370K (11 s), padlock mechanism 119K, EngineeredWithin hair clipper 138K (1K-sub channel).
Plan: Fri 27 Nov 2 loops/day (12:00 door latch with full-bleed door, 18:00 hair clipper). Decision rule after 10 loops: >=3 above 5K views -> continue, none above 3K -> change mechanism type.
Music: tools/loopmusic.py (96 BPM, seamless 10 s, optional transpose arg).

### Evening read, Thu 3 Dec (vidIQ)
- No new Short since the hair clipper (1 Dec 12:00): vidIQ still lists 13 Shorts, channel video count 15. ep14 (planetary gear set) and ep15 (steam locomotive) are built, QA PASS, but not published: the engine/drivetrain pivot test still has no data point.
- Hair clipper (ep13) at ~56 h: 1,467 views, 9 likes; vph 230 -> 9 -> 1.2 (1,236 at 5 h, 1,364 at 17 h, 1,440 at 41 h). Dead flat in the old 1-2K band. Padlock had 3,250 at 3.5 h.
- Channel: 26 subs (27 on 1 Dec), 32,230 total views (+106 in the last day), 15 videos.
### Decision rule status (3 Dec, evening)
Loops counted: still 5 (ep09-ep13). Above 5K: 1 (padlock). Above 3K: 1. Last 4 loops 0.9-1.5K. Not triggered formally (needs 10 loops); the early pivot test cannot start until ep14/ep15 are published. Waiting is now the bottleneck, not ideas: 2 finished loops are in the drawer.
Research 3 Dec (vidIQ outliers, Shorts, <50K subs, last month, 2 calls): same engine/drivetrain wave, new clusters. (1) ENGINE VALVE TRAIN is the biggest: Inside Machines-TK 1.3M (DcrW34C_Saw) + 594K, Narendra Meena 818K + 140K, cam-and-follower 38K, all 8-11 s silent 3D. (2) CLUTCH cluster: 342K, 40K, 40K (1-6K-sub channels). (3) TWO-STROKE ENGINE is trending right now (154K in 1 day on Inside Machines-TK, 328K in 6 days for a 621-sub channel). Caveats unchanged: winners only, many AI-labelled, engagement 0.1-0.3%, no proof it converts to subscribers (padlock: 14.7K views -> a few subs).
Order from tonight: ep16 valve train (cam-follower, different type from ep15 crank-slider), then clutch, then two-stroke (crank-slider again, so not right after ep15).

### Evening read, Fri 4 Dec (vidIQ)
- Still no new Short since the hair clipper (1 Dec 12:00): vidIQ lists 13 Shorts, channel video count 15. ep14 planetary gear set, ep15 steam locomotive and ep16 valve train are all built (QA PASS) and unpublished: 3 loops in the drawer, the pivot test still has no data point.
- Hair clipper (ep13) at ~3 days: 1,485 views, 9 likes (1,467 yesterday, +18, vph 18): dead flat in the old band. Padlock 14,748 (53 likes), door latch 1,539, click pen 1,195, combination lock 948.
- Channel (vidIQ, from 27 Nov): 26 subs (25 on 27 Nov, 27 on 1 Dec), 32,230 total views (+106 since yesterday), 15 videos.
### Decision rule status (4 Dec, evening)
Loops counted: still 5 (ep09-ep13). Above 5K: 1 (padlock). Above 3K: 1. Last 4 loops: 0.9-1.5K. Rule not triggered (needs 10 loops, padlock is above 3K) and cannot progress until ep14-ep16 go live: the bottleneck is publication, not ideas.
Research 4 Dec (vidIQ outliers, Shorts, <50K subs, 2 calls = 10 credits): the wave moves on. (1) CAR CLUTCH is confirmed as the next-strongest cluster: Inside Machines-TK 858.8K (8OWxcpojzmg, 11 s), Henu XH hydraulic clutch 359.5K (blIOgSXN-UA, 432 subs, 6 s, 85x). (2) NEW: car power window motor 140K in 1 day (The Machine Works, 12.1K vph, 11 s). (3) Hand-brake cluster alive (26K and 30.5K in 2-3 days, 400-1.8K-sub channels, 11 s). (4) Two-stroke engine still trending (171.5K, 25K) and a plain 4-stroke 26K in 1 day for a 354-sub channel. (5) Fuel injector 29K. Ignore: Infinite-zoom synthesizer 768K and ship-submarine 914K (different formats / 3 min). Caveats unchanged: winners only, some AI-labelled, engagement 0.1-1%, no proof of subscriber conversion.
Order from tonight: READY ep17 car clutch (friction/spring, different from ep16 cam-follower); then two-stroke (crank-slider, not adjacent to ep15 any more), power window (worm + scissor), hand brake, swashplate.
