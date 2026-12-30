import { assetUrl, siteRoot, siteUrl } from './site-paths.js'
// Visitor responses stay in the current dialog and are never posted.
const image = name => assetUrl('assets/pulse-' + name + '.webp')
const btn = (label, attrs, variant = 'dark') => `<button type="button" class="btn btn-${variant}" ${attrs}>${label}</button>`
const source = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
const pick = (el, selector) => el.querySelector(selector)
const all = (el, selector) => [...el.querySelectorAll(selector)]
const fit = (area, selector) => {
  const focus = pick(area,selector)
  if (focus) {
    focus.focus({preventScroll:true})
    focus.scrollIntoView({block:'nearest'})
  }
}

function launch(content) {
  window.showDialog(`<div class="pulse-dialog">${content}</div>`)
  return pick(document, '.pulse-dialog')
}

const paths = [
  ['Открытые тренировки','Спросите у тренера, как приспособить упражнения к вашему уровню подготовки.'],
  ['Экомаркет регионов','Сравните состав двух продуктов и выберите один для домашнего меню.'],
  ['Лекторий долголетия','Узнайте, как вписать отдых и восстановление в рабочий день.'],
  ['Зона бесплатных чекапов','Уточните, какие показатели можно проверить и как понимать результат.'],
  ['Стенд Конкурса проектов','Познакомьтесь с командами и найдите интересную инициативу для вашего города.']
]
const habitQuestions = [
  'Сколько дней за последнюю неделю вы гуляли, занимались спортом или танцевали?',
  'Как часто за эту неделю вы добавляли к еде овощи или фрукты?',
  'Сколько дней на этой неделе вы просыпались отдохнувшими?',
  'Как часто на этой неделе у вас было время для общения с близкими?',
  'Чего вам хочется от дня на фестивале?'
]
const frequency = ['Ни разу', '1–2 дня', '3–5 дней', '6–7 дней']
const goals = ['Попробовать тренировку', 'Найти идеи для меню', 'Узнать больше о долголетии', 'Проверить показатели здоровья', 'Познакомиться с авторами проектов']

