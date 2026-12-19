"""Generate compact comparison stills from the actual chaptered reel."""
from pathlib import Path
import json,subprocess
here=Path(__file__).parent.resolve()
cfg=json.loads((here/'studies.json').read_text())
start=0
for t,n in zip(cfg['tasks'],[151,114,185,417,164]):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str((start+n)/30),'-i',str(here/'comparison.mp4'),'-vf','scale=2112:594:flags=lanczos','-q:v','2','-frames:v','1',str(here/'frames'/(t['id']+'.jpg'))],check=True)
    start+=t['seconds']*30
