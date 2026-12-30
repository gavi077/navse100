import { assetUrl } from './site-paths.js'
// The nickname is optional and used only when drawing the downloaded card.
// The QR points to the public programme, with no personal parameters.
const image=src=>new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=reject
  img.src=src
})

export async function downloadPassport(name,stops){
  const [island,qr]=await Promise.all([image(assetUrl('assets/hero.webp')),image(assetUrl('assets/program-qr.svg')),document.fonts.ready])
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1470
  const ctx=canvas.getContext('2d')
  const text=(value,x,y,size,weight=700,color='#103c30',width=965)=>{
    ctx.fillStyle=color
    ctx.font=weight+' '+size+'px Manrope, sans-serif'
    ctx.fillText(value,x,y,width)
  }
  ctx.fillStyle='#f2f8ee';ctx.fillRect(0,0,1080,1470)
  const light=ctx.createRadialGradient(800,285,18,800,285,750)
  light.addColorStop(0,'#58864a');light.addColorStop(.57,'#103f2c');light.addColorStop(1,'#082d20')
  ctx.fillStyle=light;ctx.fillRect(0,0,1080,470)
  ctx.drawImage(island,495,32,575,431)
  text('ЗДОРОВО НА ВСЕ СТО!',56,81,28,800,'#cfff95')
  text('Паспорт',54,187,65,800,'#ffffff')
  text('долгожителя',54,261,64,800,'#ceff88',429)
  text('13–15 августа 2027',56,353,34,700,'#ffffff')
  text('ВДНХ  ·  Павильон № 55',56,401,30,600,'#d0edca')
  text(name||'Мой день на ВДНХ',55,565,60,800)
  text('МАРШРУТ ПО ФЕСТИВАЛЮ',56,627,26,800,'#37765a')
  stops.forEach(([title,note],index)=>{
    const top=706+index*174
    ctx.beginPath();ctx.arc(88,top-11,34,0,2*Math.PI)
    ctx.fillStyle='#c3ef88';ctx.fill()
    text(String(index+1),78,top,32,800)
    text(title,148,top+2,36,800,'#103c30',867)
    let y=top+48,line=''
    ctx.font='500 28px Manrope, sans-serif'
    for(const word of note.split(' ')){
      if(ctx.measureText(line+word).width>844){
        text(line,148,y,28,500,'#42594b');y+=38;line=''
      }
      line+=word+' '
    }
    text(line,148,y,28,500,'#42594b')
  })
  ctx.fillStyle='#123e2e';ctx.fillRect(0,1210,1080,260)
  ctx.fillStyle='#fff';ctx.fillRect(53,1238,204,204);ctx.drawImage(qr,53,1238,204,204)
  text('Программа фестиваля',297,1307,38,800,'#ceff88')
  text('Отсканируйте QR-код, чтобы уточнить расписание.',297,1360,27,600,'#ffffff',740)
  text('Игровой маршрут. Для входа нужна регистрация.',297,1405,26,500,'#d8eee1',740)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  canvas.width=canvas.height=0
  if(!blob)throw Error('PNG')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='vdnh-passport-2027.png'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
