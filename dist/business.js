import { siteUrl } from './site-paths.js'
import { containsSecret, draftFieldError, draftCsv } from './privacy.js'

const one = (q, root=document) => root.querySelector(q)
const all = (q, root=document) => Array.from(root.querySelectorAll(q))
const safe = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const has = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop)

const tabs = all('.biz-tabs [role=tab]')
function activateTab(target) {
  tabs.forEach(tab => {
    const active = tab === target
    tab.setAttribute('aria-selected', String(active))
    tab.tabIndex = active ? 0 : -1
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
  })
}
tabs.forEach((tab, index)=>{
  tab.addEventListener('click', ()=>activateTab(tab))
  tab.addEventListener('keydown', e=>{
    const positions = {ArrowDown:index+1,ArrowRight:index+1,ArrowUp:index-1,ArrowLeft:index-1,Home:0,End:tabs.length-1}
    if (!has(positions,e.key)) return
    e.preventDefault()
    const next = tabs[(positions[e.key]+tabs.length)%tabs.length]
    activateTab(next)
    next.focus()
  })
})
one('[data-biz-compare]')?.addEventListener('click',()=>{
  window.showDialog(one('#biz-compare-template').innerHTML)
})
const filters = all('[data-biz-filter]')
const cards = all('.biz-winner')
const results = one('#biz-results')
const toggle = one('[data-winners-toggle]')
function renderWinners() {
  const expanded = toggle.getAttribute('aria-expanded')==='true'
  results.hidden = !cards.length && !expanded
  one('.biz-filters').hidden = !expanded
  toggle.textContent = expanded ? 'Свернуть список' : 'Все победители'
  let shown=0
  cards.forEach(card=>{
    const matches = expanded
      ? filters.every(f=>!f.value || card.dataset[f.dataset.bizFilter]===f.value)
      : card.dataset.season==='2026' && shown<3
    card.hidden = !matches
    if (matches) shown++
  })
  one('.biz-result-note').textContent = !cards.length ? 'Список за 2026 год ожидает подтверждения оргкомитета.'
    : !expanded ? '' : shown ? 'Найдено проектов — '+shown : 'Нет проектов по выбранным параметрам. Измените фильтры.'
}
if (toggle) {
  toggle.addEventListener('click', ()=>{
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded')!=='true'))
    renderWinners()
  })
  filters.forEach(f=>f.addEventListener('change',renderWinners))
  renderWinners()
}

