// Decorative layers share the island's coordinates, but not its angular motion.
const heart = `<svg class="vd-heart" aria-hidden="true" viewBox="0 0 144 120" fill="none">
  <defs>
    <path id="vh-shape" d="M72 111 C61 100 17 71 12 49 C4 13 41 -5 65 17 Q69 20 72 24 C91 -5 131 8 133 39 C135 66 102 85 72 111Z"/>
    <radialGradient id="vh-glass" gradientUnits="userSpaceOnUse" cx="70" cy="62" r="63" gradientTransform="matrix(1 0 0 .97 0 2)">
      <stop stop-color="#08581d" stop-opacity=".88"/><stop offset=".58" stop-color="#34ae12" stop-opacity=".86"/><stop offset=".77" stop-color="#79dc2a"/><stop offset=".93" stop-color="#cafe89"/><stop offset="1" stop-color="#40ce56"/>
    </radialGradient>
    <linearGradient id="vh-depth" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#fdfffa"/><stop offset=".15" stop-color="#84ff41" stop-opacity=".57"/><stop offset=".49" stop-color="#239a20" stop-opacity=".02"/><stop offset=".68" stop-color="#1ba22a" stop-opacity=".7"/><stop offset="1" stop-color="#d8ff46"/>
    </linearGradient>
    <linearGradient id="vh-light" x1=".15" x2=".32" y1="0" y2="1">
      <stop stop-color="#fff"/><stop offset=".66" stop-color="#e2ffac" stop-opacity=".15"/><stop offset="1" stop-color="#b8ff77" stop-opacity=".01"/>
    </linearGradient>
    <linearGradient id="vh-rim" x1="0" y1="0" x2=".14" y2="1">
      <stop stop-color="#f9fffa"/><stop offset=".36" stop-color="#b4ff83"/><stop offset=".71" stop-color="#e8ff91"/><stop offset="1" stop-color="#eeffc9"/>
    </linearGradient>
    <filter id="vh-blur" x="-50%" width="200%" y="-50%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter>
    <path id="vh-rhythm" pathLength="100" d="M2 61H47L56 34 73 88 82 48 91 61H142"/>
  </defs>
  <use href="#vh-shape" fill="#7fdd1d" opacity=".85" stroke="#bdff4e" stroke-width="6" filter="url(#vh-blur)"/>
  <use href="#vh-shape" fill="url(#vh-glass)"/>
  <use href="#vh-shape" fill="url(#vh-depth)" stroke="url(#vh-rim)" stroke-width="3"/>
  <path d="M16 48C8 15 50 -3 69 26Q72 30 76 24C99 -2 137 22 127 50C101 35 44 66 16 48Z" fill="url(#vh-light)" opacity=".88"/>
  <path d="M20 36Q25 15 45 15 M80 28Q98 10 113 24" stroke="#fffffa" stroke-width="4.5" stroke-linecap="round" opacity=".88" filter="url(#vh-blur)"/>
  <path d="M21 34Q25 18 39 16 M83 24Q95 13 109 20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M24 65Q29 75 72 106Q113 76 124 57" stroke="#ecff6b" stroke-width="4" filter="url(#vh-blur)"/>
  <g stroke-linejoin="round" stroke-linecap="round">
    <use href="#vh-rhythm" stroke="#c2ff39" stroke-width="10" filter="url(#vh-blur)"/>
    <use href="#vh-rhythm" stroke="#faffef" stroke-width="3.6"/>
    <use href="#vh-rhythm" stroke="#f1ffac" stroke-width="8" class="vd-sweep" filter="url(#vh-blur)"/>
    <use href="#vh-rhythm" stroke="#fff" stroke-width="5" class="vd-sweep"/>
    <use href="#vh-rhythm" stroke="#fff" stroke-width="7" class="vd-tip"/>
  </g>
</svg>`

