#!/usr/bin/env bash
# One-shot production of a 10 s silent loop episode that already has episodes/<ep>/{episode.js,script.json,sound.json}.
# usage: bash tools/produce.sh ep13_hair_clipper [music_transpose_semitones]
# Output: out/<ep>_final.mp4 (+ out/<ep>_sheet.jpg contact sheet) and a QA report. Exit 1 if any QA check fails.
set -euo pipefail
EP="$1"; SHIFT="${2:-0}"
cd "$(dirname "$0")/.."
[ -d "episodes/$EP" ] || { echo "no episodes/$EP"; exit 2; }
# fresh-session dependency check (soundfile is NOT in the image: this failed in the first cloud run)
python3 -c "import soundfile, numpy, scipy, PIL" 2>/dev/null || pip install -q --break-system-packages soundfile numpy scipy pillow
for b in ffmpeg node /usr/bin/google-chrome; do command -v $b >/dev/null || { echo "MISSING $b"; exit 3; }; done
echo "$EP" > episodes/CURRENT
[ -d node_modules/three ] || npm i --legacy-peer-deps --no-audit --no-fund >/dev/null 2>&1
mkdir -p audio/sfx out
# Mixkit previews used by sound.json (downloaded, never committed: audio/ is git-ignored)
for id in $(python3 - "$EP" <<'PY'
import json,sys
d=json.load(open(f'episodes/{sys.argv[1]}/sound.json')); ids={v[0] if not isinstance(v[0],list) else v[0][0] for v in d['map'].values()}
print(' '.join(str(i) for i in sorted(ids)))
PY
); do [ -s audio/sfx/$id.mp3 ] || curl -s --max-time 30 -o audio/sfx/$id.mp3 "https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3"; done
[ -s audio/voice_silent10.wav ] || ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=mono -t 10.2 audio/voice_silent10.wav
RD="render_$EP"; rm -rf "$RD"
python3 tools/render.py "$RD" plate 0 2 > /tmp/r1.log 2>&1 &
python3 tools/render.py "$RD" plate 2 4 > /tmp/r2.log 2>&1 &
wait
python3 tools/render.py "$RD" over > /tmp/r3.log 2>&1
python3 tools/loopmusic.py audio/bed_pen.wav "$SHIFT" > /dev/null
python3 tools/dump_ticks.py audio/events.json > /dev/null
python3 tools/mix.py audio/events.json "episodes/$EP/sound.json" audio/mix_$EP.wav audio/voice_silent10.wav > /dev/null
ffmpeg -v error -y -i audio/mix_$EP.wav -af "alimiter=limit=0.79:attack=3:release=50:level=disabled" audio/mix_${EP}_lim.wav
bash tools/composite.sh "$RD" audio/mix_${EP}_lim.wav out/${EP}_master.mp4
ffmpeg -v error -y -i out/${EP}_master.mp4 -c:v libx264 -b:v 12000k -preset slow -pass 1 -passlogfile /tmp/pl_$EP -an -f null /dev/null
ffmpeg -v error -y -i out/${EP}_master.mp4 -c:v libx264 -b:v 12000k -preset slow -pass 2 -passlogfile /tmp/pl_$EP -c:a copy -movflags +faststart out/${EP}_final.mp4
cp out/${EP}_final.mp4 episodes/$EP/$EP.mp4
python3 tools/qa_final.py out/${EP}_final.mp4 out/${EP}_sheet.jpg