const organisation = {key:'organisation',label:'Организация',example:'Учебная организация',wide:true}
const region = {key:'region',label:'Регион',example:'Москва'}
const link = {key:'url',label:'Сайт, если есть',type:'url',optional:true,example:'https://example.org'}
const days = ['13 августа','14 августа','15 августа','Все три дня']
const names = {name:'Имя и фамилия',email:'Электронная почта'}
const contactFields = [{key:'name',label:names.name}, {key:'email',label:names.email,type:'email'}]
const options = {
  sponsor: [
    {key:'zone', label:'Площадка', options:['Зона бесплатных чекапов','Лекторий долголетия','Экомаркет регионов','Открытые тренировки','Стенд конкурса проектов']},
    {key:'support', label:'Формат поддержки', options:['Поддержка площадки','Оборудование','Поддержка программы','Другой формат']},
    {key:'branding', label:'Как представить бренд?', wide:true, options:['Оформление зоны','Совместное занятие','Материалы для гостей','Обсудить с командой']}
  ],
  exhibitor: [
    {key:'area',label:'Площадь стенда, м²',type:'number',example:'12'},
    {key:'demo',label:'Формат стенда',options:['Показ продукта','Мастер-класс','Консультации','Другой формат']},
    {key:'equipment',label:'Что нужно на площадке?',wide:true,options:['Розетки и свет','Доступ к сети и розетки','Вода и розетки','Только место','Особые условия']}
  ]
}
const roles = {
  visitor: {name:'Посетитель',title:'Иду на фестиваль',fields:[
    {key:'visit',label:'Когда планируете прийти?',options:days,wide:true}
  ]},
  partner: {name:'Партнёр',title:'Заявка партнёра',fields:[
    organisation,
    {key:'format',label:'Формат',options:['Партнёр программы','Инфопартнёр','Другой формат']},
    link,
    {key:'idea',label:'Что хотите предложить?',type:'textarea',example:'Провести практикум для посетителей фестиваля.'}
  ]},
  sponsor: {name:'Спонсор',title:'Предложение спонсора',fields:[
    organisation,
    ...options.sponsor,
    {...link,wide:true},
    {key:'idea',label:'Предложение для фестиваля',type:'textarea',example:'Оборудовать зону отдыха для гостей открытых тренировок.'}
  ]},
  exhibitor: {name:'Экспонент',title:'Заявка на стенд',fields:[
    organisation,
    ...options.exhibitor,
    {...link,wide:true},
    {key:'product',label:'Продукт и оборудование',type:'textarea',example:'Спортивный инвентарь. Понадобится стойка для демонстрации.'}
  ]},
  contestant: {name:'Конкурсант',title:'Конкурс проектов',fields:[
    {key:'project',label:'Название проекта',wide:true,example:'Пример заявки на конкурс'},
    region, link,
    {key:'summary',label:'Кому помогает проект и как вы оцениваете результат?',type:'textarea',example:'Организуем открытые занятия в парке. Оцениваем посещаемость по месяцам.'}
  ]},
  speaker: {name:'Спикер',title:'Заявка спикера',fields:[
    organisation,
    {key:'job',label:'Должность',example:'Методист'},
    link,
    {key:'talk',label:'Тема и тезисы выступления',type:'textarea',example:'Прогулочные маршруты в городе. Как подобрать дистанцию и место для занятий.'}
  ]},
  media: {name:'СМИ',title:'Аккредитация СМИ',fields:[
    {...organisation,label:'Название СМИ',example:'Учебная редакция'},
    {key:'job',label:'Должность',example:'Корреспондент'},
    link,
    {key:'report',label:'Формат материала',wide:true,options:['Репортаж','Интервью','Фото','Видео','Другой формат']}
  ]}
}
const inputFor = (field, values)=>{
  const value = safe(values[field.key])
  const attrs = 'name="'+field.key+'"'+(field.optional?'':' required')
  let control
  if (field.options) {
    control = '<select '+attrs+'>'+field.options.map(option=>'<option'+(values[field.key]===option?' selected':'')+'>'+safe(option)+'</option>').join('')+'</select>'
  } else if (field.type==='textarea') {
    control = '<textarea '+attrs+' maxlength="1500" rows="3">'+value+'</textarea>'
  } else {
    const limits = field.type==='number'?' min="0.1" max="100000" step="0.1"':field.type==='url'?' maxlength="512" placeholder="https://" pattern="https?://.+" title="Укажите адрес с https:// или http://"':field.type==='email'?' maxlength="254" pattern=".+@.+[.].+" title="Укажите адрес электронной почты с доменом"':' minlength="2" maxlength="160"'
    control = '<input '+attrs+' type="'+(field.type||'text')+'" value="'+value+'"'+limits+'>'
  }
  return '<label class="biz-field'+(field.wide||field.type==='textarea'?' biz-wide':'')+'"><span>'+safe(field.label)+'</span>'+control+'</label>'
}
const consentText = 'Соглашаюсь на обработку моих персональных данных на этом устройстве для подготовки черновика до закрытия формы.'
function registrationContent(role, values={}) {
  const spec=roles[role]
  const fields=[...contactFields,...spec.fields]
  return `<div class="biz-register">
    <div class="eyebrow">Фестиваль · 2027</div>
    <h2>${spec.title}</h2>
    <div class="biz-notice">
      <span>Демоверсия без отправки заявки. Используйте тестовые данные.</span>
      <button type="button" class="biz-link" data-biz-example>Заполнить примером</button>
    </div>
    <form id="biz-form" autocomplete="off" autocorrect="off" spellcheck="false" method="dialog">
      <div class="biz-grid">
        <label class="biz-field biz-wide"><span>Формат участия</span>
          <select name="role" data-biz-role>${Object.entries(roles).map(([key,item])=>`<option value="${key}"${key===role?' selected':''}>${item.name}</option>`).join('')}</select>
        </label>
        ${role==='contestant'?'<p class="biz-wide biz-deadlines">Предварительный срок подачи — до 15 июля 2027 года. Приём ещё не открыт.</p>':''}
        ${fields.map(f=>inputFor(f,values)).join('')}
      </div>
      <label class="biz-consent"><input type="checkbox" name="consent" required><span>${consentText}</span></label>
      <details class="biz-privacy"><summary>Как обрабатываются данные?</summary>
        <p>Форма использует имя, почту и сведения об участии только для черновика. Организаторы и ИИ-гид их не получают. Не указывайте пароли, номера документов и сведения о здоровье. Чтобы отозвать согласие и удалить черновик, закройте форму. Скачанные файлы нужно удалить отдельно.</p>
      </details>
      <button type="submit" class="btn btn-dark">Подготовить черновик</button>
    </form>
  </div>`
}
function replaceRegistration(html, focus='h2') {
  const target = one('#dialog-body .biz-register')
  if (!target) {
    window.showDialog(html)
    return
  }
  target.outerHTML=html
  const box=one('#dialog-body .biz-register')
  const dialog=box.closest('dialog')
  if (dialog) {
    dialog.scrollTop=0
    dialog.setAttribute('aria-label',one('h2',box).textContent)
  }
  one('#dialog-body').scrollTop=0
  const dest=one(focus,box)
  if (dest) {
    if (focus==='h2') dest.tabIndex=-1
    dest.focus({preventScroll:true})
  }
}
function startRegistration(trigger) {
  const role=trigger.dataset.register
  if (!has(roles,role)) return
  const initial=trigger.dataset.pk?{format:trigger.dataset.pk}:{}
  if (role==='contestant') {
    replaceRegistration(`<div class="biz-register">
      <div class="eyebrow">Конкурс проектов · 2027</div>
      <h2>Условия и сроки</h2>
      <p>Предварительный срок подачи — до 15 июля 2027 года. Приём ещё не открыт. Условия бесплатного участия, презентации на ВДНХ и сроки подтвердит оргкомитет в положении о конкурсе.</p>
      <p>Уже сейчас можно описать свой проект, его пользу и подтверждённые результаты. Сохраните черновик, чтобы вернуться к нему после открытия конкурса.</p>
      <div class="biz-actions">
        <button type="button" class="btn btn-dark" data-biz-project>Подготовить проект</button>
        <a class="biz-link" href="${siteUrl('#documents')}" data-biz-docs>Шаблон проекта</a>
      </div>
    </div>`)
  } else replaceRegistration(registrationContent(role,initial))
}
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-register]')
  if (trigger) {
    e.preventDefault()
    startRegistration(trigger)
    return
  }
  if (e.target.closest('[data-biz-docs]')) window.closeDialog()
  if (e.target.closest('[data-biz-project]')) replaceRegistration(registrationContent('contestant'))
  if (e.target.closest('[data-biz-example]')) {
    const form=one('#biz-form')
    const role=form.elements.namedItem('role').value
    const demo={name:'Гость Фестиваля',email:'guest@example.com'}
    for (const f of roles[role].fields) if (f.example) demo[f.key]=f.example
    for (const [key,value] of Object.entries(demo)) {
      const input=form.elements.namedItem(key)
      if (input.value.trim()) continue
      input.value=value
      input.setCustomValidity('')
    }
    form.elements.namedItem('name').focus()
  }
})
document.addEventListener('change',e=>{
  if (!e.target.matches('[data-biz-role]')) return
  const role=e.target.value
  if (!has(roles, role)) return
  const form=e.target.form
  const kept={}
  // Drop role-specific details and reset consent. Never carry over invalid data.
  for (const field of [...contactFields,organisation,link]) {
    const value=form.elements.namedItem(field.key)?.value.trim()
    if (value && !draftFieldError(field,value)) kept[field.key]=value
  }
  replaceRegistration(registrationContent(role,kept),'[data-biz-role]')
})
document.addEventListener('input',e=>{
  if (e.target.matches('#biz-form input, #biz-form textarea, #biz-form select')) {
    e.target.setCustomValidity(containsSecret(e.target.value) ? 'Удалите пароль, код доступа или ключ.' : '')
  }
})