const monitor = `<svg class="vd-monitor" viewBox="0 0 160 42" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <linearGradient id="vm-light">
      <stop stop-color="#fff9aa" stop-opacity="0"/><stop offset=".12" stop-color="#d4ff56"/><stop offset=".24" stop-color="#fbffc3"/><stop offset=".4" stop-color="#d4ff56"/><stop offset=".61" stop-color="#d4ff56"/><stop offset=".77" stop-color="#fbffc3"/><stop offset=".9" stop-color="#d4ff56"/><stop offset="1" stop-color="#eeff84" stop-opacity="0"/>
    </linearGradient>
    <path id="vm-rhythm" pathLength="100" d="M0 21H19L22 18 26 25 31 4 36 37 41 18 44 21H59 M101 21H116L119 18 123 25 128 4 133 37 138 18 141 21H160"/>
  </defs>
  <use href="#vm-rhythm" stroke="url(#vm-light)" stroke-width="1.65"/>
  <use href="#vm-rhythm" stroke="#fcffcc" stroke-width="2.5" class="vd-sweep"/>
  <use href="#vm-rhythm" stroke="#fff" stroke-width="3" class="vd-tip"/>
</svg>`

// Leaf silhouette, midrib and vein attachment points are on the same three
// cubic curves so even the small curved leaves have naturally tapered sides.
function leaf(id, variant) {
  const tip=[121, 8+variant*2]
  const root=[12,66]
  const spine=[root,[41,30+variant],[77,25-variant],tip]
  const upper=[root,[6,12],[56,-3+variant],tip]
  const lower=[root,[65,86-variant],[89,37+variant],tip]
  function point(curve,t) {
    const u=1-t
    return [0,1].map(i=>Math.round(curve[0][i]*u**3+3*curve[1][i]*t*u*u+3*curve[2][i]*t*t*u+curve[3][i]*t**3))
  }
  const edge=c=>'M'+c[0]+'C'+c.slice(1).join(' ')
  const end='C'+spine.slice(0,3).reverse().join(' ')+'Z'
  const ribs=[]
  for(let i=0;i<17;i++){
    for(const side of [upper,lower]) {
      const t=.019+.054*i+(side===lower?.021:0)
      const [x,y]=point(spine,t)
      const [x1,y1]=point(side,Math.min(.99,t+.048))
      const [cx,cy]=point(side,t+.005)
      ribs.push('M'+x+','+y+' Q'+Math.round((x+cx)/2+1)+','+Math.round((y+cy*2)/3)+' '+x1+','+y1)
    }
  }
  return `<svg aria-hidden="true" viewBox="0 0 126 86">
    <defs>
      <linearGradient id="leaf-top${id}" x1=".13" x2=".93" y1="0" y2=".7">
        <stop stop-color="#1a501a"/><stop offset=".36" stop-color="#5c941e"/><stop offset=".69" stop-color="#388327"/><stop offset="1" stop-color="#8db72e"/>
      </linearGradient>
      <radialGradient id="leaf-btm${id}" cx=".55" cy=".54" r=".75">
        <stop stop-color="#c3e568"/><stop offset=".55" stop-color="#80b635"/><stop offset="1" stop-color="#385c13"/>
      </radialGradient>
      <linearGradient id="leaf-gleam${id}" x1="0" x2="1" y1=".3" y2=".45">
        <stop stop-color="#f0f993" stop-opacity=".55"/><stop offset=".33" stop-color="#faffb7"/><stop offset="1" stop-color="#c5ec66" stop-opacity=".1"/>
      </linearGradient>
    </defs>
    <path d="${edge(upper)+end}" fill="url(#leaf-top${id})"/>
    <path d="${edge(lower)+end}" fill="url(#leaf-btm${id})"/>
    <path d="${ribs.join(' ')}" stroke="url(#leaf-gleam${id})" fill="none" stroke-width="1.2" opacity=".34"/>
    <path d="M2 81 Q5 74 12 66 ${edge(spine).slice(edge(spine).indexOf('C'))}" stroke="url(#leaf-gleam${id})" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="${edge(upper)}" fill="none" stroke="#e4ff9d" stroke-width="1" opacity=".39"/>
  </svg>`
}

