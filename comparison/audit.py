"""Cross-check artifacts, IDs and the SVG time lines before generating the report."""
from xml.etree import ElementTree
from collections import Counter
import json, hashlib, subprocess, re, sys, math
from pathlib import Path
here=Path(__file__).parent.resolve()
read=lambda f:json.loads(f.read_text())
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def png(p):
    return subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',p,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
def svgaudit(d):
    root=ElementTree.parse(d/'dive.svg')
    assert root.getroot().get('viewBox').replace(',',' ').split()==['0','0','1920','1080']
    tags=lambda s:[e for e in root.iter() if e.tag.split('}')[-1] in s]
    tracks=tags(['animate','animateMotion','animateTransform','set'])
    def equal(t):
        values=t.get('values','').split(';')
        return len(values)>1 and values[0].strip()==values[-1].strip()
    f=here/'frames'/d.name
    a,b=png(f/'first.png'),png(f/'end.png')
    assert len(a)==len(b)==1920*1080*3
    alts=[i for i in range(len(a)) if a[i]!=b[i]]
    delta=[abs(a[i]-b[i]) for i in alts]
    info={'tracks':len(tracks),'durations':dict(Counter(t.get('dur') for t in tracks)),
    'infinite':sum(t.get('repeatCount')=='indefinite' for t in tracks),'matching_value_endpoints':sum(equal(t) for t in tracks),
    'group_ids':len([e for e in tags(['g']) if e.get('id')]),'scripts':len(tags(['script'])),
    'external_refs':[v for e in root.iter() for k,v in e.attrib.items() if k.endswith('href') and not v.startswith('#')],
    'different_pixels_at_10s':len(set(i//3 for i in alts)),'total_pixels':len(a)//3,
    'peak_delta_8bit':max(delta,default=0),'rmse_8bit':round(math.sqrt(sum(v*v for v in delta)/len(a)),6)}
    (d/'svg-checks.json').write_text(json.dumps(info,indent=2)+'\n')
    print(d.name,info)
if __name__=='__main__':
    all_runs=[]
    for f in sorted((here/'runs').glob('*/result.json')):
        r=read(f);d=f.parent
        assert r['model']==r['init']['model']==d.name.split('__')[-1]
        assert r['bytes']>0
        if r['status']!='SUCCESS':
            final=read(d/'usage.json')
            assert r['status']=='ERROR' and r['exit_code']==3 and 'print timeout after 20m' in final['error']
            assert d.name=='05_WEBGL__gemini-4-neon-high'
            print('CLI timeout, evaluating file saved before cutoff:', d.name)
        else:assert r['exit_code']==0
        assert digest(d/r['deliverable'])==r['sha256'] and digest(d/'prompt.txt')==r['prompt_sha256']
        if 'input_sha256' in r:assert digest(here.parent/'01_REFERENCE/source.mp4')==r['input_sha256']
        if r.get('resume_time'):assert r['same_session'] and not r['seconds']
        if (d/'dive.svg').exists() and (here/'frames'/d.name/'end.png').exists():svgaudit(d)
        if '--partial' in sys.argv:continue
        c=read(d/'checks.json'); m=read(d/'metrics.json')
        session=read(d/'usage.json')
        assert session['conversation_id']==m['conversation_id'] and session['model']==r['model']
        for field,total in m['step_totals'].items():
            assert total==sum(s['usage'].get(field,0) for s in session['steps'])
        assert c['ok'] and m['frames']==c['seconds']*30 and m['max_mae']>0
        assert c['video']['r_frame_rate']=='30/1'
        assert d.name==c['key'] and m['model']==r['model']
        if not c.get('typecheck'):assert c['info']['svg'] or c['info']['seek']
        assert not c['external']
        assert r['usage']['output_tokens']==m['step_totals']['output_tokens'],(d.name,r['usage'],m['step_totals'])
        if d.name.startswith('01_'):
            assert m['exact_alert'] and m['dark']==[151,299,149]
            assert {60,151,162,259}==set(m['peak_changes'][:4])
        all_runs.append((r,m))
    if '--partial' not in sys.argv:
        assert sum(r['status']=='SUCCESS' for r,m in all_runs)==14
        assert len(set(m['conversation_id'] for r,m in all_runs))==len(all_runs)==15
        assert sorted(Counter(r['prompt_sha256'] for r,m in all_runs).values())==[3]*5
        assert sum(bool(r.get('resume_time')) for r,m in all_runs)==9
        assert len(set(r.get('continuation') for r,m in all_runs if r.get('resume_time')))==1
        print('15 distinct conversations, 5 matched prompt trios, 9 matched continuations, 15 original hashes and renders verified.')
