"""Render frozen responses in a separate pass. No model calls."""
import subprocess,time,json,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path(__file__).resolve().parents[1]
comparison=root/'comparison'
def capture(f):
    r=json.loads(f.read_text())
    folder=f.parent
    if not r.get('bytes'):
        print('Missing',folder.name,flush=True)
        return
    if (comparison/'video'/(folder.name+'.mp4')).exists() and (folder/'checks.json').exists() and json.loads((folder/'checks.json').read_text()).get('ok'):
        return
    print('Render',folder.name,flush=True)
    with (root/'work/bench'/(folder.name+'.render.log')).open('wb') as l:
        try:
            proc=subprocess.run(['node','comparison/capture.mjs',folder.name],cwd=root,stdout=l,stderr=l,timeout=600)
            print(folder.name,'render exit',proc.returncode,flush=True)
        except subprocess.TimeoutExpired: print(folder.name,'render timeout',flush=True)
if __name__=='__main__':
    (root/'work/bench').mkdir(parents=True,exist_ok=True)
    seen=set()
    with ThreadPoolExecutor(max_workers=3) as pool:
        while True:
            for f in sorted((comparison/'runs').glob('*/result.json')):
                if f in seen:continue
                seen.add(f)
                pool.submit(capture,f)
            if '--follow' not in sys.argv or len(seen)==15 or (comparison/'after.json').exists():break
            time.sleep(3)
