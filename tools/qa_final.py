"""QA for a finished 10 s loop: python tools/qa_final.py video.mp4 sheet.jpg  -> prints PASS/FAIL lines, writes a contact sheet, exit 1 on FAIL."""
import subprocess, sys, re, numpy as np
from PIL import Image
v, sheet = sys.argv[1], sys.argv[2]; fails = []
def chk(name, ok, val):
    print(('PASS ' if ok else 'FAIL ') + name + ': ' + str(val)); (not ok) and fails.append(name)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout)
chk('duration 9.5-10.5 s', 9.5 <= dur <= 10.5, round(dur, 2))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
d = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(float)
luma = [int(d[i * 30:(i + 1) * 30].mean()) for i in range(10)]
chk('luma per second >= 60', min(luma) >= 60, luma)
st = np.abs(np.diff(d, axis=0)).mean((1, 2)); wrap = np.abs(d[-1] - d[0]).mean()
chk('loop wrap diff < 1.2x typical step', wrap < 1.2 * st.mean() + 0.3, f'wrap {wrap:.2f} vs mean step {st.mean():.2f}')
chk('no jump > 14', st.max() <= 14, f'max {st.max():.1f} at {(st.argmax()+1)/30:.2f}s')
chk('clipped pixels < 0.5%', (d >= 250).mean() < 0.005, round((d >= 250).mean(), 4))
chk('first change by frame 3', np.abs(d[3] - d[0]).mean() > 0.15, round(np.abs(d[3] - d[0]).mean(), 2))
m = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', v, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', m)[-1])
chk('loudness -15..-13 LUFS', -15 <= I <= -13, I); chk('true peak <= -1.5 dBFS (final mp4)', TP <= -1.5, TP)
fr = []
for t in (0.0, 1.2, 2.5, 5, 7.5, 9.9):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', v, '-frames:v', '1', '-vf', 'scale=270:-1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    import io; fr.append(Image.open(io.BytesIO(b)).convert('RGB'))
w, h = fr[0].size; S = Image.new('RGB', (w * 6, h))
for i, im in enumerate(fr): S.paste(im, (i * w, 0))
S.save(sheet, quality=85); print('sheet:', sheet)
print('RESULT', 'FAIL ' + ', '.join(fails) if fails else 'ALL PASS'); sys.exit(1 if fails else 0)
