const routes=[
  ['Шаттл','M238 386 C240 350 209 335 243 306 C267 284 376 298 468 317 L476 296',
    '«Северная петля»','В проекте маршрута шаттл отправляется от Главного входа каждые 15 минут с 09:00 до 20:00. Выходите у площади Промышленности и идите к павильону № 55. Перед поездкой уточните работу шаттла.'],
  ['Пешком','M238 386 Q265 369 312 365 C410 358 407 330 387 316 Q423 307 468 317 L476 296',
    'Прогулка от арки','От арки Главного входа пройдите по Центральной аллее мимо фонтанов к площади Промышленности. У ракеты «Восток» ориентируйтесь по указателям павильона № 55. Заложите на прогулку около 15–20 минут.']
]
function route(){
  window.showDialog(`<div class="travel-dialog"><div class="eyebrow">Как добраться · ВДНХ</div>
    <h2>От арки до ракеты</h2>
    <div class="route-options" role="group" aria-label="Выбор маршрута"><button>Шаттл</button><button>Пешком</button></div>
    <div class="travel-stage"><img src="/assets/hero.webp" alt="Условная схема движения от арки к павильону № 55">
      <svg viewBox="0 0 640 480" aria-hidden="true" fill="none" stroke-linecap="round">
        <path stroke="#006741" stroke-width="9"/><path stroke="#dfff6b" stroke-width="4" stroke-dasharray="8 6"/>
        <g stroke="white" stroke-width="3" fill="#025537"><circle cx="238" cy="386" r="8"/><circle cx="476" cy="296" r="8"/></g>
        <circle class="route-runner" r="6.5" fill="white" stroke="#34ad35" stroke-width="4" />
      </svg>
    </div><div aria-live="polite" class="route-summary"><h3></h3><p></p></div>
    <small>Схема на макете условная. Часы работы и остановки предварительные.</small>
    <a class="btn btn-dark" target="_blank" rel="noopener noreferrer" href="https://yandex.ru/maps/?text=Москва+ВДНХ+павильон+55+Электрификация">Павильон на Яндекс Картах ↗</a>
    </div>`)
  const box=document.querySelector('.travel-dialog')
  const buttons=box.querySelectorAll('.route-options button')
  function show(i){
    const [,path,title,info]=routes[i]
    box.querySelectorAll('path').forEach(el=>el.setAttribute('d',path))
    box.querySelector('.route-runner').style.offsetPath='path("'+path+'")'
    box.querySelector('h3').textContent=title
    box.querySelector('.route-summary p').textContent=info
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'))
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i))
  show(0)
}
const note=document.createElement('div')
note.className='travel-toast';note.role='status'
document.body.append(note)
let hide
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-route]'))route()
  if(e.target.closest('[data-copy-promo]')){
    try{
      await navigator.clipboard.writeText('ZDOROVO20')
      note.textContent='Промокод ZDOROVO20 скопирован. Скидка пока не подтверждена.'
      clearTimeout(hide)
      hide=setTimeout(()=>note.textContent='',4100)
    }catch{
      window.showDialog('<h2>Промокод на проживание</h2><p>Скопируйте код вручную. Скидка пока не подтверждена.</p><input class="travel-code" aria-label="Промокод" readonly value="ZDOROVO20">')
      document.querySelector('.travel-code').select()
    }
  }
})
