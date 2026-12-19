"""Run each fresh model session once. Run logs stay outside candidate directories."""
import csv, datetime, hashlib, json, os, pathlib, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
P=pathlib.Path
base=P(__file__).resolve().parents[1]
here=base/'comparison'
work=base/'work'/'bench'
work.mkdir(exist_ok=True,parents=True,mode=0o700)
os.chmod(work,0o700)
models=['gemini-helium-high','gemini-helium-xhigh','gemini-4-neon-high']
tasks=sorted((base/'briefs').glob('0*.md'))
assert len(tasks)==5
def timestamp():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()
def save(f,data):
    f.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()
def usage(label):
    p=subprocess.run(['agy','usage'],capture_output=True,timeout=40,text=True)
    data=[s for s in p.stdout.splitlines() if s.startswith('Gemini Models')]
    save(here/(label+'.json'),{'time':timestamp(),'quota':data})
def launch(pair):
    i,j=pair
    task,model=tasks[i],models[j]
    name=['TokenMeter.tsx','dive.svg','index.html','index.html','index.html'][i]
    key=task.stem+'__'+model
    dest=here/'runs'/key
    if dest.exists():
        print('Already exists', key,flush=True)
        return
    dest.mkdir(parents=True)
    d=P(tempfile.mkdtemp(prefix='motion-',dir='/private/tmp'))
    if i==0:shutil.copyfile(base/'01_REFERENCE/source.mp4',d/'source.mp4')
    context='The input video is ./source.mp4. Use local tools like ffmpeg/ffprobe and inspect extracted frames as needed. The evaluation harness supplies React 19 and Remotion 4 when testing. ' if i==0 else ''
    prompt=task.read_text().strip()+'\n\n'+context+'Write the finished deliverable in the current directory as '+name+'. This is one independent creative coding test. Work only in this isolated directory. Do not access any other project, memory, prior conversations, other candidates, external services or agents. Do not perform memory recall or writeback in this test. No network, installs or Git operations. Use built-in file tools and local sandboxed commands only. You may self-check your work within this turn. Finish with a short summary. Do not ask for input.'
    (dest/'prompt.txt').write_text(prompt)
    env={k:v for k,v in os.environ.items() if not k.startswith(('MEMOIRE_','GEMINI_','AGY_','GOOGLE_','GITHUB_','GH_','OPENAI_','ANTHROPIC_','OPENROUTER_')) and k not in ['OLDPWD','CLAUDECODE']}
    env.update(PWD=str(d),MEMOIRE_HOOK_DISABLE='1',MEMOIRE_SERVER='http://127.0.0.1:1')
    start=time.monotonic()
    record={'model':model,'study':task.stem,'start':timestamp(),'prompt_sha256':sha(dest/'prompt.txt'),'deliverable':name}
    if i==0:record['input_sha256']=sha(d/'source.mp4')
    save(dest/'start.json',record)
    print(timestamp(),key,'started',flush=True)
    (work/(key+'.cwd')).write_text(str(d))
    with (work/(key+'.jsonl')).open('wb') as out, (work/(key+'.stderr')).open('wb') as err:
        try:
            proc=subprocess.run(['agy','--model',model,'--sandbox','--disable-slash-commands','--output-format','stream-json','--print-timeout','20m','-p',prompt],stdin=subprocess.DEVNULL,stdout=out,stderr=err,cwd=d,env=env,timeout=1250)
            code=proc.returncode
        except subprocess.TimeoutExpired:code=124
    record.update(seconds=round(time.monotonic()-start,2),end=timestamp(),exit_code=code)
    lines=(work/(key+'.jsonl')).read_text(errors='replace').splitlines()
    for line in lines:
        try:event=json.loads(line)
        except ValueError:continue
        if not isinstance(event,dict):continue
        if event.get('event')=='init':
            init=event.get('init',{})
            record['init']={k:init[k] for k in ['model','model_id','conversation_id','session_id'] if k in init}
        if event.get('event')=='result':
            r=event['result']
            record['status']=r.get('status')
            record['has_summary']=bool(r.get('response','').strip())
            if r.get('usage'):record['usage']=r['usage']
    f=d/name
    if f.is_file() and not f.is_symlink() and f.stat().st_size<12000000:
        shutil.copyfile(f,dest/name)
        record.update(sha256=sha(dest/name),bytes=f.stat().st_size)
    save(dest/'result.json',record)
    print(timestamp(),key,record.get('status'),code,record.get('bytes'),record['seconds'],flush=True)
if __name__=='__main__':
    order=[(i,j) for i in [0,4,1,2,3] for j in range(3)]
    if not (here/'before.json').exists():usage('before')
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures=[]
        for pair in order:
            futures.append(pool.submit(launch,pair))
            time.sleep(1.25)
        for f in futures:f.result()
    usage('after')