function download(name,type,text) {
  const url=URL.createObjectURL(new Blob([text],{type}))
  const a=document.createElement('a')
  a.href=url
  a.download='zdorovo-2027-'+name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1500)
}
function calendar(visit) {
  const index=days.indexOf(visit)
  const start=index<3?13+index:13
  const end=index<3?start+1:16
  return ['BEGIN:VCALENDAR','VERSION:2.0','CALSCALE:GREGORIAN','PRODID:-//Zdorovo//Festival 2027//RU','BEGIN:VEVENT',
    'UID:zdorovo-2027-'+start+'-'+end+'@festival.local',
    'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),
    'DTSTART;VALUE=DATE:202708'+start,'DTEND;VALUE=DATE:202708'+end,
    'SUMMARY:Здорово на все 100!','LOCATION:Москва\\, ВДНХ\\, павильон № 55','STATUS:TENTATIVE',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n')
}

// The configurator and registration use the same definitions. Edits here never
// encounter or request contact details.
function configure(role) {
  if (!has(options,role)) return
  const values={area:'12'}
  replaceRegistration(`<div class="biz-register">
    <div class="eyebrow">ВДНХ · Павильон № 55</div>
    <h2>Подберите формат участия</h2>
    <div class="biz-choice" role="group" aria-label="Вариант участия">
      ${Object.keys(options).map(key=>`<button type="button" data-config-role="${key}" aria-pressed="${key===role}">${roles[key].name}</button>`).join('')}
    </div>
    <form id="biz-config" autocomplete="off" method="dialog">
      <div class="biz-grid">${options[role].map(field=>inputFor(field,values)).join('')}</div>
      <output class="biz-estimate" aria-live="polite"></output>
      <p class="biz-pricing">Пожелания перейдут в черновик. Доступность и стоимость уточнит оргкомитет.</p>
      <button class="btn btn-dark" type="submit">Перейти к заявке</button>
    </form>
  </div>`)
  const form=one('#biz-config')
  function refresh() {
    const current=Object.fromEntries(new FormData(form))
    const estimate=one('output',form)
    if (role==='sponsor') {
      estimate.textContent=`${current.zone} · ${current.support} · ${current.branding}`
    } else {
      estimate.textContent=form.elements.area.validity.valid
        ? `Стенд ${Number(current.area).toLocaleString('ru-RU')} м² · ${current.demo} · ${current.equipment}`
        : 'Укажите желаемую площадь стенда.'
    }
  }
  refresh()
  form.addEventListener('input',refresh)
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const selected=readFields(form,options[role])
    if (selected) replaceRegistration(registrationContent(role,selected),'[name=name]')
  })
}
document.addEventListener('click', e=>{
  const option=e.target.closest('[data-config-role]')
  if (!option) return
  configure(option.dataset.configRole)
  if (option.matches('[aria-pressed]')) one('.biz-choice [aria-pressed=true]')?.focus()
})

