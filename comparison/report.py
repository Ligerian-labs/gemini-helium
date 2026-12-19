"""Write the offline gallery data, report and scorecard from the reviewed runs."""
import csv, json
from pathlib import Path
here=Path(__file__).parent.resolve()
read=lambda f:json.loads(f.read_text())
settings=read(here/'studies.json')
reviews=read(here/'reviews.json')
models=settings['models']
tasks=settings['tasks']
rows=[]
def percentage(name):
    q=read(here/(name+'.json'))['quota']
    return [int(s.split('\t')[2].strip('%')) for s in q]
start,end=percentage('before'),percentage('after')
quota=(f'The shared account went from {start[0]}% to {end[0]}% remaining for the week and from {start[1]}% to {end[1]}% for the five-hour window. Concurrent use can affect both numbers. Individual quota changes are unavailable.')
def review(task,model,label,score,primary):
    key=task['id']+'__'+model
    d=here/'runs'/key
    r=read(d/'result.json')
    m=read(d/'metrics.json')
    c=read(d/'checks.json')
    visual,timing,note=score
    assert 1<=visual<=5 and 1<=timing<=5
    size=f"{r['bytes']/1000:.1f} kB"
    source='runs/'+key+'/'+r['deliverable']
    svg={}
    if c.get('typecheck'):
        checks=f"SSIM {m['mean_ssim']:.3f} · 11/11 alert frames · TS passed"
    elif c['info']['svg']:
        svg=read(d/'svg-checks.json')
        checks=f"{svg['group_ids']} groups · {svg['tracks']} SMIL tracks"
        if c['errors']:checks+=f" · {len(c['errors'])} path error"
    else:
        checks=' · '.join([name if c[k] else name+' failed' for name,k in [('Autoplay','autoMotion'),('Freeze','frozen'),('Reseek','repeatable')]])
    if r['status']!='SUCCESS':checks+=' · CLI timeout'
    rows.append(dict(study=task['id'],model=model,status=r['status'],seconds=r['seconds'],quota_delta='',
        visual_quality_1_to_5=visual,timing_1_to_5=timing,revision_count=0,artifact='../comparison/'+source,notes=note,
        render_success=c['ok'],cli_timeout=r['exit_code']==3,editorial_pick=primary,resumed=bool(r.get('resume_time')),render='../comparison/video/'+key+'.mp4',
        output_tokens=r['usage']['output_tokens'],input_tokens=r['usage']['input_tokens'],cache_read_tokens=r['usage'].get('cache_read_tokens'),
        bytes=r['bytes'],frames=m['frames'],controls=checks,ssim=m.get('mean_ssim'),exact_alert=m.get('exact_alert'),
        equal_svg_endpoints=svg.get('matching_value_endpoints'),different_pixels_at_10s=svg.get('different_pixels_at_10s'),
        console_errors=len(c['errors']),prompt_sha256=r['prompt_sha256'],sha256=r['sha256'],conversation_id=m['conversation_id']))
    return dict(model=model,label=label,key=key,seconds=r['seconds'],checks=checks,size=size,visual=visual,timing=timing,note=note,
        video='video/'+key+'.mp4',poster='frames/'+key+'/poster.jpg',sheet='frames/'+key+'/sheet.jpg',source=source)
for t in tasks:
    rt=reviews[t['id']]
    t.update(why=rt['why'],picks=rt['picks'],verdict=rt['verdict'],brief=(here.parent/'briefs'/(t['id']+'.md')).read_text().strip())
    t['runs']=[review(t,m,n,rt['scores'][i],i in t['picks']) for i,(m,n) in enumerate(models)]
assert len(rows)==len(set(row['conversation_id'] for row in rows))==15
with (here.parent/'briefs'/'scorecard.csv').open('w',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=rows[0].keys(),lineterminator='\n');writer.writeheader();writer.writerows(rows)
(here/'data.js').write_text('window.bench = '+json.dumps(dict(tasks=tasks,quota=quota,summary=reviews['summary']),ensure_ascii=False,indent=2)+';\n')
def fmt(x):
    return str(round(x))+' s' if x else 'resumed'
