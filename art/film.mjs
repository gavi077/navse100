// Bake moving geometry and colour together, so phones decode only one normal
// video surface. A union of visible pixels gives the soft static edge mask.
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {IslandRenderer} from './island-motion.js'
const w=896,h=672,N=w*h,frames=1440,fps=15
const count=+(process.argv[2]||frames), trial=count!==frames
const root=trial?'/tmp/':'dist/assets/'
const main=new IslandRenderer(w,h), plane=new Uint8ClampedArray(N*5), mask=new Uint8Array(N)
const sky=new Uint8ClampedArray(N*4)
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=(2*x-w)/w,dy=(2*y-h)/h
  const haze=Math.exp(-2.2*dx*dx-2.8*(dy-.07)**2)
  const rim=Math.exp(-5*dx*dx-37*(dy+.18)**2)
  const shade=Math.max(0,dy+.02)
  sky.set([9+38*haze+21*rim,36+61*haze+19*rim-6*shade,28+20*haze-3*rim-2*shade,255],(x+y*w)*4)
}
function target(path,size,crf){
  return ['-map','0:v','-vf','scale='+size+':-2:flags=lanczos,format=yuv420p',
    '-c:v','libx264','-threads','2','-preset','slow','-crf',String(crf),'-g','36','-keyint_min','12',
    '-refs','2','-bf','2','-movflags','+faststart','-an',root+path+'.mp4']
}
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate',String(fps),'-i','pipe:0',
  ...target('island-small',480,28.5),...target('island',640,27)],{stdio:['pipe','ignore','inherit']})
const done=once(ff,'exit')
for(let i=0;i<count;i++){
  const id=Math.floor(i/2),path=(process.env.FRAMES_DIR||'art/frames')+'/'+String(id).padStart(3,'0')+(i%2?'-mid':'')+'.data'
  const fd=fs.openSync(path,'r')
  if(fs.readSync(fd,plane)!==plane.length)throw Error('missing frame '+i)
  fs.closeSync(fd)
  main.setBase(plane,i*.25,plane.subarray(N*4))
  const rgba=main.paint(.29+i/frames*60.32,true)
  for(let k=0,j=0;k<N;k++,j+=4){
    const a=rgba[j+3]
    if(!a){
      rgba[j]=sky[j];rgba[j+1]=sky[j+1];rgba[j+2]=sky[j+2]
    }else{
      mask[k]=255
      if(a<255){
        for(let c=j;c<j+3;c++)rgba[c]=(rgba[c]*a+sky[c]*(255-a))/255
      }
    }
    rgba[j+3]=255
  }
  // The renderer owns its next frame, so hand off an immutable copy.
  if(!ff.stdin.write(Buffer.from(rgba)))await once(ff.stdin,'drain')
  if(i%120===0)console.error('bake',i)
}
ff.stdin.end()
if((await done)[0]!==0)throw Error('encode failed')
// Distance from the closest piece of geometry. Fade across the empty
// areas only. No per-frame mask animation or canvas filtering at runtime.
const d=new Float32Array(N)
for(let k=0;k<N;k++)d[k]=mask[k]?0:1000
for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){
  const k=y*w+x
  d[k]=Math.min(d[k],d[k-1]+1,d[k-w]+1,d[k-w-1]+1.414,d[k-w+1]+1.414)
}
for(let y=h-2;y>=0;y--)for(let x=w-2;x>=1;x--){
  const k=y*w+x
  d[k]=Math.min(d[k],d[k+1]+1,d[k+w]+1,d[k+w-1]+1.414,d[k+w+1]+1.414)
}
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x
  const edge=Math.min(x,w-1-x,y,h-1-y)
  const v=Math.max(0,Math.min(1,edge/11,1-(d[k]-2)/38))
  mask[k]=Math.round(255*v*v*(3-2*v))
}
for(let j=0;j<mask.length;j++)sky.set([255,255,255,mask[j]],4*j)
execFileSync('convert',['-size',w+'x'+h,'-depth','8','rgba:-','-resize','448x336','PNG32:'+root+'island-edge.png'],{input:sky})