function pointsAndPath(answers) {
  const habits = answers.slice(0,4)
  const score = habits.reduce((total,answer) => total + [0,10,18,25][answer],0)
  const order = habits.map((v,i) => i).sort((a,b) => habits[a]-habits[b])
  const stops = [...new Set([answers[4], ...order.map(i => [0,1,2,4][i]),3])].slice(0,3)
  return { score, stops }
}
function meter(title,n,count) {
  return `<div class="pulse-step"><span>${title}</span><span>${n+1} / ${count}</span></div>
    <div class="pulse-meter" aria-hidden="true">${Array.from({length:count},(_,i)=>`<i class="${i<=n?'done':''}"></i>`).join('')}</div>`
}
function answersHTML(choices,previous=-1) {
  return `<div class="pulse-choices">${choices.map((option,index) =>
    `<button type="button" data-pick="${index}" class="pulse-option${previous===index?' previous':''}">${option}<span></span></button>`).join('')}</div>`
}
function edit(area,html) {
  area.innerHTML = html
  for (let parent=area.parentElement;parent && parent!==document.body;parent=parent.parentElement) {
    if (parent.scrollTop) parent.scrollTop=0
  }
  pick(area,'h2')?.focus({preventScroll:true})
}
function focusSchedule(id) {
  const root = pick(document, '#program')
  if(!root) return
  const venue = pick(root, 'select[data-filter="venue"]')
  if(!venue) return
  const title = paths[id]?.[0]
  const rows = all(root,'.prg-item').filter(el=>el.dataset.venue===title)
  const selected = pick(root,'[data-day][aria-pressed="true"]')?.dataset.day
  const row = rows.find(el=>el.dataset.date===selected) || rows[0]
  all(root,'select[data-filter]').forEach(el=>el.value='')
  if(row) {
    venue.value=title
    all(root,'[data-day]').find(el=>el.dataset.day===row.dataset.date)?.click()
  }
  venue.dispatchEvent(new Event('change',{bubbles:true}))
}
function energy() {
  const area = launch('')
  const answers = []
  let n=0
  function render() {
    edit(area, `${meter('Индекс энергии и роста до 100 лет',n,5)}
      <h2 tabindex="-1">${habitQuestions[n]}</h2>
      ${answersHTML(n===4?goals:frequency,answers[n])}
      <div class="pulse-actions">${n ? btn('Назад','data-previous','light'):''}
        <small>Ответы останутся на вашем устройстве до закрытия квеста.</small>
      </div>`)
    all(area,'[data-pick]').forEach(b=>b.onclick = () => {
      answers[n++]=Number(b.dataset.pick)
      if(n===5) finish()
      else render()
    })
    const previous=pick(area,'[data-previous]')
    if(previous) previous.onclick=()=>{ n--; render() }
  }
  function finish(){
    const {score,stops}=pointsAndPath(answers)
    const habits=answers.slice(0,4)
    const index=habits.indexOf(Math.min(...habits))
    const note=habits[index]===3?'На этой неделе все четыре привычки были регулярными. Для нового опыта начните с занятия, которое раньше не пробовали.':[
      'Если в будни мало движения, начните с прогулки между павильонами и короткой разминки с тренером.',
      'Чтобы добавить разнообразия в меню, выберите на экомаркете один новый сезонный овощ и узнайте, как его готовят.',
      'Если утром не всегда хватает сил, загляните в лекторий. Подготовьте вопрос о режиме сна и вечерних привычках.',
      'Вы отметили, что времени с близкими было немного. Предложите им выбрать вместе прогулку или семейную зарядку.'
    ][index]
    const interest=['movement','nutrition','sleep','checkups','contest'][answers[4]]
    edit(area, `<div class="pulse-step">Индекс энергии</div>
      <div class="pulse-result"><strong>${score}</strong><span>из 100</span></div>
      <h2 tabindex="-1">Ваш маршрут по ВДНХ</h2>
      <p class="personal-note">${note}</p>
      <button class="btn btn-light" data-guide="energy" data-interest="${interest}">Подобрать события с гидом ↗</button>
      <ol class="pulse-route">${stops.map(id=>`<li><b><a href="#program" data-stop="${id}">${paths[id][0]}</a></b>${paths[id][1]}</li>`).join('')}</ol>
      <small>За каждую из четырёх привычек можно получить до 25 баллов. Ваша цель определяет первую остановку. Игровой индекс не оценивает здоровье и не предсказывает продолжительность жизни.</small>
      <div class="passport"><h3>Паспорт долгожителя ВДНХ</h3>
        <p>Оставьте поле пустым или придумайте псевдоним. Он появится только на вашей карточке.</p>
        <label>Псевдоним <input type="text" data-nickname placeholder="Гость фестиваля" maxlength="22" autocomplete="off" spellcheck="false"></label>
        <button class="btn neon" type="button" data-passport>Скачать паспорт в PNG ↓</button>
        <p role="status"></p></div>
      <div class="pulse-actions">${btn('Скачать маршрут','data-save')}<a class="btn btn-light" href="#program">К программе</a></div>
      <button class="pulse-reset" type="button">Пройти заново</button>`)
    pick(area,'.pulse-reset').onclick=()=>{ answers.length=0; n=0; render() }
    all(area,'a[href="#program"]').forEach(link=>link.onclick=()=>{
      window.closeDialog()
      focusSchedule(link.dataset.stop)
    })
    pick(area,'[data-passport]').onclick=async event=>{
      const button=event.currentTarget,name=pick(area,'[data-nickname]').value.trim()
      const feedback=pick(area,'.passport [role=status]')
      if(name&&!/^[\p{L}][\p{L}-]{0,21}$/u.test(name)){
        feedback.textContent='Введите одно слово буквами, без пробелов и цифр.'
        return
      }
      button.disabled=true
      feedback.textContent='Готовим карточку…'
      try{
        const {downloadPassport}=await import('./passport.js')
        await downloadPassport(name,stops.map(i=>paths[i]))
        feedback.textContent='Паспорт готов. На телефоне проверьте папку загрузок.'
      }catch{feedback.textContent='Карточку создать не удалось. Можно скачать текстовый маршрут ниже.'}
      finally{button.disabled=false}
    }
    pick(area,'[data-save]').onclick=()=>{
      const note = ['Здорово на все 100!', '13–15 августа 2027, Москва, ВДНХ, павильон № 55', '',
        ...stops.map((id,i)=>(i+1)+'. '+paths[id].join('\n')), '', 'Программа фестиваля', siteUrl('#program')].join('\n\n')
      const url = URL.createObjectURL(new Blob(['\uFEFF'+note], {type:'text/plain;charset=utf-8'}))
      const link = document.createElement('a')
      link.href=url
      link.download='marshrut-vdnh-2027.txt'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
    }
  }
  render()
}