const sphere = `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none">
  <path d="M5 54Q8 5 52 4 M59 5Q83 9 93 35" stroke="#f3ffe8" stroke-width="1.2" opacity=".78"/>
  <path d="M8 38Q18 6 48 6 C31 14 42 16 32 18 Q31 25 23 28 Q23 36 17 35 L12 46Z" fill="#faffc6" opacity=".18"/>
  <ellipse cx="21" cy="22" rx="10" ry="4.5" transform="rotate(-48 21 22)" fill="#fff"/>
  <path d="M33 10Q41 5 51 6L48 9 38 12Z" fill="#faffea" opacity=".85"/>
  <path d="M94 52Q93 85 56 94L65 87 67 80 79 78 77 74 90 65Z" fill="#e7ff98" opacity=".24"/>
  <ellipse cx="80.3" cy="78" rx="8" ry="3.6" transform="rotate(-43 80 78)" fill="#fffee0"/>
  <path d="M93 60Q82 94 47 94" stroke="#ffffb9" stroke-width="1.2" opacity=".9"/>
  <ellipse cx="78" cy="21" rx="4" ry="1.8" fill="#b4f4e1" transform="rotate(40 78 21)" opacity=".6"/>
  <circle cx="38" cy="17" r="1.3" fill="white" opacity=".72"/>
  <circle cx="70" cy="81" r="1.6" fill="white" opacity=".81"/>
</svg>`

// Fine line ribbons are drawn once. Their overlapping layers drift with
// independent periods and create the moving moiré at the edges of the scene.
function ribbon(low){
  const paths=[]
  for(let i=0;i<22;i++) {
    const y=i*3
    paths.push(low
      ? `M-30 ${96+y}C${106-y} ${215-y} 261 ${-62+y*1.4} 463 ${220-y}`
      : `M-40 ${-77+y*1.6}C${183+y*2} ${192-y} ${310-y} ${-40+y*.8} 567 ${183+y*1.2}`)
  }
  const id=low?'vd-river':'vd-haze'
  return `<svg class="${id}" viewBox="0 0 480 230" fill="none" aria-hidden="true">
    <defs><linearGradient id="${id}-stroke"><stop stop-color="#d7ff94" stop-opacity=".02"/><stop offset=".31" stop-color="#92f594" stop-opacity=".25"/><stop offset=".68" stop-color="#57ffc4" stop-opacity=".56"/><stop offset="1" stop-color="#3dda88" stop-opacity=".14"/></linearGradient></defs>
    <path d="${paths.join(' ')}" stroke="url(#${id}-stroke)" stroke-width=".85"/>
  </svg>`
}

const orbit = `<svg class="vd-orbit" viewBox="0 0 1080 540" fill="none" aria-hidden="true" preserveAspectRatio="none">
  <defs>
    <linearGradient id="vo-light" x1=".04" x2="1" y1="0" y2="0">
      <stop stop-color="#72ff81" stop-opacity="0"/><stop offset=".22" stop-color="#b0ff84" stop-opacity=".75"/><stop offset=".59" stop-color="#70ff91" stop-opacity=".52"/><stop offset=".88" stop-color="#ebff64"/><stop offset=".965" stop-color="#a1ed49"/><stop offset="1" stop-color="#2cdc8b" stop-opacity=".16"/>
    </linearGradient>
    <path id="vo-path" pathLength="100" d=""/>
  </defs>
  <g stroke="url(#vo-light)" stroke-linecap="round">
    <use href="#vo-path" stroke-width="32" opacity=".035"/>
    <use href="#vo-path" stroke-width="17" opacity=".065"/>
    <use href="#vo-path" stroke-width="8" opacity=".18"/>
    <use href="#vo-path" stroke-width="3.6" opacity=".92"/>
    <use href="#vo-path" stroke-width="5" class="vd-glint"/>
  </g>
</svg>`

