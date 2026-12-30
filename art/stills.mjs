import {readFrame,width as w,height,detailHeight,steps} from './frame.mjs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {IslandRenderer} from './island-motion.js'
function load(id){
  const detail=id>=steps,h=detail?detailHeight:height,n=w*h
  const raw=readFrame(id)
  const renderer=new IslandRenderer(w,h)
  renderer.setBase(raw,id/4,raw.subarray(n*4))
  if(detail)renderer.focus(id-steps)
  return renderer
}
function encode(renderer,pixels,path,width,quality){
  execFileSync('convert',['-size',renderer.w+'x'+renderer.h,'-depth','8','rgba:-','-resize',width+'x','-quality',String(quality),path],{input:pixels})
}
// These files are used only if a browser cannot play or seek the movie.
for(let i=0;i<steps;i+=40){
  const r=load(i),pixels=r.paint(.29+i/steps*60.32,true)
  encode(r,pixels,'dist/views/'+String(i/4).padStart(3,'0')+'.webp',480,79)
  if([0,560,200].includes(i))encode(r,pixels,'dist/assets/'+({0:'hero',560:'park',200:'square'}[i])+'.webp',i===0?960:896,93)
}
// Each zone gets a short inline clip, downloaded on demand. One pass in
// each direction makes up a full cycle in the basketball close-up.
for(let zone=0;zone<5;zone++){
  const r=load(steps+zone),name='dist/assets/zone-'+zone
  encode(r,r.paint(.29),name+'.webp',720,85)
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','960x432','-framerate','15','-i','pipe:0',
    '-vf','scale=640:288:flags=lanczos','-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-preset','fast','-crf','24','-movflags','+faststart','-an',name+'.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(ff,'exit')
  for(let i=0;i<112;i++){
    const pixels=r.paint(.29+i*4.64/112)
    if(!ff.stdin.write(Buffer.from(pixels)))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await done)[0]!==0)throw Error('encode failed')
}
