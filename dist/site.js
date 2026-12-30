import { assetUrl } from './site-paths.js'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const modal=$('#modal'),body=$('#dialog-body'),menu=$('#more')
function setMenu(open){
  menu.hidden=!open
  all('.menu-open').forEach(b=>b.setAttribute('aria-expanded',String(open)))
}
function resetDialog(){
  document.dispatchEvent(new Event('reset-dialog'))
  body.replaceChildren()
}
window.showDialog=html=>{
  resetDialog()
  body.innerHTML=html
  modal.setAttribute('aria-label',body.querySelector('h2,h3')?.textContent||'Фестиваль')
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  modal.querySelector('.modal-close').focus({preventScroll:true})
}
window.closeDialog=()=>modal.close()
modal.addEventListener('close',()=>{if(!modal.open)resetDialog()})
document.addEventListener('click',async e=>{
  const el=e.target
  if(el.closest('.menu-open'))setMenu(menu.hidden)
  else setMenu(false)
  if(el===modal||el.closest('[data-close]')||el.closest('#dialog-body a[href^="#"]'))modal.close()
  if(el.closest('[data-privacy]'))window.showDialog('<h2>Персональные данные</h2><p>Формы на демонстрационном сайте готовят черновик на вашем устройстве. Он не передаётся организаторам. Скачанные файлы остаются на устройстве до удаления. Для знакомства с формой можно использовать пример заполнения.</p><br><p>Ответы в викторинах и квесте не передаются на сервер. Чат работает локально. Если вы включите ИИ, сервер получит только код выбранной темы. Переписка и результаты тестов останутся на устройстве. Браузер запоминает настройку уведомлений редакционного раздела. Отдельные правила обработки данных действуют на внешних сайтах и в сервисе размещения.</p>')
  const share=el.closest('[data-share]')
  if(share){
    const url=location.origin+(share.dataset.share||location.pathname)
    try{
      if(navigator.share){await navigator.share({title:share.closest('article')?.querySelector('h1,h2')?.textContent||document.title,url});return}
      await navigator.clipboard.writeText(url);share.textContent='Ссылка скопирована'
    }catch(err){
      if(err.name!=='AbortError')window.showDialog('<h2>Ссылка на статью</h2><input style="width:100%" readonly value="'+url+'">')
    }
  }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)})