body=['# Helium vs Neon in creative coding','',
    '19 December 2026 · Five briefs · Three model settings · 15 separate Antigravity conversations','',
    '[Open the synchronized player](index.html) · [Watch the 55-second comparison](comparison.mp4) · [Download the CSV](../briefs/scorecard.csv) · [Read the method](METHOD.md)','',
    reviews['summary'],'',
    '## At a glance','',
    '| Brief | Helium High | Helium XHigh | Neon High | Pick |',
    '|---|---:|---:|---:|---|']
for t in tasks:
    pair=' | '.join(str(r['visual'])+' / '+str(r['timing']) for r in t['runs'])
    body.append(f"| [{t['title']}](index.html#{t['id']}) | {pair} | {t['verdict']} |")
body+=['','Each cell gives **visual quality / timing**, both out of five. These are editorial judgments from one run per setting. The pick also considers the brief, code and runtime. A higher visual score alone need not win. The Codex reference films were excluded.','',
    '## What was measured','',
    'Each model received the same prompt and inputs for its study. The last saved source of each session was archived before capture. Neon’s WebGL continuation reached the 20-minute time limit. Its CLI status is ERROR and its render passed. All 15 files produced the required frame counts. The nine reference, attention and WebGL conversations resumed after a stop. The model, conversation and working directory stayed the same. No run received creative feedback or corrections. Only the six uninterrupted runs have comparable wall times.','','| Uninterrupted brief | Helium High | Helium XHigh | Neon High |','|---|---:|---:|---:|']
for t in tasks[1:3]:body.append('| '+t['title']+' | '+' | '.join(fmt(r['seconds']) for r in t['runs'])+' |')
body+=['', 'Times include the model’s own tool calls and queueing during concurrent runs. '+quota,'',
    '## Review by brief','']
for i,t in enumerate(tasks):
    body.extend([f"### 0{i+1} · {t['title']} — {t['film']}",'',t['why'],'',
        f"[Compare the clips](index.html#{t['id']}) · [Exact prompt](runs/{t['runs'][0]['key']}/prompt.txt)",''])
    for r in t['runs']:
        body.append(f"- **{r['label']}** · {r['visual']} / {r['timing']} · {r['size']} · {r['checks']}. {r['note']} [Source]({r['source']}) · [Video]({r['video']}) · [Frames]({r['sheet']})")
    body.append('')
    if i==0:
        body+=['All three passed strict TypeScript checking, rebuilt the controls as editable React and caught the transitions at frames 60, 151, 162 and 259. Each showed the $999.00 price with the red error for exactly 11 frames, or 367 ms. Average structural similarity against [the original](../01_REFERENCE/source.mp4) was 0.91282, 0.88385 and 0.81319 respectively. One source was provided and local frame extraction was allowed. This tests an agent workflow with tools. It cannot establish default API video recall.','']
    if i==1:
        body+=['| SVG | Tracks with equal first and last values | Different pixels at 0 and 10 s | Browser errors |','|---|---:|---:|---:|']
        for r in t['runs']:
            a=read(here/'runs'/r['key']/'svg-checks.json')
            c=read(here/'runs'/r['key']/'checks.json')
            body.append(f"| {r['label']} | {a['matching_value_endpoints']} / {a['tracks']} | {a['different_pixels_at_10s']:,} / 2,073,600 | {len(c['errors'])} |")
        body+=['', reviews['svg_detail'],'',
            'Chrome flagged an incomplete cubic command at line 729 in the original XHigh SVG. The [repaired copy](repairs/helium-xhigh-dive.svg) traces the existing seabed edge. It passed the [browser check](repairs/checks.json) with all 939 tracks and 180 named groups. Only the untouched original was scored and filmed.','']
    if i==3:
        body+=['Neon’s displayed weights sum to 1 and agree with softmax of its displayed scores after rounding. Its output uses those weights. The upstream query and key bars are illustrative. For “river”, the four stored components give a scaled dot product of 0.845 while the supplied score is 2.2. Changing those bars does not update the scores. Both Helium sources compute scaled dot products, softmax and the weighted sum from the example vectors. The toy features are explanatory choices.','']