// Read role-specific fields only. Query parameters, tracking data and unknown
// controls cannot enter a draft, even if they share an expected form name.
function readFields(form,fields) {
  const values={}
  for (const field of fields) {
    const input=form.elements.namedItem(field.key)
    if (!input || typeof input.setCustomValidity!=='function') return
    const value=input.value.trim()
    input.setCustomValidity(draftFieldError(field,value))
    if (value) values[field.key]=value
  }
  if (form.reportValidity()) return values
}
function review(role,values) {
  const spec=roles[role]
  const {name,email,...fields}=values
  const draft={
    schemaVersion:1,season:2027,status:'draft',role,contact:{name,email},fields,
    consent:{scope:'local-draft',text:consentText,accepted:true,timestamp:new Date().toISOString()}
  }
  const entries=[['Формат участия',spec.name],...[...contactFields,...spec.fields]
    .filter(field=>values[field.key]).map(field=>[field.label,values[field.key]])]
  replaceRegistration(`<div class="biz-register">
    <div class="eyebrow">Фестиваль · 2027</div>
    <h2>Черновик готов</h2>
    <p>Заявка не отправлена. После закрытия этого окна данные исчезнут.</p>
    <div class="biz-notice">
      <span>${spec.name} · Данные скрыты</span>
      <button class="biz-link" type="button" data-biz-show aria-expanded="false" aria-controls="biz-preview">Проверить данные</button>
    </div>
    <dl class="biz-review" id="biz-preview" hidden></dl>
    <p class="biz-disclosure">Файлы CSV и JSON содержат введённые данные без шифрования. Скачивайте их только на своё устройство.</p>
    <div class="biz-actions">
      <button class="btn btn-dark" type="button" data-biz-csv>Скачать CSV для Excel</button>
      <button class="btn btn-light" type="button" data-biz-json>Скачать JSON</button>
    </div>
    <div class="biz-actions">
      <button class="biz-link" type="button" data-biz-edit>Изменить</button>
      ${role==='visitor'?'<button type="button" class="biz-link" data-biz-calendar>Добавить в календарь</button>':''}
      <button class="biz-link" type="button" data-biz-clear>Удалить черновик</button>
    </div>
  </div>`)
  const preview=one('#biz-preview')
  const toggle=one('[data-biz-show]')
  toggle.onclick=()=>{
    const show=preview.hidden
    preview.hidden=!show
    toggle.setAttribute('aria-expanded',String(show))
    toggle.textContent=show?'Скрыть данные':'Проверить данные'
    one('.biz-register .biz-notice span').textContent=spec.name+(show?' · Проверка':' · Данные скрыты')
    preview.replaceChildren()
    if (show) {
      for (const [key,value] of entries) {
        const dt=document.createElement('dt'),dd=document.createElement('dd')
        dt.textContent=key
        dd.textContent=value
        preview.append(dt,dd)
      }
    }
  }
  one('[data-biz-edit]').onclick=()=>replaceRegistration(registrationContent(role,values))
  one('[data-biz-clear]').onclick=()=>window.closeDialog()
  one('[data-biz-json]').onclick=()=>download(role+'.json','application/json;charset=utf-8',JSON.stringify(draft,null,2))
  one('[data-biz-csv]').onclick=()=>download(role+'.csv','text/csv;charset=utf-8',draftCsv(draft,entries))
  if (role==='visitor') one('[data-biz-calendar]').onclick=()=>download('festival.ics','text/calendar;charset=utf-8',calendar(fields.visit))
}
document.addEventListener('submit',e=>{
  const form=e.target
  if (form.id!=='biz-form') return
  e.preventDefault()
  const role=form.elements.namedItem('role').value
  if (!has(roles,role) || !form.elements.namedItem('consent').checked) return
  const values=readFields(form,[...contactFields,...roles[role].fields])
  if (values) review(role,values)
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) one('[data-biz-show][aria-expanded=true]')?.click()
})
function clearRegistration() {
  one('#dialog-body .biz-register')?.remove()
}
// Remove data before the browser takes a back/forward cache snapshot.
window.addEventListener('pagehide',()=>{
  if (one('#dialog-body .biz-register')) {
    clearRegistration()
    window.closeDialog()
  }
})
document.addEventListener('reset-dialog',clearRegistration)
document.addEventListener('close',e=>{
  if (e.target.id==='modal' && !e.target.open) clearRegistration()
},true)