const scene=$('#island')
if(scene&&!customElements.get('eclipse-sky'))import('./eclipse-sky.js')
if(scene)import('./atmosphere.js').then(({atmosphere})=>start(atmosphere))
function start(atmosphere){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const flies=$('.fireflies')
  for(let i=0;i<(matchMedia('(pointer: coarse)').matches?12:26);i++){
    const spark=document.createElement('i')
    spark.style.cssText='left:'+(44+Math.random()*56)+'%;top:'+(12+Math.random()*73)+'%;animation-delay:-'+(Math.random()*10)+'s;scale:'+(Math.random()*.61+.37)
    flies.append(spark)
  }
  atmosphere()
  const mast=$('.masthead')
  if(!reduce) mast.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return
    const rect=mast.getBoundingClientRect()
    mast.style.setProperty('--px',((e.clientX-rect.left)/rect.width-.5)*12+'px')
    mast.style.setProperty('--py',((e.clientY-rect.top)/rect.height-.5)*9+'px')
  })
  function tick(){
    const now=Date.now(),d=Math.floor((Date.parse('2027-08-13T09:00:00+03:00')-now)/1000)
    const t=$('#clock'),pad=n=>String(Math.floor(n)).padStart(2,'0')
    if(d<=0){
      $('.clock span').textContent=''
      t.textContent=now<Date.parse('2027-08-16T00:00:00+03:00')?'Фестиваль идёт!':'Сезон 2027 завершён'
      return
    }
    const days=Math.floor(d/86400), ending=(days%100>10&&days%100<15)?'дней':days%10===1?'день':(days%10>=2&&days%10<=4)?'дня':'дней'
    t.innerHTML='<b>'+days+'</b>'+ending+'<i>·</i><b>'+pad(d/3600%24)+'</b>ч<b>'+pad(d/60%60)+'</b>мин<b>'+pad(d%60)+'</b>с'
  }
  tick();setInterval(tick,1000)
  const zones=[
    [-10.7,-6.1,3.28,'Пройдите базовые измерения и обсудите со специалистом, какие показатели полезно отслеживать. Перечень доступных обследований уточняется.'],
    [9.3,-9.42,6.11,'Лекции о сне, питании и движении. Выберите тему в программе и подготовьте свой вопрос для обсуждения с экспертом.'],
    [-14.7,11.8,2.91,'Познакомьтесь с локальными продуктами и научитесь читать состав на упаковке. В витрине можно собрать подборку по региону и цели.'],
    [11.6,6.5,2.8,'Присоединитесь к группе на свежем воздухе. Возьмите воду и удобную обувь, выбирайте нагрузку в своём темпе.'],
    [14.17,1.33,2.49,'Узнайте, как представить инициативу своего города на конкурсе и описать результаты работы команды.']
  ]
  const pins=all('.marker'),motion=$('#motion'),model=$('.model'),poster=$('.model .poster'),film=$('.island-film')
  const mobile=matchMedia('(max-width: 740px), (pointer: coarse)').matches
  const videoPath=assetUrl(mobile?'assets/island-small.mp4':'assets/island.mp4')
  const duration=96, rate=15
  const norm=d=>(d%360+360)%360
  const src=d=>assetUrl('views/'+String(Math.round(norm(d)/10)*10%360).padStart(3,'0')+'.webp')
  const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
  let manual=reduce||!!navigator.connection?.saveData,visible=false,hidden=false,hovered=false
  let drag=null,resumeTimer,wait=false,tour=null,lastAngle=0,detail=null
  let retried=false,started=false,busy=false,failed=false,repairing=false,objectURL=''
  let pending=null,seeking=null,seekTimer,stillTimer,ignoreClickUntil=0
  film.defaultMuted=film.muted=film.playsInline=film.loop=true
  film.disableRemotePlayback=true
  const sky=$('eclipse-sky'),zoom=$('.focus-island'),guide=$('#guide')
  if(!reduce){
    model.classList.add('arrival')
    setTimeout(()=>model.classList.remove('arrival'),1600)
  }
  function zoomIsland(enlarge){
    mast.classList.toggle('enlarged',enlarge)
    zoom.setAttribute('aria-pressed',String(enlarge))
    zoom.setAttribute('aria-label',enlarge?'Уменьшить остров':'Приблизить остров')
    for(const el of all('main > :not(.masthead), footer, .guide-fab'))el.inert=enlarge
    position(lastAngle)
    zoom.focus({preventScroll:true})
  }
  document.addEventListener('click',e=>{
    if(mast.classList.contains('enlarged')&&e.target.closest('#modal a[href^="#"]'))zoomIsland(false)
  })
  zoom.addEventListener('click',()=>zoomIsland(!mast.classList.contains('enlarged')))
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&mast.classList.contains('enlarged')&&!modal.open)zoomIsland(false)
  })
  function position(deg){
    sky?.position?.(deg)
    const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    const radius=34/(model.clientWidth||680)
    const placed=[]
    pins.forEach((button,i)=>{
      const [x,z,y]=zones[i],depth=z*c-x*s
      let left=.5+(x*c+z*s)/51.6,top=.613-(y*Math.cos(.344)-depth*Math.sin(.344))/(51.6*.75)
      if(depth<0)top-=.06*Math.max(0,1-Math.abs(left-.5)*5)*Math.min(1,-depth/5)
      // Keep the action targets clear of the floating ECG, especially on phones.
      left=Math.min(left,.918-(.068+radius*.55)*Math.sqrt(Math.max(0,1-((top-.476)/.137)**2)))
      for(let count=0;count<8&&placed.some(p=>Math.hypot(p[0]-left,(p[1]-top)*.75)<radius);count++)top-=radius*.57
      placed.push([left,top])
      button.style.left=(left*100)+'%';button.style.top=(top*100)+'%'
    })
  }
  function display(seconds){
    seconds=Math.max(0,Math.min(duration,seconds))
    lastAngle=norm(seconds*360/duration)
    if(!tour){position(lastAngle);return}
    const part=Math.min(5,Math.floor(seconds*6/duration))
    tour.slider.value=seconds
    tour.time.textContent=clock(seconds)
    if(part!==tour.part){
      tour.part=part
      tour.head.textContent=part===0?'Остров фестиваля':pins[part-1].ariaLabel
      tour.body.textContent=part===0?'Пять площадок на ВДНХ. Лекции, тренировки и встречи с экспертами в одном парке.':zones[part-1][3]
    }
  }
  function sync(){
    if(failed||repairing||film.readyState<2||film.seeking||seeking!==null||pending!==null)return
    film.classList.add('ready')
    const image=tour?tour.poster:poster
    image.hidden=true
    display(film.currentTime)
  }
  function shouldPlay(){
    return !hidden&&!document.hidden&&(tour?!tour.pause:visible&&!manual&&!wait&&!drag&&!hovered&&!modal.open&&!guide?.open)
  }
  function controls(){
    motion.classList.toggle('stopped',manual)
    motion.setAttribute('aria-label',manual?'Включить вращение':'Приостановить вращение')
    if(tour){
      const label=tour.ended?'Повторить':tour.pause?'Продолжить':'Пауза'
      if(tour.play.ariaLabel!==label){
        tour.play.innerHTML=$(tour.pause?'#motion .play':'#motion .pause').innerHTML
        tour.play.setAttribute('aria-label',label)
      }
      tour.stage.classList.toggle('frozen',tour.pause)
    }
  }
  function loadFilm(){
    if(started||failed)return
    started=true
    film.preload='auto'
    film.src=videoPath
  }
  // Static fallback for disabled video. At most one image request at a time
  // and no perpetual redraw loop when a browser blocks autoplay.
  let queuedAngle=null,loadingStill=false
  const needStill=()=>failed||repairing||pending!==null&&film.readyState<1
  function still(d){
    queuedAngle=d
    if(loadingStill)return
    const next=()=>{
      if(queuedAngle===null||!needStill()){loadingStill=false;return}
      loadingStill=true
      const angle=Math.round(norm(queuedAngle)/10)*10%360
      queuedAngle=null
      const img=new Image(),view=tour
      img.onload=()=>{
        if(needStill()&&view===tour){
          const dest=tour?tour.poster:poster
          film.classList.remove('ready')
          dest.src=img.src;dest.hidden=false
          display(angle/360*duration)
        }
        next()
      }
      img.onerror=next
      img.src=src(angle)
    }
    next()
  }
  function fallback(){
    if(failed)return
    failed=true;repairing=false
    const d=(pending??seeking??lastAngle/360*duration)/duration*360
    pending=seeking=null
    film.pause()
    film.classList.remove('ready')
    film.removeAttribute('src');film.load()
    if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}
    still(d);schedule()
  }
  // Prefer native, range-based playback. Only hosts/proxies that reject
  // a requested seek need a local seekable copy. Retry once, never in a loop.
  async function repair(){
    if(failed||repairing)return
    if(objectURL){fallback();return}
    repairing=true
    pending=pending??seeking??lastAngle/360*duration
    seeking=null
    clearTimeout(seekTimer)
    film.pause()
    if(drag||manual)still(pending/duration*360)
    try{
      const res=await fetch(videoPath,{cache:'force-cache'})
      if(!res.ok)throw Error('mp4')
      const blob=await res.blob()
      objectURL=URL.createObjectURL(blob)
      film.preload='auto'
      film.src=objectURL
      repairing=false
      film.load()
    }catch{fallback()}
  }
  function flushSeek(){
    if(pending===null||seeking!==null||repairing||failed||film.readyState<1)return
    seeking=pending;pending=null
    if(!film.seeking&&Math.abs(film.currentTime-seeking)<.012){
      seeking=null;sync();return
    }
    try{
      film.currentTime=seeking
      clearTimeout(seekTimer)
      seekTimer=setTimeout(()=>{if(seeking!==null&&!hidden&&!document.hidden)repair()},4500)
    }catch{repair()}
  }
  function rotate(d){
    const angle=norm(d)
    if(failed){still(angle);return}
    loadFilm()
    pending=Math.min(duration-1/rate,Math.round(angle/360*duration*rate)/rate)
    if(needStill()&&(drag||manual))still(angle)
    flushSeek()
  }
  function seeked(){
    if(seeking===null){sync();return}
    clearTimeout(seekTimer)
    if(Math.abs(film.currentTime-seeking)>.35){repair();return}
    seeking=null
    if(pending!==null)flushSeek()
    else sync()
  }
  function schedule(){
    controls()
    clearTimeout(stillTimer)
    const on=shouldPlay()
    model.classList.toggle('cruising',on&&!tour)
    if(!on){film.pause();return}
    if(failed){
      stillTimer=setTimeout(()=>{
        if(!shouldPlay())return
        if(tour&&lastAngle>=350){finishTour();return}
        still(lastAngle+10);schedule()
      },duration*1000/36)
      return
    }
    if(repairing||busy||!film.paused)return
    loadFilm()
    busy=true
    film.play().then(()=>{
      if(!shouldPlay())film.pause()
    }).catch(e=>{
      if(repairing||failed)return
      if(e.name==='AbortError'&&!retried){
        retried=true
        if(shouldPlay()&&film.paused)setTimeout(schedule,150)
        return
      }
      if(e.name==='NotSupportedError'){repair();return}
      // Low Power Mode on iOS can require an explicit tap to play.
      if(tour)tour.pause=true
      else manual=true
      controls()
    }).finally(()=>{busy=false})
  }
  function finishTour(){
    if(!tour)return
    tour.pause=tour.ended=true
    display(duration);schedule()
  }
  film.addEventListener('error',repair)
  film.addEventListener('loadedmetadata',flushSeek)
  film.addEventListener('loadeddata',()=>{flushSeek();sync();schedule()})
  film.addEventListener('playing',()=>{retried=false;if(!shouldPlay())film.pause();else sync()})
  film.addEventListener('seeked',seeked)
  film.addEventListener('timeupdate',sync)
  film.addEventListener('ended',finishTour)
  function releaseDetail(){
    if(!detail)return
    detail.pause();detail.removeAttribute('src');detail.load();detail=null
  }
  function animateDetail(i){
    if(reduce||navigator.connection?.saveData)return
    const preview=body.querySelector('.zone-cover')
    const clip=document.createElement('video')
    detail=clip
    clip.className='zone-cover';clip.poster=preview.src
    clip.setAttribute('role','img');clip.setAttribute('aria-label',preview.alt)
    clip.playsInline=clip.defaultMuted=clip.muted=clip.loop=true
    clip.disablePictureInPicture=clip.disableRemotePlayback=true
    clip.src=assetUrl('assets/zone-'+i+'.mp4')
    preview.replaceWith(clip)
    clip.play().catch(()=>{if(detail===clip){releaseDetail();clip.replaceWith(preview)}})
  }
  position(0)
  function suspend(ms){
    clearTimeout(resumeTimer);wait=true;schedule()
    resumeTimer=setTimeout(()=>{wait=false;schedule()},ms)
  }
  window.addEventListener('resize',()=>position(lastAngle))
  function visibility(){
    if(detail){
      if(hidden||document.hidden||guide?.open)detail.pause()
      else detail.play().catch(()=>{})
    }
    if(!hidden&&!document.hidden&&seeking!==null&&!film.seeking)seeked()
    schedule()
  }
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('pagehide',()=>{hidden=true;visibility()})
  window.addEventListener('pageshow',()=>{hidden=false;visibility()})
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(scene)
  }else{visible=true;schedule()}
  if(guide)new MutationObserver(visibility).observe(guide,{attributes:true,attributeFilter:['open']})
  new MutationObserver(schedule).observe(modal,{attributes:true,attributeFilter:['open']})
  motion.onclick=()=>{manual=!manual;wait=false;hovered=false;schedule()}
  motion.disabled=false
  $('.island-ui .tour').disabled=false
  function bindDrag(surface){
    surface.onpointerdown=e=>{
      if(e.button!==0||e.isPrimary===false||drag)return
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:lastAngle,width:surface.clientWidth,moved:false,source:surface}
      hovered=false
      if(!e.target.closest('button')&&surface.hasPointerCapture?.(e.pointerId)===false)surface.setPointerCapture(e.pointerId)
      schedule()
    }
    surface.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId||surface!==drag.source)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(!drag.moved){
        if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy))return
        drag.moved=true
        if(tour){tour.ended=false;controls()}
        surface.setPointerCapture(e.pointerId)
      }
      rotate(drag.start+dx*172/drag.width)
    }
    const finish=e=>{
      if(!drag||drag.id!==e.pointerId||drag.source!==surface||e.type==='lostpointercapture'&&e.target!==surface)return
      const moved=drag.moved
      drag=null
      if(moved)ignoreClickUntil=performance.now()+350
      if(moved&&!tour)suspend(3200)
      else schedule()
    }
    surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=finish
    surface.addEventListener('click',e=>{
      if(performance.now()<ignoreClickUntil&&e.detail){e.preventDefault();e.stopPropagation()}
    },true)
  }
  bindDrag(model)
  model.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();suspend(3200);rotate(lastAngle+(e.key==='ArrowRight'?10:-10))
    }
  }
  for(const button of pins){
    button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag){hovered=true;schedule()}}
    button.onpointerleave=button.onblur=()=>{hovered=false;schedule()}
  }
  let focusTimer
  function focusZone(i){
    const [x,z]=zones[i]
    const start=lastAngle,end=-Math.atan2(x,z)*180/Math.PI
    const delta=norm(end-start+180)-180
    // Coalesce seeks. No animation loop while the video decoder is busy.
    suspend(780)
    const t0=performance.now()
    const frame=()=>{
      const u=Math.min(1,(performance.now()-t0)/520)
      if(drag||modal.open||guide?.open||hidden||document.hidden)return
      if(u===1||seeking===null)rotate(start+delta*u*u*(3-2*u))
      if(u===1)openArea(i)
      else focusTimer=setTimeout(frame,75)
    }
    clearTimeout(focusTimer)
    if(reduce||failed||mobile||navigator.connection?.saveData){rotate(end);openArea(i)}
    else frame()
  }
  function openArea(i){
    hovered=false
    const title=pins[i].ariaLabel
    window.showDialog('<div class="eyebrow">Площадка фестиваля</div><h2>'+title+'</h2><img class="zone-cover" src="'+assetUrl('assets/zone-'+i+'.webp')+'" alt="'+title+' на макете фестиваля"><p class="area-desc">'+zones[i][3]+'</p><div class="biz-actions"><a class="btn btn-dark" href="#program" data-filter-zone="'+i+'">События площадки</a>'+(i===4?'<a class="btn btn-light" href="#competition">О конкурсе</a>':'<button class="btn btn-light" data-register="visitor">Иду на фестиваль</button>')+'</div>')
    animateDetail(i)
  }
  function filterProgram(i){
    if(mast.classList.contains('enlarged'))zoomIsland(false)
    const select=$('#program [data-filter=venue]'),day=all('#program .prg-item').find(el=>el.dataset.venue.toLowerCase()===pins[i].ariaLabel.toLowerCase())
    $('#program [data-filter=track]').value=''
    select.value=day?.dataset.venue||''
    if(day)$('#program button[data-day="'+day.dataset.date+'"]').click()
    select.dispatchEvent(new Event('change'))
  }
  function moveFilm(stage){
    // The same video element serves the hero and the tour. No second decoder.
    film.pause()
    film.classList.remove('ready')
    stage.querySelector('.poster').after(film)
    film.loop=!tour
  }
  function backup(){
    releaseDetail()
    if(!tour)return
    const prev=tour.before
    drag=null
    tour=null
    moveFilm(model)
    poster.hidden=false
    position(prev);rotate(prev);suspend(750)
  }
  document.addEventListener('reset-dialog',backup)
  function openTour(){
    const before=lastAngle
    hovered=false;drag=null
    window.showDialog('<div class="tour-screen"><div class="tour-stage"><img class="poster" alt="" src="'+assetUrl('assets/hero.webp')+'"></div><div class="eyebrow">Здорово на все 100! · 2027</div><h2>Остров фестиваля</h2><p></p><div class="tour-controls"><button aria-label="Пауза">'+$('#motion .pause').innerHTML+'</button><time>0:00</time><input type="range" min="0" max="'+duration+'" step="0.05" value="0" aria-label="Ход тура">'+clock(duration)+'</div></div>')
    const stage=$('.tour-stage')
    stage.append($('.model .island-badge').cloneNode(true))
    stage.insertAdjacentHTML('beforeend',$('.model .vd-heart').outerHTML.replaceAll('vh-','tour-heart-'))
    tour={stage,poster:$('.tour-stage .poster'),before,head:$('.tour-screen h2'),body:$('.tour-screen p'),play:$('.tour-controls button'),time:$('.tour-controls time'),slider:$('.tour-controls input'),pause:false,ended:false,part:-1}
    moveFilm(stage)
    bindDrag(stage)
    tour.play.onclick=()=>{
      if(tour.ended){tour.ended=false;rotate(0)}
      tour.pause=!tour.pause
      schedule()
    }
    tour.slider.oninput=()=>{
      tour.ended=false
      const seconds=Math.min(duration-1/rate,Number(tour.slider.value))
      display(seconds);rotate(seconds/duration*360);controls()
    }
    display(0);rotate(0);schedule()
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-area],[data-zone],[data-filter-zone],[data-tour],[data-scene]')
    if(!el)return
    const d=el.dataset
    if(d.area!=null)openArea(+d.area)
    if(d.zone!=null)focusZone(+d.zone)
    if(d.filterZone!=null)filterProgram(+d.filterZone)
    if(d.tour!=null)openTour()
    if(d.scene!=null)window.showDialog('<h2>'+el.innerText+'</h2><div class="view360"><img alt="" src="'+el.querySelector('img').src+'"></div><button class="btn btn-dark" data-tour>Смотреть тур</button>')
  })
}