const quizzes = {
  eco:{
    title:'Эко-детектив',
    source:source('https://ecounion.ru/', 'Реестр и стандарты Экологического союза'),
    tasks:[
      ['На флаконе нарисован зелёный лист. Что проверить в первую очередь?',
        ['Сколько оттенков зелёного на упаковке','Есть ли у маркировки стандарт и запись в реестре','Похож ли лист на настоящий'],1,
        'Производитель может выбрать любой рисунок. Для независимой маркировки можно найти критерии оценки и проверить сертификат конкретного продукта.'],
      ['Производитель обещает «на 30% меньше пластика». Какой вопрос поможет проверить обещание?',
        ['С какой упаковкой и при каком объёме сравнивают?','Есть ли на фото лес?','Сколько стоит товар?'],0,
        'Для честного сравнения нужны прежняя масса упаковки, нынешняя масса и одинаковое количество продукта.'],
      ['В креме есть натуральное масло. Что следует из этого факта?',
        ['Весь состав натуральный','Средство подходит каждому','Для оценки состава нужно прочитать весь список ингредиентов'],2,
        'Один компонент не описывает остальные. Даже вещества растительного происхождения могут вызывать индивидуальную реакцию.'],
      ['На банке указано «перерабатывается». Что поможет сдать её в вашем городе?',
        ['Цена упаковки','Код материала и правила местного пункта приёма','Цвет крышки'],1,
        'Возможность переработки материала и его приём в конкретном пункте — разные вопросы. Проверьте требования для банки и крышки отдельно.'],
      ['Что больше похоже на гринвошинг?',
        ['Указание массы переработанного сырья с методикой расчёта','Ссылка на независимую проверку','«Абсолютно безопасно для планеты» без объяснений'],2,
        'Гринвошинг создаёт впечатление экологичности без достаточных подтверждений. Ищите конкретный показатель, границы оценки и источник данных.']
    ]
  },
  blitz:{
    title:'Блиц о научном омоложении',
    source:source('https://www.nia.nih.gov/health/healthy-aging/what-do-we-know-about-healthy-aging','Обзор Национального института старения США'),
    tasks:[
      ['Если вещество продлило жизнь мышам, доказан ли такой же эффект у людей?',
        ['Да, если эффект был сильным','Нет, нужны исследования с участием людей'],1,
        'Эксперимент даёт основание изучить гипотезу. Переносить результат на людей без проверки эффективности и безопасности нельзя.'],
      ['Что помогает оценить эффект нового метода?',
        ['Сравнение с контрольной группой','Один восторженный отзыв'],0,
        'Группа сравнения помогает понять, что могло измениться и без самого метода. Также важны размер выборки и распределение участников по группам.'],
      ['Тест показал снижение биологического возраста. Означает ли это, что человек проживёт дольше?',
        ['Да, ровно на указанное число лет','Такого вывода сделать нельзя'],1,
        'Модель оценивает набор признаков. Изменение индекса само по себе не показывает, сколько лет проживёт конкретный человек.'],
      ['Что следует искать в отчёте помимо пользы?',
        ['Рейтинг популярности метода','Данные о нежелательных явлениях и сроке наблюдения'],1,
        'Чтобы судить о применимости результата, важно узнать, кого включили в исследование, как долго наблюдали и какие риски обнаружили.']
    ]
  }
}
function quiz(key) {
  const {title,source:reference,tasks}=quizzes[key]
  let n=0,score=0
  const area=launch('')
  function render() {
    const [question,options,correct,explanation]=tasks[n]
    edit(area, `${meter(title,n,tasks.length)}<h2 tabindex="-1">${question}</h2>${answersHTML(options)}<div class="pulse-feedback" aria-live="polite"></div>`)
    if(key==='eco')area.insertAdjacentHTML('beforeend','<button type="button" data-guide="eco" class="pulse-reset">Разобрать состав с гидом ↗</button>')
    const choices=all(area,'[data-pick]')
    for (const b of choices) b.onclick=()=>{
      const hit=Number(b.dataset.pick)===correct
      if (hit) score++
      choices.forEach((option,i)=>{
        option.disabled=true
        if(i===correct) option.classList.add('correct')
        else if(option===b) option.classList.add('mistake')
      })
      pick(area,'.pulse-feedback').innerHTML=`<div><b>${hit?'Верно!':'Разберём ответ'}</b><p>${explanation}</p></div>
        ${btn(n===tasks.length-1?'Показать результат':'Следующий вопрос','data-next')}`
      pick(area,'[data-next]').onclick=()=>{
        if(++n===tasks.length) finish()
        else render()
      }
      fit(area,'[data-next]')
    }
  }
  function finish() {
    edit(area,`<div class="pulse-step">${title}</div><div class="pulse-result"><strong>${score}</strong><span>из ${tasks.length}</span></div>
      <h2 tabindex="-1">${score===tasks.length?'Все ответы верны!':'Викторина завершена'}</h2>
      <p>${key==='eco'?'На экомаркете попробуйте найти независимую маркировку и проверить, на какой товар выдан сертификат.':'Загляните в лекторий долголетия и спросите, как специалисты оценивают данные о новых методах.'}</p>
      <p>${reference}</p>${key==='eco'?'<button type="button" data-guide="eco" class="btn btn-dark">Разобрать свой состав с гидом</button>':''}<div class="pulse-actions">${btn('Пройти ещё раз','data-again')}${btn(key==='eco'?'В эковитрину':'Открыть тарелку','data-follow','light')}</div>`)
    pick(area,'[data-again]').onclick=()=>{ n=score=0; render() }
    pick(area,'[data-follow]').onclick=()=>{ if(key==='eco') market(area); else plate(area) }
  }
  render()
}

