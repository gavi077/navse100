import {existsSync,readFileSync} from 'node:fs'
function registry(name, fallback) {
  const file=new URL('./data/'+name+'.json',import.meta.url)
  return existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : fallback
}
// The public page is rendered at build time. Only approved winners may enter its HTML.
export const packages = registry('packages',[
  {
    id:'stage', role:'partner', icon:'talk', label:'Партнёр программы', title:'Проведите занятие с экспертом',
    audience:'Посетители, которые хотят освоить новый навык, и специалисты отрасли.',
    offer:'Предложите тему лекции или практикума и пригласите своего эксперта.',
    example:'Физиотерапевт показывает, как размяться за рабочим столом. Гости повторяют движения и получают памятку.',
    cta:'Стать партнёром', cost:null
  },
  {
    id:'sponsor', role:'sponsor', icon:'spark', label:'Спонсор', title:'Поддержите одну из зон',
    audience:'Гости тематической площадки, семьи и городские сообщества.',
    offer:'Выберите зону для поддержки и предложите, как представить в ней ваш бренд.',
    example:'Партнёр открытой тренировки оборудует место для отдыха и станцию с питьевой водой.',
    cta:'Предложить поддержку', cost:null
  },
  {
    id:'expo', role:'exhibitor', icon:'expo', label:'Экспонент', title:'Покажите продукт в действии',
    audience:'Будущие пользователи продукта, представители регионов и профессиональные покупатели.',
    offer:'Опишите стенд, способ демонстрации и требования к площадке.',
    example:'На стенде спортивного инвентаря гости пробуют разные модели палок для скандинавской ходьбы.',
    cta:'Заявка на стенд', cost:null
  },
  {
    id:'press', role:'partner', icon:'press', label:'Инфопартнёр', title:'Расскажите о фестивале',
    audience:'Читатели и зрители региональных медиа, отраслевых изданий и тематических каналов.',
    offer:'Подготовьте идею спецпроекта, серии интервью или репортажа с площадки.',
    example:'Редакция городского портала составляет семейный маршрут по фестивалю и записывает советы экспертов.',
    cta:'Предложить медиапроект', cost:null
  }
])

/**
 * Records require approved:true and published:true, plus season, name, region,
 * city, category, status, summary, results, image (local URL) and optional url.
 * Never include unpublished entries or personal contact details in the client.
 */
