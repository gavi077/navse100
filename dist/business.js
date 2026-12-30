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
    {key:'support',label:'Формат поддержки',options:['Поддержка площадки','Оборудование','Поддержка программы','Другой формат']},
    link,
    {key:'idea',label:'Предложение для фестиваля',type:'textarea',example:'Оборудовать зону отдыха для гостей открытых тренировок.'}
  ]},
  exhibitor: {name:'Экспонент',title:'Заявка на стенд',fields:[
    organisation,
    {key:'area',label:'Площадь стенда, м²',type:'number',example:'12'},
    link,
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
const consentText = 'Соглашаюсь на обработку указанных данных в браузере для подготовки черновика заявки.'
function registrationContent(role, values={}) {
  const spec=roles[role]
  const fields=[
    {key:'name',label:names.name}, {key:'email',label:names.email,type:'email'}, ...spec.fields
  ]
  return `<div class="biz-register">
    <div class="eyebrow">Фестиваль · 2027</div>
    <h2>${spec.title}</h2>
    <div class="biz-notice">
      <span>Демоверсия. Данные останутся в браузере до закрытия формы.</span>
      <button type="button" class="biz-link" data-biz-example>Заполнить примером</button>
    </div>
    <form id="biz-form" autocomplete="off" method="dialog">
      <div class="biz-grid">
        <label class="biz-field biz-wide"><span>Формат участия</span>
          <select name="role" data-biz-role>${Object.entries(roles).map(([key,item])=>`<option value="${key}"${key===role?' selected':''}>${item.name}</option>`).join('')}</select>
        </label>
        ${role==='contestant'?'<p class="biz-wide biz-deadlines">Приём заявок пока не объявлен. Сроки, номинации и условия появятся в положении о конкурсе.</p>':''}
        ${fields.map(f=>inputFor(f,values)).join('')}
      </div>
      <label class="biz-consent"><input type="checkbox" name="consent" required><span>${consentText}</span></label>
      <details class="biz-privacy"><summary>Как обрабатываются данные?</summary>
        <p>Можно использовать вымышленные данные. Не указывайте сведения о здоровье. Форма работает на вашем устройстве и не передаёт данные организаторам. Чтобы отозвать согласие, закройте форму. Скачанные файлы можно удалить на устройстве.</p>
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
  if (dialog) dialog.scrollTop=0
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
      <p>Открытие приёма заявок пока не объявлено. Сроки, номинации и требования к участникам появятся в официальном положении конкурса.</p>
      <p>Уже сейчас можно описать свой проект, его пользу и подтверждённые результаты. Сохраните черновик, чтобы вернуться к нему после открытия конкурса.</p>
      <div class="biz-actions">
        <button type="button" class="btn btn-dark" data-biz-project>Подготовить проект</button>
        <a class="biz-link" href="/#documents" data-biz-docs>Шаблон проекта</a>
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
  const old = Object.fromEntries(new FormData(e.target.form))
  replaceRegistration(registrationContent(old.role, {name:old.name,email:old.email,organisation:old.organisation,url:old.url}),'[data-biz-role]')
})
document.addEventListener('input',e=>{
  if (e.target.matches('#biz-form input, #biz-form textarea')) e.target.setCustomValidity('')
})

const csvCell=value=>{
  let text=String(value??'').replace(/[\t\n\r]+/g,' ')
  if (/^[\s\u0000-\u001f]*[=+@\-]/.test(text)) text="'"+text
  return '"'+text.replace(/"/g,'""')+'"'
}
function download(name,type,text) {
  const url=URL.createObjectURL(new Blob([text],{type}))
  const a=document.createElement('a')
  a.href=url
  a.download='zdorovo-2027-'+name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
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
function review(values) {
  const spec=roles[values.role]
  const entries=[['Формат участия',spec.name],[names.name,values.name],[names.email,values.email],...spec.fields.filter(f=>values[f.key]).map(f=>[f.label,values[f.key]])]
  const {role,name,email,consent,...fields}=values
  const campaign=new URLSearchParams(window.location.search)
  const utm=Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].filter(k=>campaign.has(k)).map(k=>[k,campaign.get(k).slice(0,200)]))
  const draft={
    schemaVersion:1,season:2027,status:'draft',role,contact:{name,email},fields,utm,
    consent:{scope:'local-draft',text:consentText,accepted:consent==='on',timestamp:new Date().toISOString()}
  }
  replaceRegistration(`<div class="biz-register">
    <div class="eyebrow">Фестиваль · 2027</div>
    <h2>Черновик готов</h2>
    <p>Заявка не отправлена. Скачайте файл перед закрытием, чтобы сохранить данные.</p>
    <dl class="biz-review">${entries.map(([key,value])=>`<dt>${safe(key)}</dt><dd>${safe(value)}</dd>`).join('')}</dl>
    <div class="biz-actions">
      <button class="btn btn-dark" type="button" data-biz-csv>Скачать для Excel</button>
      <button class="btn btn-light" type="button" data-biz-edit>Изменить</button>
    </div>
    <div class="biz-actions">
      ${role==='visitor'?'<button type="button" class="biz-link" data-biz-calendar>Добавить в календарь</button>':''}
      <button type="button" class="biz-link" data-biz-json>Скачать JSON для CRM</button>
    </div>
  </div>`)
  one('[data-biz-edit]').onclick=()=>replaceRegistration(registrationContent(role,values))
  one('[data-biz-json]').onclick=()=>download(role+'.json','application/json;charset=utf-8',JSON.stringify(draft,null,2))
  one('[data-biz-csv]').onclick=()=>{
    const rows=[['Сезон','2027'],['Статус','Черновик'],...entries,['Согласие',consentText],['Дата и время UTC',draft.consent.timestamp],...Object.entries(utm)]
    const csv=[0,1].map(i=>rows.map(row=>csvCell(row[i])).join(';')).join('\r\n')
    download(role+'.csv','text/csv;charset=utf-8','\ufeff'+csv+'\r\n')
  }
  if (role==='visitor') one('[data-biz-calendar]').onclick=()=>download('festival.ics','text/calendar;charset=utf-8',calendar(fields.visit))
}
document.addEventListener('submit',e=>{
  const form=e.target
  if (form.id!=='biz-form') return
  e.preventDefault()
  const values={}
  for (const [key,raw] of new FormData(form)) {
    const value=raw.trim()
    const input=form.elements.namedItem(key)
    if (input.required && !value) input.setCustomValidity('Заполните поле.')
    else if (input.type==='text' && value.length<2) input.setCustomValidity('Укажите не менее двух символов.')
    values[key]=value
  }
  if (form.reportValidity()) review(values)
})
// A dismissed draft must also be removed if its host keeps closed dialog content mounted.
document.addEventListener('close',e=>{
  if (e.target instanceof HTMLDialogElement && !e.target.open) {
    e.target.querySelector('#dialog-body .biz-register')?.remove()
  }
},true)