export function atmosphere(){
  const mast=document.querySelector('.masthead')
  if(!mast || mast.classList.contains('vd-ready')) return
  const find=s=>mast.querySelector(s), list=s=>Array.from(mast.querySelectorAll(s))
  const decor=find('.decor')
  find('.model').insertAdjacentHTML('beforeend',heart)
  find('.tour-visual').insertAdjacentHTML('afterbegin',monitor)
  find('.island').insertAdjacentHTML('afterbegin',orbit)
  decor.insertAdjacentHTML('afterbegin',ribbon(false)+ribbon(true))
  const path=find('#vo-path')
  const sin=Math.sin,rand=(lo,hi)=>lo+Math.random()*(hi-lo)
  const phase=Array.from({length:12},()=>rand(0,6.283))
  function bend(t){
    const w=(k,speed,extent)=>Math.round(extent*(.7*sin(t*speed+phase[k])+.3*sin(t*speed*1.71+phase[(k+3)%12])))
    const x=230+w(0,.48,35),y=166+w(1,.72,38)
    const u=716+w(2,.39,44),v=161+w(3,.56,42)
    const r=977+w(4,.81,16),k=156+w(5,1.02,45)
    const b=264+w(6,.72,40)
    path.setAttribute('d',`M-20 ${420+w(7,.46,42)}
      C89 479 ${x-116} ${y} ${x} ${y}
      S353 ${419+w(8,.35,72)} 484 ${319+w(9,.57,32)}
      S${u-90} ${v} ${u} ${v}
      C${u+75} ${v} 823 ${b} 891 ${b}
      C911 ${b} 913 ${b-20} 921 ${b-20}
      S934 ${b+21} 941 ${b+21}
      C${r-14} ${b+21} ${r-16} ${k} ${r} ${k}
      S1021 ${410+w(10,.58,60)} 1100 370`)
  }
  bend(0)
  const animations=[]
  function drift(el,scale,speed,isLeaf=false) {
    const p=rand(0,6.28),q=rand(0,6.28)
    const direction=Math.random()<.5?1:-1
    const frames = []
    for(let i=0;i<=64;i++){
      const a=direction*i*Math.PI/32
      const x=scale*(.67*sin(a+p)+.33*sin(a*2-q))
      const y=scale*(1.2*sin(a*2+q)+.46*sin(a*3+p))
      const angle=(isLeaf?13:4)*sin(a*3-q)
      const twist=isLeaf?` rotateX(${24*sin(a+q)}deg) rotateY(${29*sin(2*a+p)}deg)`:''
      frames.push({transform:`translate3d(${x}px,${y}px,0) rotate(${angle}deg)${twist}`})
    }
    const anim=el.animate(frames,{duration:speed*1500,iterations:Infinity})
    animations.push(anim)
  }
  list('.leaf').forEach((el,i)=>{
    el.innerHTML=leaf(i,[-4,0,6][i])
    el.style.setProperty('--vd-angle',['96deg','6deg','-11deg'][i])
  })
  list('.bubble').forEach(el=>el.innerHTML=sphere)
  list('.fireflies i').forEach(el=>{
    el.style.setProperty('--vd-speed',rand(5,13)+'s')
    el.style.setProperty('--vd-x',rand(-52,57)+'px')
    el.style.setProperty('--vd-y',rand(-49,48)+'px')
    el.style.setProperty('--vd-phase',rand(-12,0)+'s')
  })
  mast.classList.add('vd-ready')
  if(typeof mast.animate==='function'){
    list('.leaf').forEach(el=>drift(el,rand(8,13),rand(14,24),true))
    list('.bubble').forEach(el=>drift(el,rand(9,16),rand(17,29)))
    list('.vd-haze,.vd-river').forEach(el=>drift(el,rand(14,20),rand(23,41)))
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let visible=true,frame=0,last=0,time=0
  function update(now){
    if(now-last>105){
      time+=Math.min(now-last,150)*.00055
      last=now
      bend(time)
    }
    frame=requestAnimationFrame(update)
  }
  function refresh(){
    const pause=reduce.matches||document.hidden||!visible||!!document.querySelector('dialog[open]')
    mast.classList.toggle('vd-rest',pause)
    for(const anim of animations) {
      if(reduce.matches)anim.cancel()
      else if(pause)anim.pause()
      else anim.play()
    }
    if(pause){cancelAnimationFrame(frame);frame=0}
    else if(!frame){last=performance.now();frame=requestAnimationFrame(update)}
  }
  document.addEventListener('visibilitychange',refresh)
  const modal=document.querySelector('dialog')
  if(modal)new MutationObserver(refresh).observe(modal,{attributes:true,attributeFilter:['open']})
  reduce.addEventListener('change',refresh)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(mast)
  }
  refresh()
}
