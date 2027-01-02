# 지도 브금(assets/sunrise-serenade.mp3)의 박자 자리(초)를 찾아 beats.json에 저장. 노래를 바꾸면 한 번 다시 돌리면 돼.
# 필요: ffmpeg, pip install librosa
import json, os, subprocess, tempfile
import librosa
here = os.path.dirname(os.path.abspath(__file__))
mp3 = os.path.join(here, '..', '..', 'assets', 'sunrise-serenade.mp3')
wav = os.path.join(tempfile.mkdtemp(), 'a.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '22050', wav], check=True)
y, sr = librosa.load(wav, sr=22050)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
json.dump([round(float(b), 3) for b in beats], open(os.path.join(here, 'beats.json'), 'w'))
print('beats', len(beats), 'tempo', tempo)