export const winnerRecords = registry('winners',[])

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons = {
  talk:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21l3-4 3 4M7 9h10m-10 3h6"/>',
  spark:'<path d="M9 4c1 6 2 7 7 8-5 1-6 2-7 8-1-6-2-7-7-8 5-1 6-2 7-8Z M18 2v7m-3.5-3.5h7M19 15v6m-3-3h6"/>',
  expo:'<path d="M4 12v9h16v-9M9 21v-6h6v6M2 9l3-6h14l3 6M2 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0M7 9l1-6m9 6-1-6m-4 6V3"/>',
  press:'<path d="M4 7H2v12a2 2 0 0 0 2 2h16M6 3v16a2 2 0 0 1-2 2m2-18h16v16a2 2 0 0 1-2 2"/><rect x="10" y="7" width="4" height="4" rx=".5"/><path d="M17 7h2m-2 4h2m-9 4h9m-9 3h6"/>',
  tune:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  compare:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16M2 9h20"/>',
  file:'<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM14 2v5h5m-11 5h7m-7 4h5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>',
  plus:'<path d="M5 12h14m-7-7v14"/>'
}
function icon(name) {
  return `<svg class="biz-icon" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
}
function registerButton(item) {
  return `<button type="button" class="btn biz-accent" data-register="${esc(item.role)}" data-pk="${esc(item.label)}">${esc(item.cta)}</button>`
}

function metrics(item) {
  if (item.role==='sponsor') return 'Посещаемость зоны и число участников совместных активностей.'
  if (item.role==='exhibitor') return 'Число демонстраций продукта и запросов на консультацию.'
  if (item.id==='press') return 'Охват публикаций и переходы к программе фестиваля.'
  return 'Посещаемость занятия и доля участников, оставивших отзыв.'
}

const partnerWaves = `<svg class="biz-lines" aria-hidden="true" viewBox="0 0 960 740" fill="none">
  <defs><linearGradient id="bs-lines" x1="0" x2="1" y1="0" y2="0">
    <stop stop-color="#afff79" stop-opacity="0"/><stop offset=".54" stop-color="#c6ff89" stop-opacity=".7"/><stop offset="1" stop-color="#79ffd1" stop-opacity=".1"/>
  </linearGradient></defs>
  <g stroke="url(#bs-lines)">${Array.from({length:30},(_,i)=>`<path d="M0 ${-80+i*12} C ${660-i*6} ${-270+i*6} ${580+i*6} ${660-i*8} 950 ${745-i*13}"/>`).join('')}</g>
</svg>`

export const partners = `<section class="section biz-partners" id="partners" aria-labelledby="biz-partner-heading">
  ${partnerWaves}
  <div class="wrap">
    <div class="biz-heading">
      <div>
        <div class="eyebrow">Сотрудничество · 2027</div>
        <h2 id="biz-partner-heading">Партнёрам фестиваля</h2>
      </div>
      <div class="biz-tools">
        <button type="button" class="btn biz-compare" data-biz-compare>${icon('compare')}Сравнить пакеты</button>
        <button type="button" class="btn biz-compare" data-config-role="sponsor">${icon('tune')}Подобрать формат</button>
      </div>
    </div>
    <div class="biz-showcase">
      <div class="biz-tabs" role="tablist" aria-label="Форматы партнёрства" aria-orientation="vertical">
        ${packages.map((p,i)=>`<button type="button" role="tab" id="biz-tab-${esc(p.id)}" aria-controls="biz-panel-${esc(p.id)}" aria-selected="${i===0}" tabindex="${i===0?'0':'-1'}">${icon(p.icon)}<span>${esc(p.label)}</span></button>`).join('')}
      </div>
      <div class="biz-products">
        ${packages.map((p,i)=>`<div class="biz-offer" id="biz-panel-${esc(p.id)}" role="tabpanel" aria-labelledby="biz-tab-${esc(p.id)}" ${i?'hidden':''}>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.offer)}</p>
          <dl><dt>Аудитория</dt><dd>${esc(p.audience)}</dd><dt>Пример</dt><dd>${esc(p.example)}</dd><dt>Что оценить</dt><dd>${esc(metrics(p))}</dd>${p.cost?`<dt>Стоимость</dt><dd>${esc(p.cost)}</dd>`:''}</dl>
          <div class="biz-actions">${registerButton(p)}
            ${p.id==='press'?'<button class="biz-link" type="button" data-register="media">Аккредитация СМИ</button>':'<a class="biz-link" href="#documents">Бриф партнёра</a>'}
          </div>
        </div>`).join('')}
      </div>
    </div>
    <p class="biz-partner-fine">Форматы предварительные. Состав пакетов, стоимость и данные об охвате уточняются у оргкомитета.</p>
    <template id="biz-compare-template">
      <div class="biz-matrix">
        <div class="eyebrow">Партнёрство · 2027</div>
        <h2>Сравнение пакетов</h2>
        <p>Предварительные варианты участия</p>
        <table>
          <thead><tr><th scope="col">Пакет</th><th scope="col">Аудитория</th><th scope="col">Что подготовить</th><th scope="col">Стоимость</th><th scope="col" aria-label="Выбор пакета"></th></tr></thead>
          <tbody>${packages.map(p=>`<tr>
            <th scope="row">${esc(p.label)}</th>
            <td data-label="Аудитория">${esc(p.audience)}</td>
            <td data-label="Что подготовить">${esc(p.offer)}</td>
            <td data-label="Стоимость">${esc(p.cost??'Уточняется')}</td>
            <td class="biz-matrix-action"><button class="btn btn-dark" type="button" data-register="${esc(p.role)}" data-pk="${esc(p.label)}" aria-label="Выбрать пакет «${esc(p.label)}»">Выбрать</button></td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </template>
  </div>
</section>`

export const exhibitors = `<section id="exhibitors" class="section biz-expo" aria-labelledby="biz-expo-heading">
  <div class="wrap">
    <div class="biz-expo-inner">
      <div class="biz-expo-icon">${icon('expo')}</div>
      <div>
        <h2 id="biz-expo-heading">Экспонентам</h2>
        <p>Для участия в выставке опишите продукт, укажите площадь стенда и оборудование. Условия размещения и стоимость пока уточняются.</p>
      </div>
      <button class="btn btn-dark" type="button" data-config-role="exhibitor">Настроить стенд</button>
    </div>
  </div>
</section>`

const competitionFaq = [
  ['Кто может участвовать?', 'Окончательные требования к участникам и перечень номинаций появятся в положении о конкурсе. Пока можно подготовить описание команды и указать, в каком городе или регионе работает проект.'],
  ['Как рассказать о проекте?', 'Начните с проблемы и людей, которым вы помогаете. Опишите одно конкретное действие вашей команды. Например, как устроена первая встреча участника с инструктором и что происходит после неё.'],
  ['Чем подтвердить результаты?', 'Сопоставьте показатели за одинаковые периоды, объясните, как их измеряли, и приложите ссылку на открытый отчёт. Используйте только обезличенные данные. Критерии оценки и состав экспертной комиссии пока не опубликованы.'],
  ['Когда подавать заявку?', 'Предварительный срок подачи — до 15 июля 2027 года. Приём ещё не открыт. Планируется бесплатное участие и презентация проектов на ВДНХ. Точные сроки и условия появятся в разделе «Документы».']
]
export const competition = `<section id="competition" class="section biz-competition" aria-labelledby="biz-contest-heading">
  <div class="wrap">
    <div class="biz-intro">
      <div class="eyebrow">Всероссийский конкурс · 2027</div>
      <h2 id="biz-contest-heading">Конкурс оздоровительных проектов</h2>
      <p class="lead">Помогаете людям сохранять здоровье и оставаться активными? Расскажите о своей практике и её результатах.</p>
      <p class="biz-deadline">Предварительный срок подачи — до 15 июля 2027 года</p>
      <div class="biz-actions">
        <button type="button" class="btn btn-dark" data-register="contestant">Подать проект</button>
        <a class="biz-link" href="#winners">Победители 2026 года</a>
      </div>
    </div>
    <div class="biz-questions">
      ${competitionFaq.map(([title,content],i)=>`<details${i===0?' open':''}><summary>${esc(title)}${icon('plus')}</summary><p>${esc(content)}</p></details>`).join('')}
    </div>
  </div>
</section>`

const published = winnerRecords.filter(item=>item.published===true && item.approved===true && ['season','category','name','region','city','status','summary','results','image'].every(key=>String(item[key]||'').trim().length))
function winnerOptions(key) {
  const options = Array.from(new Set([...(key==='season'?['2026']:[]),...published.map(item=>String(item[key]))])).sort((a,b)=>a.localeCompare(b,'ru'))
  if (key==='season') options.reverse()
  return options.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('')
}
function winnerCard(item) {
  const url = /^https?:\/\//i.test(item.url||'') ? item.url : null
  return `<article class="biz-winner" data-region="${esc(item.region)}" data-category="${esc(item.category)}" data-season="${esc(item.season)}">
    <img loading="lazy" src="${esc(item.image)}" alt="${esc(item.name)}">
    <div class="eyebrow">${esc(item.season)} · ${esc(item.status)}</div>
    <h3>${esc(item.name)}</h3>
    <p>${esc(item.region)} · ${esc(item.city)}<br>${esc(item.category)}</p>
    <p>${esc(item.summary)}</p>
    <p>${esc(item.results)}</p>
    ${url?`<a class="biz-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Сайт проекта</a>`:''}
  </article>`
}
const laurels = `<svg viewBox="0 0 114 108" width="114" height="108" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="biz-gold" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#c19843"/><stop offset=".49" stop-color="#ffe68b"/><stop offset="1" stop-color="#af6e1b"/></linearGradient>
    <linearGradient id="biz-jade" x1="0" y1="0" x2=".9" y2=".8"><stop stop-color="#55a669"/><stop offset="1" stop-color="#125b44"/></linearGradient>
    <g id="biz-laurel" fill="url(#biz-jade)">
      <path d="M60 96Q8 90 16 38" fill="none" stroke="#26764d" stroke-width="1.3"/>
      ${[[16,43,2],[15,57,-20],[19,70,-40],[28,82,-58],[41,91,-74]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 Q-8 -9 -2 -22Q6 -11 0 0Z"/>${i===0?'':'<path d="M0 0 Q0 -9 14 -17 Q12 -5 0 0Z"/>'}</g>`).join('')}
    </g>
  </defs>
  <use href="#biz-laurel"/><use href="#biz-laurel" transform="translate(114 0) scale(-1 1)"/>
  <path fill="url(#biz-jade)" d="M33 10h18l14 27H47zM81 10H63L49 37h18z"/>
  <circle cx="57" cy="53" r="23" fill="url(#biz-gold)"/><circle cx="57" cy="53" r="19" stroke="#966721" stroke-width=".8"/>
  <path fill="#fff8cc" stroke="#ad8127" stroke-width=".5" d="M57 39l4.3 8.7 9.6 1.4-6.9 6.8 1.6 9.6L57 61l-8.6 4.5 1.6-9.6-6.9-6.8 9.6-1.4z"/>
</svg>`

export const winners = `<section id="winners" class="section biz-winners" aria-labelledby="biz-winner-heading">
  <div class="wrap">
    <div class="biz-award">
      ${laurels}
      <div>
        <h2 id="biz-winner-heading">Победители 2026 года</h2>
        <p>${published.some(p=>String(p.season)==='2026')?'Проекты, отмеченные экспертной комиссией фестиваля.':'Имена победителей и описания проектов появятся после подтверждения результатов оргкомитетом.'}</p>
      </div>
      <button type="button" class="btn btn-light" data-winners-toggle aria-expanded="false" aria-controls="biz-results">Все победители</button>
    </div>
    <div id="biz-results" ${published.length?'':'hidden'}>
      <div class="biz-filters"${published.length?' hidden':''}>
        <select data-biz-filter="season" aria-label="Год конкурса"><option value="">Все годы</option>${winnerOptions('season')}</select>
        <select data-biz-filter="region" aria-label="Регион проекта"><option value="">Все регионы</option>${winnerOptions('region')}</select>
        <select data-biz-filter="category" aria-label="Номинация проекта"><option value="">Все номинации</option>${winnerOptions('category')}</select>
      </div>
      <div class="biz-winner-list">${published.map(winnerCard).join('')}</div>
      <p class="biz-result-note" role="status">${published.length?'':'Список за 2026 год ожидает подтверждения оргкомитета.'}</p>
    </div>
    <div class="biz-award-next">
      <span>Подготовьте описание своего проекта к новому сезону.</span>
      <button class="btn btn-dark" type="button" data-register="contestant">Подать заявку на конкурс 2027</button>
    </div>
  </div>
</section>`

// These printable guides are drafts. Official files can replace the generated RTF links.
export const guides = [
  {
    title:'Памятка посетителя', filename:'festival-2027', sections:[
      ['Когда и где', '13–15 августа 2027 года, Москва, ВДНХ, павильон № 55. Перед поездкой проверьте даты и часы работы в программе фестиваля.'],
      ['Что выбрать', 'Бесплатные чекапы, лекторий долголетия, экомаркет регионов, открытые тренировки и стенд конкурса проектов.'],
      ['Как подготовиться', 'Составьте свой маршрут и оставьте время на переходы между площадками. Возьмите воду, удобную обувь и одежду по погоде.'],
      ['Посещение', 'Вход свободный. Черновик регистрации на демонстрационном сайте не заменяет билет или подтверждение регистрации.']
    ]
  },
  {
    title:'Бриф партнёра и экспонента', filename:'partner-2027', sections:[
      ['Организация','Название, город и сайт. Укажите, чем занимается ваша команда и кто будет отвечать за проект.'],
      ['Формат','Выберите подходящий формат или предложите собственный.'],
      ...packages.map(p=>[p.label,p.offer]),
      ['Площадка','Для стенда укажите площадь, размеры оборудования, потребность в электричестве, воде и доступе к сети. Для выступления укажите тему, длительность и формат общения с залом.'],
      ['Результат','Чему научатся участники? Как вы оцените пользу мероприятия? Какие материалы сможете предоставить?']
    ]
  },
  {
    title:'Шаблон описания конкурсного проекта', filename:'project-2027', sections:[
      ['Проект и команда','Название, регион и город. Кто разработал проект и кто отвечает за его реализацию?'],
      ['Проблема','Кому помогает проект? Какие данные показывают, что проблема важна?'],
      ['Решение','Опишите путь участника от первой встречи до результата. Чем этот подход отличается от существующих практик?'],
      ['Результаты','Сроки, число участников, измеримые изменения. Укажите методику измерения и ссылку на открытый источник. Используйте обезличенные сведения.'],
      ['Продолжение','Какие ресурсы нужны команде и можно ли повторить проект в другом регионе?'],
      ['Подача заявки','Предварительный срок подачи — до 15 июля 2027 года. После публикации официального положения сверьте с ним номинации, критерии, требования и сроки.']
    ]
  }
]
function rtfEncode(text) {
  return String(text).replace(/[\\{}]/g,'\\$&').replace(/[^\x20-\x7e]/g,ch=>{
    const n=ch.charCodeAt(0)
    return '\\u'+(n>32767?n-65536:n)+'?'
  })
}
function guideHref(g) {
  const line=(text,style='')=>'\\pard\\sa140\\sl300\\slmult1'+style+' '+rtfEncode(text)+'\\par\n'
  const doc='{\\rtf1\\ansi\\deff0\\uc1{\\fonttbl{\\f0 Arial;}}{\\colortbl;\\red20\\green95\\blue70;\\red24\\green51\\blue41;}\\paperw11906\\paperh16838\\margl1250\\margr1250\\margt1050\\margb1050\n'+
    line('ЗДОРОВО НА ВСЕ 100!   /   2027','\\b\\fs22\\cf1')+
    line(g.title,'\\b\\fs36\\cf2')+
    line('Материал для подготовки к фестивалю. Предварительная версия.','\\b0\\fs22\\cf2')+
    g.sections.map(([h,p])=>line(h,'\\sb130\\sa50\\b\\fs25\\cf1\\keepn')+line(p,'\\b0\\fs23\\cf2')).join('')+'}'
  return 'data:application/rtf,'+encodeURIComponent(doc)
}
export const documents = `<section id="documents" class="section biz-documents" aria-labelledby="biz-docs-heading">
  <div class="wrap">
    <div>
      <h2 id="biz-docs-heading">Документы</h2>
      <p class="lead">Материалы для подготовки к фестивалю. Официальные положения появятся после утверждения.</p>
    </div>
    <div class="biz-doc-list">
      ${guides.map(g=>`<a class="biz-doc" href="${guideHref(g)}" download="${esc(g.filename)}.rtf">${icon('file')}<span>${esc(g.title)}</span><small>RTF</small>${icon('download')}</a>`).join('')}
    </div>
  </div>
</section>`
