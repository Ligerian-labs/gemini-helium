import {chromium} from "playwright";
import {mkdirSync, existsSync, readFileSync, writeFileSync, statSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const {tasks,models}=JSON.parse(readFileSync("comparison/studies.json"));
const out="work/bench";
mkdirSync(out, { recursive: true });
const ff=args=>execFileSync("ffmpeg",["-nostdin","-hide_banner","-v","error","-y",...args],{stdio:"inherit"});
const browser=await chromium.launch({channel:"chrome"});
const page=await browser.newPage({viewport:{width:3840,height:1080}});
await page.goto(pathToFileURL(resolve("comparison/index.html")).href);
const segments=[];
let chapters=";FFMETADATA1\ntitle=Helium vs Neon · Motion studies 57\n",start=0;
try {
  for(const [i,t] of tasks.entries()){
    const paths=models.map(([m])=>"comparison/video/"+t.id+"__"+m+".mp4");
    if(!paths.every(p=>existsSync(p))) continue;
    const dest=out+"/"+t.id+".mp4",bg=out+"/"+t.id+".png";
    segments.push(dest);
    chapters+="[CHAPTER]\nTIMEBASE=1/30\nSTART="+start+"\nEND="+(start+t.seconds*30)+"\ntitle="+t.title+" · "+t.film+"\n";
    start+=t.seconds*30;
    if(existsSync(dest)&&[...paths,"comparison/montage.mjs","comparison/studies.json"].every(f=>statSync(f).mtimeMs<statSync(dest).mtimeMs))continue;
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Archivo;src:url(../assets/Archivo.ttf)}
    @font-face{font-family:Mono;src:url(../assets/SpaceMono-Regular.ttf)}
    *{box-sizing:border-box}
    body{margin:0;padding:0 24px;color:#f5f3ed;background:#101012;font:600 80px Archivo;letter-spacing:-.05em}
    .head{height:188px;display:flex;align-items:center;gap:46px;padding:0 15px}
    .num{font:42px Mono;color:#ff7955;letter-spacing:0;border:2px solid #ff7955;padding:7px 21px;border-radius:12px}
    i{color:#96969e;font-weight:450;font-style:normal}
    aside{margin-left:auto;display:flex;align-items:center;gap:34px;font:38px Mono;letter-spacing:.03em;text-transform:uppercase}
    .bar{display:flex;gap:10px}
    .bar b{width:63px;height:12px;background:#48484e}
    .bar b.now{background:#ff7955}
    footer{margin-top:702px;display:grid;grid-template-columns:repeat(3,1248px);gap:24px}
    section{display:flex;align-items:center;justify-content:center;gap:28px;height:190px;font-size:73px;letter-spacing:-.04em}
    section span{color:#ff7955;font:39px Mono;letter-spacing:0}
    </style>
    <div class="head"><div class="num">0${i+1} / 05</div>
    <div>${t.title} <i>&nbsp;/&nbsp; ${t.film}</i></div><aside>Helium vs Neon
    <div class="bar">${tasks.map((_,j)=>'<b class="'+(i===j?'now':'')+'"></b>').join("")}</div></aside></div>
    <footer>${models.map(([,label],i)=>'<section><span>'+['A','B','C'][i]+'</span>'+label+'</section>').join("")}</footer>`);
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:bg});
    const filters=paths.map((_,j)=>"["+j+":v]scale=1248:702:flags=lanczos,setsar=1,format=yuv420p[v"+j+"]").join(";");
    const frames=paths.map((_,j)=>"[s"+j+"][v"+j+"]overlay="+(24+1272*j)+":188:shortest=1[s"+(j+1)+"]").join(";");
    ff([...paths.flatMap(p=>["-i",p]),"-loop","1","-framerate","30","-i",bg,
    "-filter_complex",filters+";[3:v]scale=out_color_matrix=bt709,format=yuv420p[s0];"+frames,
    "-map","[s3]","-an","-frames:v",String(t.seconds*30),"-c:v","libx264","-preset","veryfast","-crf","17","-pix_fmt","yuv420p","-threads","5","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",dest]);
    console.log("Composed",t.id);
  }
} finally {await browser.close()}
if(segments.length===5){
  writeFileSync(out+"/sequence.txt",segments.map(f=>"file '"+resolve(f)+"'").join("\n")+"\n");
  writeFileSync(out+"/chapters.txt",chapters);
  ff(["-f","concat","-safe","0","-i",out+"/sequence.txt","-i",out+"/chapters.txt","-map","0:v:0","-map_chapters","1","-map_metadata","1","-c","copy","-movflags","+faststart","comparison/comparison.mp4"]);
  console.log("Reel complete");
}