const mealParts = [
  ['plate','Овощи и фрукты','Половина тарелки','Меняйте цвета и виды овощей. Пищевые волокна служат пищей для части микроорганизмов кишечника.','Запечённая морковь, зелень и ягоды'],
  ['fish','Белок','Четверть тарелки','Рыба, фасоль и чечевица дают белок. Он нужен для обновления тканей. Бобовые добавят к блюду ещё и клетчатку.','Филе рыбы или тушёная фасоль'],
  ['rice','Злаки','Четверть тарелки','В цельном зерне сохраняются оболочки и зародыш. Вместе с углеводами вы получаете пищевые волокна и витамины группы B.','Бурый рис или гречневая крупа'],
  ['oil','Жиры','Добавка к блюду','Растительные масла, орехи и семена служат источниками ненасыщенных жиров. Масло можно использовать как заправку.','Оливковое масло с лимоном']
]
function plate(area=launch('')) {
  edit(area,`<div class="pulse-step">Питание долгожителей</div><h2 tabindex="-1">Что положить на тарелку?</h2>
    <p>Выберите часть тарелки или заправку в центре.</p>
    <div class="pulse-plate" role="group" aria-label="Группы продуктов">${mealParts.map(([pic,label],i)=>`<button type="button" data-food="${i}" style="background-image:url('${image(pic)}')"><span>${label}</span></button>`).join('')}</div>
    <div class="pulse-nutrition" aria-live="polite"></div>
    <details><summary>Зачем микробиому разные продукты?</summary><p>Разные виды бактерий используют разные пищевые волокна. Чередуйте привычные источники клетчатки, например овощи, крупы и бобовые. Подробнее о связи рациона и микробиома рассказывает ${source('https://nutritionsource.hsph.harvard.edu/microbiome/','Гарвардская школа общественного здравоохранения')}.</p></details>
    <details><summary>Что такое геропротекторы?</summary><p>Так называют вещества, которые изучают в связи с замедлением процессов старения. Эффект в лаборатории не гарантирует долголетия у людей. Ни один продукт на тарелке не обещает омоложения.</p></details>
    <small>Ориентир для составления рациона по материалам ${source('https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/','The Nutrition Source')}. Индивидуальные ограничения обсудите с врачом.</small>`)
  const buttons=all(area,'[data-food]')
  buttons.forEach((b,index)=>b.onclick=()=>{
    buttons.forEach(node=>node.setAttribute('aria-pressed',String(node===b)))
    const [,name,share,details,example]=mealParts[index]
    pick(area,'.pulse-nutrition').innerHTML=`<b>${name} · ${share}</b><p>${details}</p><small>${example}</small>`
  })
  buttons[0].click()
}

