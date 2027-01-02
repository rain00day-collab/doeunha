# 지도 브금(assets/sunrise-serenade.mp3)에서 원이 나올 때(초)를 찾아 beats.json에 저장. 노래를 바꾸면 한 번 다시 돌리면 돼.
# - 노래 박자를 찾고, 2박자마다(센 박자 쪽) 한 번씩 원이 나옴
# - 노래 끝부분은 박자가 느려지고 자유로워서 박자 찾기가 멈춤 → 거기부터는 소리가 크게 들어오는 자리마다 원이 나오게 채움
# 필요: ffmpeg, pip install librosa
import json, os, subprocess, tempfile
import numpy as np, librosa
from scipy.signal import find_peaks
here = os.path.dirname(os.path.abspath(__file__))
mp3 = os.path.join(here, '..', '..', 'assets', 'sunrise-serenade.mp3')
wav = os.path.join(tempfile.mkdtemp(), 'a.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '22050', wav], check=True)
y, sr = librosa.load(wav, sr=22050)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
env = librosa.onset.onset_strength(y=y, sr=sr)
fr = np.clip(librosa.time_to_frames(beats, sr=sr), 0, len(env) - 1)
off = 0 if env[fr[0::2]].mean() >= env[fr[1::2]].mean() else 1     # 센 박자 쪽
starts = list(beats[off::2])
# 끝부분: 노래가 느려지며 소리가 크게 부풀어 오르는 곳이 세 번 있음(사용자 영상 기준) → 부풀기 시작하는 자리마다 원
from scipy.ndimage import uniform_filter1d
hop = 1024
rms = uniform_filter1d(librosa.feature.rms(y=y, frame_length=4096, hop_length=hop)[0], 9)
rt = librosa.times_like(rms, sr=sr, hop_length=hop)
tail = np.where(rt > float(beats[-1]) - 1.5)[0]
pk, _ = find_peaks(rms[tail], prominence=.005, distance=20)
swell = []
for i in tail[pk][-3:]:
    w = np.where((rt >= rt[i] - 1.6) & (rt <= rt[i]))[0]
    swell.append(float(rt[w[np.argmin(rms[w])]]) + .2)   # 앞쪽 1.6초 안에서 소리가 가장 작은 자리 = 부풀기 시작 (+0.2초: 조금 빠르다고 함)
if len(swell) == 3:
    starts = [s for s in starts if s < swell[0] - 1.2] + swell
json.dump([round(float(b), 3) for b in starts], open(os.path.join(here, 'beats.json'), 'w'))
print('ring starts', len(starts), 'tempo', tempo, 'last beat', round(float(beats[-1]), 2), 'tail', [round(s, 2) for s in starts[-6:]])
