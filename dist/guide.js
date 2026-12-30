import {topics, describeQuestion, matchingSessions, requestGuide} from './guide-core.js'
import {containsSecret, redactSensitive} from './privacy.js'

const panel=document.getElementById('guide')
const get=s=>panel.querySelector(s)
const form=get('form'), field=get('form input'), log=get('#guide-log')
const status=get('#guide-status'), consent=get('#guide-opt input')
const sessions=Array.from(document.querySelectorAll('#program .prg-item'),row=>({
  row,title:row.querySelector('.prg-content strong').textContent,venue:row.dataset.venue,
  time:row.querySelector('.prg-time').textContent,date:row.dataset.date
}))
const local = {
  program:'Павильон № 55 и площадь Промышленности — ориентиры фестиваля. Выберите интерес или напишите, в какой день хотите прийти.',
  movement:'Начните с разминки или прогулки у площади Промышленности. Возьмите воду и удобную обувь. Нагрузку можно обсудить с тренером.',
  sleep:'В лектории можно узнать о свете и режиме сна. Подумайте, какие вечерние привычки помогают вам отдыхать.',
  nutrition:'Загляните в лекторий и на экомаркет. В интерактивной тарелке можно собрать пример обеда из сезонных продуктов.',
  family:'Для совместного дня подойдут семейная зарядка и «Эко-детектив». На площадке уточните у ведущего возрастные ограничения.',
  checkups:'В зоне бесплатных чекапов уточните доступные измерения и подготовку к ним. Результаты обсудите с врачом.',
  energy:'В квесте четыре вопроса о привычках и один о цели визита. Ответы помогут выбрать три остановки для вашего дня на ВДНХ.',
  eco:'Вставьте список ингредиентов с упаковки без личных данных. Например, «молоко, сахар, инулин, ароматизатор». Проверю знакомые названия на этом устройстве.',
  venue:'От метро «ВДНХ» идите к арке Главного входа. Дальше ориентируйтесь на площадь Промышленности и ракету «Восток». Рядом павильон № 55 «Электрификация».',
  visit:'Плановые даты — 13–15 августа 2027 года. Вход бесплатный по предварительной регистрации. Сейчас можно заполнить и сохранить черновик. Билеты пока не выдаются.',
  partners:'Варианты для компании включают участие со стендом, поддержку программы и информационное партнёрство. Сравните форматы в конструкторе.',
  contest:'В заявке опишите задачу, кому помогает проект и как вы оцениваете результат. Предварительный срок подачи — 15 июля 2027 года.',
  medical:'Я помогаю выбрать события фестиваля и читать этикетки. Вопросы о симптомах, аллергиях, препаратах или лечении обсудите с врачом.',
  unknown:'Уточните, чем помочь. Я могу найти событие по дате и теме, показать путь к павильону или разобрать состав продукта.'
}
const actions = {
  energy:['Пройти квест','energy'], eco:['Играть в «Эко-детектив»','eco'], venue:['Открыть схему','route'],
  nutrition:['Собрать тарелку','plate'], visit:['Подготовить черновик','visitor'],
  partners:['Сравнить форматы','#partners'], contest:['Условия конкурса','#competition'],
  program:['Вся программа','#program'], family:['Начать «Эко-детектив»','eco']
}
let pending,probe,context=''
function element(parent,tag,name,text){
  const el=document.createElement(tag)
  el.className=name
  el.textContent=text
  parent.append(el)
  return el
}
function choice(parent,text,fn){
  const b=element(parent,'button','guide-option',text)
  b.type='button';b.onclick=fn
  return b
}
function promptOptions(parent,keys){
  const choices=element(parent,'div','guide-choices','')
  for(const k of keys)choice(choices,topics[k],()=>answer(topics[k],k))
}
function closeForAction(){
  panel.close()
  if(document.getElementById('modal').open)window.closeDialog()
}
function go(target){
  closeForAction()
  if(target.startsWith('#')){location.hash=target;return}
  const selector=target==='visitor'?'[data-register="visitor"]':target==='route'?'[data-route]':target==='energy'?'[data-energy]':'[data-activity="'+target+'"]'
  document.querySelector(selector)?.click()
}
function selectSession({row,date}){
  closeForAction()
  for(const selector of document.querySelectorAll('#program select[data-filter]'))selector.value=''
  document.querySelector('#program [data-day="'+date+'"]')?.click()
  document.querySelector('#program select')?.dispatchEvent(new Event('change'))
  row.open=true
  row.scrollIntoView({block:'center'})
  row.querySelector('summary').focus({preventScroll:true})
}
function cancelAdvice(){
  if(!pending)return
  pending.abort.abort()
  pending.box.remove()
  pending=null
}
async function additional(intent,parent){
  if(!consent.checked||!Object.hasOwn(topics,intent))return
  const abort=new AbortController()
  const timer=setTimeout(()=>abort.abort(),12000)
  const box=element(parent,'p','guide-ai','ИИ составляет подсказку…')
  pending={abort,box}
  try{
    const message=await requestGuide(intent,abort.signal)
    if(pending?.abort!==abort||!panel.open)return
    if(!message||containsSecret(message))throw Error()
    box.textContent='Совет ИИ · '+redactSensitive(message)
  }catch{
    if(pending?.abort===abort)box.textContent='ИИ временно недоступен. Подборка гида работает автономно.'
  }finally{
    clearTimeout(timer)
    if(pending?.abort===abort)pending=null
  }
}
function answer(text,explicit,fromQuest=false){
  cancelAdvice()
  while(log.children.length>18)log.firstElementChild.remove()
  const question=describeQuestion(text,explicit,context)
  if(!question){
    element(log,'div','guide-msg','Сообщение удалено. Задайте вопрос без контактов, личных данных, ссылок и секретных ключей.')
    log.scrollTop=log.scrollHeight
    return
  }
  const {topic,day,found,label}=question
  const self=element(log,'div','guide-msg guide-self',fromQuest?'События для моего маршрута':label)
  const bubble=element(log,'div','guide-msg','')
  context=topic
  if(fromQuest)element(bubble,'strong','','Из вашего квеста · '+topics[topic])
  if(topic==='eco'&&found.length){
    element(bubble,'strong','','Что видно по этикетке')
    for(const item of found){
      const p=element(bubble,'p','','')
      element(p,'b','',item.name+'. ')
      p.append(item.help)
    }
    element(bubble,'small','','Разбор по словарю. Он не охватывает все ингредиенты и не оценивает безопасность продукта.')
  }else element(bubble,'p','',local[topic])
  const rows=matchingSessions(sessions,topic,day)
  if(rows.length){
    element(bubble,'small','','Предварительная программа · Москва')
    for(const item of rows){
      const button=choice(bubble,item.title,()=>selectSession(item))
      button.classList.add('guide-session')
      element(button,'span','',Number(item.date.slice(8))+' августа · '+item.time+' · '+item.venue)
    }
  }else if(day&&matchingSessions(sessions,topic,'').length){
    element(bubble,'p','','На этот день в подборке пока нет совпадений. Посмотрите программу других дней.')
  }
  if(actions[topic])choice(bubble,actions[topic][0]+' ↗',()=>go(actions[topic][1]))
  // The personal route and the inferred area of interest stay on this device.
  if(!fromQuest)additional(topic,bubble)
  promptOptions(bubble,topic==='program'||topic==='unknown'?['movement','family','nutrition','checkups','sleep','contest']:['program','venue','energy','eco'].filter(k=>k!==topic))
  log.scrollTop=self.offsetTop-12
}
async function openGuide(topic,interest){
  if(panel.open)return
  panel.showModal()
  const welcome=element(log,'div','guide-msg','')
  element(welcome,'strong','','Чем займёмся на ВДНХ?')
  element(welcome,'p','','Помогу составить план дня, найти павильон № 55 или разобраться в составе продукта.')
  promptOptions(welcome,['program','venue','visit','energy','eco'])
  if(topic==='energy'&&Object.hasOwn(topics,interest)){
    answer(topics[interest],interest,true)
  }else if(Object.hasOwn(topics,topic))answer(topics[topic],topic)
  if(document.documentElement.hasAttribute('data-static-host'))return
  probe=new AbortController()
  const check=probe
  const timer=setTimeout(()=>check.abort(),2500)
  try{
    const res=await fetch('/api/guide/status',{signal:check.signal,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
    if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))return
    const {available}=await res.json()
    if(available===true&&probe===check&&panel.open){
      get('#guide-opt').hidden=false
      status.textContent='Автономно · ИИ доступен'
    }
  }catch{/* The guide also works on a static host. */}
  finally{clearTimeout(timer)}
}
form.onsubmit=e=>{
  e.preventDefault()
  const text=field.value.trim()
  field.value=''
  if(text)answer(text)
}
consent.onchange=()=>{
  status.textContent=consent.checked?'ИИ подключён · только код темы':'Автономно · ИИ доступен'
  if(!consent.checked)cancelAdvice()
}
panel.addEventListener('close',()=>{
  cancelAdvice();probe?.abort();context=''
  log.replaceChildren();field.value='';consent.checked=false
  get('#guide-opt').hidden=true;status.textContent='Автономный режим'
})
get('.guide-x').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close()}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-guide]')
  if(button)openGuide(button.dataset.guide,button.dataset.interest)
})

// Do not cover the cards or the rotation controls with a second launcher.
// The compact chip in the hero yields to the floating button further down.
const dock=document.querySelector('.guide-inline')
const floating=document.querySelector('.guide-fab')
if('IntersectionObserver' in window&&dock){
  new IntersectionObserver(([entry])=>{
    floating.hidden=entry.isIntersecting||entry.boundingClientRect.top>=0
  },{rootMargin:'10px 0px 0px 0px'}).observe(dock)
}else floating.hidden=false
