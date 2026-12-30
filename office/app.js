const $=id=>document.getElementById(id)
const titles={winners:'Победители',packages:'Партнёрские пакеты',articles:'Новости',schedule:'Программа',cities:'Города',speakers:'Спикеры',drafts:'Черновики заявок'}
const roles={visitor:'Посетитель',partner:'Партнёр',sponsor:'Спонсор',exhibitor:'Экспонент',contestant:'Конкурсант',speaker:'Спикер',media:'СМИ'}
const labels={name:'Название или имя',region:'Регион',city:'Город',category:'Категория или номинация',season:'Год',plannedYear:'Планируемый год, если нет дат',status:'Статус',image:'Изображение',summary:'Описание',results:'Подтверждённые результаты',url:'Сайт',approved:'Подтверждено оргкомитетом',published:'Включить в сборку',id:'Идентификатор',role:'Тип заявки',icon:'Иконка',label:'Подпись',title:'Заголовок',audience:'Аудитория',offer:'Условия',example:'Пример',cta:'Текст кнопки',cost:'Стоимость',day:'Дата',date:'Дата',start:'Начало',end:'Завершение',venue:'Площадка',track:'Направление',description:'Описание',speakerId:'Идентификатор спикера',citySlug:'Код города',sample:'Пример расписания',slug:'Код страницы',type:'Тип события',coords:'Долгота, широта',theme:'Тема',body:'Текст',registration:'Показывать регистрацию',position:'Должность',photo:'Фото',bio:'Биография',topic:'Тема выступления',author:'Автор',alt:'Описание иллюстрации',documentUrl:'Ссылка на программу'}
let token,session,key,rows=[],revision,selected
const status=message=>$('status').textContent=message
async function api(action,params={}){
  const response=await fetch('/api',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,key,...params})})
  const result=await response.json()
  if(!response.ok)throw new Error(result.error)
  return result
}
window.onunhandledrejection=e=>{status(e.reason.message);e.preventDefault()}
function elem(tag,text,parent){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
}
$('login').onsubmit=async e=>{
  e.preventDefault()
  token=$('secret').value.trim()
  $('secret').value=''
  session=await api('login')
  $('login').hidden=true
  $('work').hidden=$('logout').hidden=false
  $('role').textContent={admin:'Администратор',editor:'Редактор',manager:'Координатор'}[session.role]
  $('build').hidden=session.role!=='admin'
  session.sections.forEach(k=>{const b=elem('button',titles[k],document.querySelector('nav'));b.onclick=()=>openList(k);b.dataset.key=k})
  await openList(session.sections[0])
}
$('logout').onclick=()=>location.reload()
$('build').onclick=async()=>{status('Идёт сборка…');status((await api('build')).message)}
function load(data){
  rows=data.rows
  revision=data.revision
  render()
}
async function openList(k){
  const data=await api('read',{key:k})
  key=k
  status('')
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.key===k))
  $('heading').textContent=titles[k]
  $('search').value=$('filter').value=''
  $('csv').hidden=$('filter').hidden=k!=='drafts'
  $('add').hidden=k==='drafts'
  $('file').accept=k==='drafts'?'.json,.csv':'.json'
  $('help').textContent=k==='drafts'?'Только тестовые данные. Загрузите CSV или JSON из формы сайта. Черновики хранятся до остановки сервера.':k==='winners'?'В сборку включаются только подтверждённые и отмеченные к публикации проекты.':'Сохранение обновляет исходные данные. Для обновления сайта нужна отдельная сборка.'
  if(k==='cities')$('help').textContent='Для запланированного города укажите только год. Когда даты подтверждены, очистите поле года и заполните обе даты. Затем можно открыть регистрацию.'
  load(data)
}
$('search').oninput=$('filter').onchange=render
$('filter').append(new Option('Все роли',''),...Object.entries(roles).map(([v,l])=>new Option(l,v)))
const matches=()=>rows.map((r,i)=>[r,i]).filter(([r])=>(!$('filter').value||r.role===$('filter').value)&&JSON.stringify(r).toLowerCase().includes($('search').value.toLowerCase()))
function render(){
  const items=matches()
  $('count').textContent='Записей в выборке — '+items.length+' из '+rows.length
  $('rows').replaceChildren()
  for(const [r,i] of items){
    const row=elem('div','',$('rows'));row.className='item'
    const info=elem('div','',row)
    elem('strong',r.contact?.name||r.name||r.title,info)
    elem('small',[r.published===false?'Скрыто':'',r.contact?.email,roles[r.role],r.day,r.start,r.plannedYear&&('В планах · '+r.plannedYear),r.region,r.season,r.category].filter(Boolean).join(' · '),info)
    elem('button',key==='drafts'?'Открыть':'Изменить',row).onclick=()=>edit(i)
    elem('button','Удалить',row).onclick=()=>{if(confirm('Удалить эту запись?'))return save(rows.filter((_,n)=>i!==n))}
  }
}
async function save(next){
  const current=key
  const result=await api('save',{rows:next,revision})
  if(key===current){load(result);status(key==='drafts'?'Список обновлён в памяти.':'Изменения сохранены в исходных данных.')}
}
const dialog=document.querySelector('dialog')
$('cancel').onclick=()=>dialog.close()
$('add').onclick=()=>edit(-1)
function edit(i) {
  selected=i
  const record=rows[i]??{}
  $('fields').replaceChildren()
  $('error').textContent=''
  dialog.querySelector('h2').textContent=titles[key]
  dialog.querySelector('button').hidden=key==='drafts'
  if(key==='drafts'){
    const preview=elem('textarea','',$('fields'));preview.className='wide';preview.readOnly=true;preview.rows=14;preview.value=JSON.stringify(record,null,2)
  }
  for(const field of session.spec[key]??[]){
    const k=field.replace('?',''),req=k===field,point=key==='cities'&&['coords','label'].includes(k)
    const label=elem('label',(point&&k==='label'?'Положение подписи X, Y':labels[k])+(req?' *':''),$('fields'))
    const many=['summary','results','body','audience','offer','description','example','bio'].includes(k)
    const choices=key==='winners'&&k==='category'?null:session.choices[k]
    const input=elem(choices?'select':many?'textarea':'input','',label)
    input.name=k
    if(choices)choices.forEach(v=>input.append(new Option(roles[v]||v,v)))
    if(many){label.className='wide';input.rows=k==='body'?9:3}
    if(['approved','published','sample','registration'].includes(k)){
      input.type='checkbox'
      input.checked=record[k]??(k==='sample'||k==='published'&&key!=='winners')
    }else{
      if(['day','date'].includes(k)||['start','end'].includes(k)&&key==='cities')input.type='date'
      if(['start','end'].includes(k)&&key==='schedule')input.type='time'
      if(k==='plannedYear'){input.inputMode='numeric';input.maxLength=4;input.pattern='20[0-9]{2}'}
      input.required=req
      input.value=record[k]??choices?.[0]??(k==='citySlug'?'moscow':'')
    }
  }
  dialog.showModal()
}
$('record').onsubmit=async e=>{
  e.preventDefault()
  if(key==='drafts')return
  const entry={...rows[selected]}
  for(const control of $('fields').querySelectorAll('[name]')){
    const k=control.name
    let val=control.type==='checkbox'?control.checked:control.value.trim()
    if(key==='cities'&&['coords','label'].includes(k)&&val)val=val.split(',').map(Number)
    entry[k]=val
  }
  const next=rows.slice()
  next[selected<0?next.length:selected]=entry
  try{await save(next);dialog.close()}catch(error){$('error').textContent=error.message}
}
const csvValue=v=>'"'+String(v).replace(/[\r\n]+/g,' ').replace(/^(\s*[=+@-])/,"'$1").replace(/"/g,'""')+'"'
function download(extension,content){
  const a=document.createElement('a')
  a.download=key+'.'+extension
  a.href=URL.createObjectURL(new Blob([content],{type:extension==='csv'?'text/csv':'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('json').onclick=()=>download('json',JSON.stringify(matches().map(([r])=>r),null,2))
$('csv').onclick=()=>download('csv','\ufeff'+[['Имя и фамилия','Электронная почта','Формат участия','Сезон','Данные JSON'],...matches().map(([r])=>[r.contact.name,r.contact.email,roles[r.role],r.season,JSON.stringify(r)])].map(row=>row.map(csvValue).join(';')).join('\r\n'))
function csvRows(text){
  const cells=text.trim().split(/\r?\n/).map(line=>[...line.matchAll(/"((?:[^"]|"")*)"(?:;|$)/g)].map(m=>m[1].replace(/""/g,'"')))
  const header=cells.shift()
  return cells.map(line=>{
    const obj=Object.fromEntries(header.map((field,i)=>[field,line[i]]))
    if(obj['Данные JSON'])return JSON.parse(obj['Данные JSON'])
    const role=Object.keys(roles).find(k=>roles[k]===obj['Формат участия'])
    if(!role)throw new Error('Выберите CSV из формы фестиваля.')
    return {status:'draft',role,season:obj['Сезон'],contact:{name:obj['Имя и фамилия'],email:obj['Электронная почта']},fields:obj}
  })
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const files=[...e.target.files];e.target.value=''
  const section=key
  const incoming=[]
  for(const file of files){
    if(file.size>4194304)throw new Error('Лимит 4 МБ.')
    const text=await file.text()
    const data=file.name.endsWith('.csv')&&section==='drafts'?csvRows(text):JSON.parse(text)
    incoming.push(...(Array.isArray(data)?data:[data]))
  }
  if(key!==section||!incoming.length)return
  if(confirm((section==='drafts'?'Добавить черновики':'Заменить список раздела')+' ('+incoming.length+')?')) await save(section==='drafts'?[...rows,...incoming]:incoming)
}