const localGoods=[
  ['berry','Лесная черника','Республика Карелия',['Больше клетчатки','Разнообразить завтрак'],'Добавьте ягоды в несладкий йогурт. У замороженной черники проверьте состав и следуйте инструкции по обработке.'],
  ['honey','Липовый мёд','Республика Башкортостан',['Разнообразить завтрак'],'Небольшая порция придаст вкус каше. Сахара мёда входят в число свободных сахаров. Мёд нельзя давать детям до года.'],
  ['rice','Бурый рис','Краснодарский край',['Больше клетчатки','Новый гарнир'],'Подайте рис с фасолью и зеленью. Проверьте, что на упаковке указано цельное зерно.'],
  ['tea','Иван-чай','Республика Алтай',['Напиток без сахара'],'Для тёплого напитка используйте листья кипрея по инструкции на упаковке. Проверьте, какие ещё травы входят в сбор.'],
  ['apple','Садовая земляника','Краснодарский край',['Больше клетчатки','Разнообразить завтрак'],'В сезон добавьте свежие ягоды к овсянке. Тщательно промойте их перед едой.'],
  ['tea','Чёрный чай','Краснодарский край',['Напиток без сахара'],'Попробуйте настой без сиропа с долькой лимона. Чёрный чай содержит кофеин.']
]
function market(area=launch('')) {
  const options=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b,'ru')).map(v=>`<option>${v}</option>`).join('')
  edit(area,`<div class="pulse-step">Эковитрина</div><h2 tabindex="-1">Природная аптека и экотовары регионов России</h2>
    <p>Выберите продукты для своего меню. Откройте карточку, чтобы узнать, с чем их сочетать.</p>
    <div class="pulse-filters">
      <label>Регион<select><option value="">Все регионы</option>${options(localGoods.map(item=>item[2]))}</select></label>
      <label>Цель<select><option value="">Все цели</option>${options(localGoods.flatMap(item=>item[3]))}</select></label>
    </div>
    <div class="pulse-filter-status"><span role="status"></span><button type="button" class="pulse-reset">Сбросить фильтры</button></div>
    <div class="pulse-products"></div><small>Примеры региональных продуктов для знакомства с рационом. Проверяйте состав и маркировку у производителя. Материал не содержит лечебных назначений.</small>`)
  const [region,goal]=all(area,'select')
  const reset=pick(area,'.pulse-reset')
  function filter(){
    const subset=localGoods.filter(([, ,r,goals])=>(!region.value||region.value===r)&&(!goal.value||goals.includes(goal.value)))
    reset.disabled=!region.value&&!goal.value
    pick(area,'[role="status"]').textContent='Подходит '+subset.length+' из '+localGoods.length
    pick(area,'.pulse-products').innerHTML=subset.map(([pic,name,r,,tip])=>`<details>
      <summary><img src="${image(pic)}" alt="" width="54" height="54"><span><b>${name}</b><small>${r}</small></span></summary><p>${tip}</p></details>`).join('')||'<p>В этой подборке совпадений нет. Выберите другой регион или цель.</p>'
  }
  reset.onclick=()=>{region.value=goal.value='';filter()}
  region.onchange=goal.onchange=filter
  filter()
}

const modules={energy,eco:()=>quiz('eco'),blitz:()=>quiz('blitz'),plate,market}
function start(key) {
  if(Object.hasOwn(modules,key)) modules[key]()
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-energy],[data-activity]')
  if (!b) return
  event.preventDefault()
  start(b.hasAttribute('data-energy')?'energy':b.dataset.activity)
})
const activity=new URLSearchParams(location.search).get('activity')
if (activity && document.querySelector('#games')) {
  const openRequested=()=>{ if(typeof window.showDialog==='function') start(activity) }
  if (document.readyState!=='loading' && typeof window.showDialog==='function') openRequested()
  else window.addEventListener('DOMContentLoaded', openRequested, {once:true})
}

