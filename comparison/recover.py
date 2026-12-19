"""Continue only incomplete turns in their original conversation, with no judging feedback."""
from run import *
def recover(key):
    folder=here/'runs'/key
    if (folder/'result.json').exists():return
    state=json.loads((folder/'start.json').read_text())
    path=work/(key+'.jsonl')
    first=json.loads(path.read_text().splitlines()[0])
    model=state['model']
    assert first['init']['model']==model
    cid=first['conversation_id']
    d=P(first['init']['cwd'])
    assert str(d)==(work/(key+'.cwd')).read_text() and str(d).startswith('/private/tmp/motion-')
    f=d/state['deliverable']
    if f.is_file() and not f.is_symlink():
        shutil.copyfile(f,work/(key+'.initial'))
        state['interrupted_sha256']=sha(f)
    prior=(path.stat().st_mtime-datetime.datetime.fromisoformat(state['start']).timestamp())
    log=work/(key+'.return')
    if log.exists():raise RuntimeError('Already resumed '+key)
    prompt='Continue the interrupted session on the originally supplied task. Retain all original constraints and use only this working directory. Reuse your work so far. If the file is already complete, finish without rewriting. No extra tasks, no external services and no memory access.'
    env={k:v for k,v in os.environ.items() if not k.startswith(('MEMOIRE_','GEMINI_','AGY_','GOOGLE_','GITHUB_','GH_','OPENAI_','ANTHROPIC_','OPENROUTER_')) and k not in ['OLDPWD','CLAUDECODE']}
    env.update(PWD=str(d),MEMOIRE_HOOK_DISABLE='1',MEMOIRE_SERVER='http://127.0.0.1:1')
    start=time.monotonic()
    state.update(resume_time=timestamp(),before_last_event_s=round(prior,2),continuation=prompt)
    save(folder/'resumption.json',state)
    print(timestamp(),key,'resuming',flush=True)
    with log.open('xb') as out,(work/(key+'.returnerr')).open('wb') as err:
        try:
            run=subprocess.run(['agy','--conversation',cid,'--model',model,'--sandbox','--disable-slash-commands','--output-format','stream-json','--print-timeout','20m','-p',prompt],stdin=subprocess.DEVNULL,stdout=out,stderr=err,cwd=d,env=env,timeout=1250)
            code=run.returncode
        except subprocess.TimeoutExpired:code=124
    state.update(seconds=None,continuation_seconds=round(time.monotonic()-start,2),end=timestamp(),exit_code=code,init={'model':model})
    for line in log.read_text(errors='replace').splitlines():
        try:event=json.loads(line)
        except ValueError:continue
        if event.get('event')=='init':
            assert event['init']['model']==model and event['conversation_id']==cid
            state['same_session']=True
        if event.get('event')=='result':
            r=event['result']
            state.update(status=r.get('status'),has_summary=bool(r.get('response','').strip()))
            if r.get('usage'):state['usage']=r['usage']
    if not state.get('same_session'):
        print('CHECK CONTINUATION',key,flush=True)
        return
    if f.is_file() and not f.is_symlink() and f.stat().st_size<12000000:
        shutil.copyfile(f,folder/f.name)
        state.update(sha256=sha(f),bytes=f.stat().st_size)
    save(folder/'result.json',state)
    print(timestamp(),key,state.get('status'),code,state.get('bytes'),state['continuation_seconds'],flush=True)
if __name__=='__main__':
    order=[tasks[i].stem+'__'+models[j] for i,j in [(0,2),(3,2),(0,1),(3,0),(3,1),(0,0),(4,2),(4,0),(4,1)]]
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures=[]
        for key in order:
            futures.append(pool.submit(recover,key))
            time.sleep(.6)
        for f in futures:f.result()
