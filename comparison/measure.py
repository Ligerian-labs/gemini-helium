"""Measure the 10s reference, evaluate decoded motion, collect CLI usage."""
from pathlib import Path
import hashlib, json, statistics, subprocess, re
here=Path(__file__).resolve().parent
base=here.parent
logdir=base/'work'/'bench'
source=base/'01_REFERENCE'/'source.mp4'
def capture(*args):
    return subprocess.check_output(['ffmpeg','-v','error','-nostdin',*map(str,args)])
def analyze_reference(video,f):
    crop='' if video==source else 'crop=1728:1080,'
    raw=capture('-i',video,'-an','-frames:v','300','-vf',crop+'scale=320:200:flags=area,format=rgb24','-f','rawvideo','-')
    alerts=[]
    dark=[]
    for i in range(300):
        row=raw[i*192000:(i+1)*192000]
        samples=b''.join(row[y*960+3*229:y*960+3*317] for y in range(2,20))
        reds=sum(1 for r,g,b in zip(samples[0::3],samples[1::3],samples[2::3]) if r>135 and r>g+65 and r>b+40)
        if reds>180:alerts.append(i)
        if statistics.mean(row[::347])<120:dark.append(i)
    def span(frames):
        return [frames[0], frames[-1],len(frames)] if frames else []
    ssim_path=f/'ssim.txt'
    filt='[0:v]trim=end_frame=300,format=yuv420p,settb=1/30,setpts=N[ref];[1:v]trim=end_frame=300,'+crop+'scale=1280:800:flags=lanczos,format=yuv420p,settb=1/30,setpts=N[test];[test][ref]ssim=stats_file='+str(ssim_path)
    capture('-i',source,'-i',video,'-filter_complex',filt,'-an','-f','null','-')
    scores=[float(re.search(r'All:([.0-9]+)',l)[1]) for l in ssim_path.read_text().splitlines()]
    assert len(scores)==300
    return {'alert':span(alerts),'exact_alert':alerts==list(range(151,162)),'dark':span(dark),'mean_ssim':round(statistics.mean(scores),5),'worst_frame':scores.index(min(scores))}
def analyze_motion(video):
    raw=capture('-i',video,'-an','-vf','scale=128:72:flags=area,format=gray','-f','rawvideo','-')
    a=128*72
    frames=[raw[i:i+a] for i in range(0,len(raw),a)]
    delta=[sum(abs(y-x) for x,y in zip(prev,curr))/a for prev,curr in zip(frames,frames[1:])]
    return {'frames':len(frames),'changes':[(i+1,round(v,3)) for i,v in enumerate(delta) if v>.18][:40],'peak_changes':sorted(range(1,len(frames)),key=lambda i:-delta[i-1])[:6],'max_mae':round(max(delta),4),'mean_mae':round(statistics.mean(delta),4)}
def measure(f):
    folder=f.parent
    key=folder.name
    record=json.loads(f.read_text())
    session = json.loads((folder/'usage.json').read_text())
    assert session['model'] == record['model']
    assert hashlib.sha256((folder/'prompt.txt').read_bytes()).hexdigest()==record['prompt_sha256']
    steps = session['steps']
    assert len({step['index'] for step in steps}) == len(steps)
    usage = {k:sum(s['usage'].get(k,0) for s in steps)
             for k in ['input_tokens','output_tokens','cache_read_tokens','thinking_tokens','total_tokens']}
    out = {'conversation_id':session['conversation_id'], 'model':session['model'],
           'step_totals':usage, 'tool_steps':sum(bool(s['tool_name']) for s in steps),
           'tool_errors':[s['tool_name'] for s in steps if s['state']=='ERROR']}
    if record.get('bytes'):
        content=(folder/record['deliverable']).read_bytes()
        assert hashlib.sha256(content).hexdigest()==record['sha256']
    video=here/'video'/(key+'.mp4')
    if video.exists():
        out.update(analyze_motion(video))
        if key.startswith('01_'):out.update(analyze_reference(video,folder))
    (folder/'metrics.json').write_text(json.dumps(out,indent=2)+'\n')
    print(key,usage['output_tokens'],out.get('frames'),out.get('mean_ssim'),out.get('alert'),out.get('dark'),out.get('peak_changes'))
if __name__=='__main__':
    logdir.mkdir(parents=True,exist_ok=True)
    test=analyze_reference(source,logdir)
    print('Control',test)
    assert test['exact_alert'] and test['mean_ssim']==1.0 and test['dark']==[151,299,149]
    for f in sorted((here/'runs').glob('*/result.json')):measure(f)