function newsFeed(root) {
  const channels=all(root,'[data-channel]')
  const stories=all(root,'.pulse-story')
  const feed=pick(root,'.pulse-feed')
  const more=pick(root,'.pulse-more')
  const toggle=pick(root,'.pulse-switch')
  const toast=pick(root,'.pulse-toast')
  let timer,expanded=false,channel='0',enabled=true,visible=false,notified=false
  try {
    enabled=localStorage.getItem('pulse.notifications')!=='off'
    notified=sessionStorage.getItem('pulse.seen')==='yes'
  } catch {}
  toggle.setAttribute('aria-checked', String(enabled))
  function hide() {
    clearTimeout(timer)
    toast.hidden=true
  }
  function show() {
    if(!enabled || !visible || document.hidden || document.querySelector('dialog[open]')) return
    notified=true
    try {sessionStorage.setItem('pulse.seen','yes')} catch {}
    toast.hidden=false
    clearTimeout(timer)
    timer=setTimeout(()=>{ if(!toast.contains(document.activeElement)) hide() },7000)
  }
  pick(toast,'button').onclick=hide
  toggle.onclick=()=>{
    enabled=!enabled
    toggle.setAttribute('aria-checked',String(enabled))
    try {localStorage.setItem('pulse.notifications',enabled?'on':'off')} catch {}
    hide()
    if(enabled) show()
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(!visible) hide()
      else if(enabled && !notified) timer=setTimeout(show,4200)
    },{rootMargin:'-20% 0px -20% 0px'}).observe(feed)
  } else visible=true

  function render(){
    hide()
    const matches=stories.filter(item=>channel==='0'||item.dataset.stream===channel)
    channels.forEach(b=>{
      const active=b.dataset.channel===channel
      b.classList.toggle('active',active)
      b.setAttribute('aria-pressed',String(active))
    })
    feed.classList.toggle('pulse-single',matches.length===1)
    feed.classList.toggle('pulse-expanded',expanded)
    stories.forEach(story=>{
      const index=matches.indexOf(story)
      story.hidden=index<0||(!expanded && index>=4)
      story.classList.toggle('pulse-main',index===0)
    })
    more.hidden=matches.length<=4
    more.setAttribute('aria-expanded',String(expanded))
    more.textContent=expanded?'Свернуть подборку':'Все материалы'
  }
  channels.forEach(b=>b.onclick=()=>{
    channel=b.dataset.channel
    expanded=false
    render()
    b.scrollIntoView({block:'nearest',inline:'nearest'})
  })
  more.onclick=()=>{
    expanded=!expanded
    render()
    if (!expanded) pick(root,'.pulse-channels').scrollIntoView({block:'center'})
    else {
      const next=all(feed,'.pulse-story:not([hidden])')[4]
      pick(next,'a').focus({preventScroll:true})
      next.scrollIntoView({block:'nearest'})
    }
  }
}
const news=pick(document,'#news')
if(news && pick(news,'.pulse-feed')) newsFeed(news)

// Keep the permanent, indexable link and native "open in new tab". A normal
// click reads the same article in context without losing the feed filters.
let reading
document.addEventListener('click',async event=>{
  const a=event.target.closest('.pulse-story a,.pulse-toast a')
  if(!a || event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
  const url=new URL(a.href)
  if(url.origin!==siteRoot.origin||!url.pathname.startsWith(siteRoot.pathname))return
  const articlePath=url.pathname.slice(siteRoot.pathname.length)
  if(!/^news\/[a-z0-9_-]+\/$/.test(articlePath))return
  event.preventDefault()
  reading?.abort()
  const request=new AbortController()
  reading=request
  const timer=setTimeout(()=>request.abort(),6000)
  a.setAttribute('aria-busy','true')
  try{
    const response=await fetch(url,{signal:request.signal,redirect:'error',credentials:'omit'})
    if(!response.ok)throw Error()
    const doc=new DOMParser().parseFromString(await response.text(),'text/html')
    const article=doc.querySelector('main article.article')
    if(!article)throw Error()
    if(request!==reading||document.querySelector('dialog[open]'))return
    article.className='article reading-panel'
    article.querySelector('.back')?.remove()
    const title=article.querySelector('h1'),heading=document.createElement('h2')
    heading.textContent=title.textContent
    title.replaceWith(heading)
    const share=article.querySelector('[data-share]')
    if(share)share.dataset.share=url.pathname
    const permalink=article.querySelector('.article-bottom a')
    if(permalink){permalink.href=url.href;permalink.textContent='Открыть страницу ↗'}
    window.showDialog(article.outerHTML)
  }catch{
    if(reading===request&&!document.querySelector('dialog[open]'))location.assign(url.href)
  }finally{
    clearTimeout(timer);a.removeAttribute('aria-busy')
    if(reading===request)reading=null
  }
})
