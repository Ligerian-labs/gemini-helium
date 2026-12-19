from pathlib import Path
import json,time
base=Path(__file__).resolve().parents[1]
for f in sorted((base/'work/bench').glob('*.jsonl')):
    folder=Path(f.with_suffix('.cwd').read_text())
    events=[]
    follow=f.with_suffix('.return')
    for s in ([f,follow] if follow.exists() else [f]):
        for line in s.read_text().splitlines():
            try:events.append(json.loads(line))
            except ValueError: pass
    if not events: continue
    rec=base/'comparison'/'runs'/f.stem/'result.json'
    steps=[s['step_update'] for s in events if 'step_update' in s]
    tools=[s['tool_name'] for s in steps if s.get('tool_name') and s.get('state')=='DONE']
    last=steps[-1] if steps else {}
    output=sum(s.get('usage',{}).get('output_tokens',0) for s in steps if s.get('state')=='DONE')
    sizes=','.join(str(p.stat().st_size) for p in folder.iterdir() if p.suffix in ['.html','.tsx','.svg'])
    print(f.stem,'complete' if rec.exists() else 'last %ss'%round(time.time()-s.stat().st_mtime),'out',output,'tools',len(tools),last.get('tool_name',last.get('step_type')),sizes)