body+=['## Rechecking the evidence','',
    'The CSV includes exact model IDs, pseudonymous run IDs, prompt and artifact hashes, source sizes, reported tokens, rendered frame counts and execution status. Each run folder contains result.json, checks.json and metrics.json. CLI success means the session completed. Inspect the browser checks separately. The shared meter cannot be apportioned per session.','',
    'To remeasure the archived files from the project root without invoking the models, run the commands below. The capture step skips already rendered clips. Each usage.json contains one record per step for recalculating token totals. The public archive excludes private logs.','','```sh','python3 -B comparison/render.py','python3 -B comparison/measure.py','python3 -B comparison/audit.py','node comparison/seam.mjs','node comparison/repairs/repair.mjs','python3 -B comparison/report.py','node comparison/montage.mjs','python3 -B comparison/stills.py','node comparison/check.mjs','```','']
(here/'report.md').write_text('\n'.join(body))

# The self-contained HTML edition uses only the markup emitted above.
from html import escape
import re
def inline(line):
    s=escape(line)
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<a href="\2">\1</a>',s)
    return re.sub(r'\*\*(.*?)\*\*',r'<strong>\1</strong>',s)
page=['''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Helium vs Neon · Field notes</title><link rel="stylesheet" href="../assets/notes.css">
<style>body{width:min(91%,1050px)}.wrap{overflow:auto}table{border-collapse:collapse;min-width:650px;width:100%;margin:16px 0;font-size:16px}th,td{text-align:left;border-bottom:1px solid #3a3a40;padding:12px 9px 12px 0}th{color:#aaaab1;font-weight:450}td:last-child{font-weight:620}strong,h3{color:#f5f3ed}h3{font-size:clamp(23px,3vw,34px);line-height:1.15;letter-spacing:-.04em;border-top:1px solid #414145;padding-top:24px;margin-top:36px}li{margin:18px 0}li a,nav{white-space:nowrap}h1{font-size:clamp(44px,6.2vw,86px);text-wrap:balance}pre{font-size:14px}img{background:#161619}.lead{color:#f5f3ed}
@media(max-width:720px){table{min-width:0;font-size:12px;table-layout:fixed}td,th{padding:9px 3px;overflow-wrap:break-word}th:first-child,td:first-child{width:26%}th:not(:first-child),td:not(:first-child){text-align:center}pre{overflow-wrap:anywhere}nav{font-size:12px}}
</style></head>
<body><nav><a href="index.html">← Compare films</a><a href="../research.html">Research ↗</a><a href="report.md" download>Markdown ↓</a></nav>''']
mode=''
for n,line in enumerate(body):
    if mode=='code':
        if line.startswith('```'):page.append('</code></pre>');mode=''
        else:page.append(escape(line))
        continue
    if mode=='list' and not line.startswith('- '):page.append('</ul>');mode=''
    if mode=='table' and not line.startswith('|'):page.append('</table></div>');mode=''
    if line.startswith('```'):page.append('<pre><code>');mode='code'
    elif line.startswith('|'):
        if line.startswith('|--'):continue
        tag='td' if mode=='table' else 'th'
        if not mode:page.append('<div class="wrap"><table>');mode='table'
        page.append('<tr>'+''.join(f'<{tag}>{inline(v.strip())}</{tag}>' for v in line.strip('|').split('|'))+'</tr>')
    elif line.startswith('- '):
        if not mode:page.append('<ul>');mode='list'
        page.append('<li>'+inline(line[2:])+'</li>')
    elif line.startswith('#'):
        lev=line.index(' ')
        page.append(f'<h{lev}>'+inline(line[lev+1:])+f'</h{lev}>')
        if lev==3:
            t=tasks[int(line[4:6])-1]
            page.append(f'<a href="index.html#{t["id"]}"><img src="frames/{t["id"]}.jpg" alt="Side-by-side frame of {t["film"]}"></a>')
    elif line:
        page.append(('<p class="lead">' if n==6 else '<p>')+inline(line)+'</p>')
page+=['<nav><a href="index.html">Compare the clips ↗</a><a href="../briefs/scorecard.csv" download>Scorecard ↓</a></nav></body></html>']
(here/'report.html').write_text('\n'.join(page))
