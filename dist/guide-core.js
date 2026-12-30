// Keep the original message, eligibility and self-assessment on this device.
// Only identifiers from this fixed vocabulary can cross the API boundary.
import {redactSensitive} from './privacy.js'

export const topics = Object.freeze({
  program:'Подобрать события', movement:'Движение', sleep:'Сон и отдых',
  nutrition:'Питание', family:'С детьми', checkups:'Чекапы',
  energy:'Индекс энергии', eco:'Разобрать состав', venue:'Как добраться',
  visit:'Бесплатный вход', partners:'Партнёрство', contest:'Конкурс проектов'
})
const rules=[
  ['eco',/состав(?:е|а|ом|ы|ов)?(?:$|\P{L})|ингредиент|эко|зел[её]н|добавк|маркировк|сироп|сахар|фруктоз|этикет|подсласти|красител|ароматиз|[еe][ -]?\d{3}/iu],
  ['energy',/энерг|калькулятор|паспорт|индекс|квест/iu],
  ['venue',/как (?:дойти|пройти|проехать|приехать)|(?:^|\P{L})добрать|адрес|метро|транспорт|шаттл|ракет[аеуы]|дорог|входная арка|(?:^|\P{L})отел|гостиниц|ночев|промокод/iu],
  ['partners',/партн[ёе]р|выставк|экспонент|спонсор|сми/iu],
  ['contest',/конкурс|проект|номинац/iu],
  ['visit',/сколько стоит|билет|регист|платн|вход|(?:^|\P{L})цен[аыуе]/iu],
  ['sleep',/(?:^|\P{L})(?:сон|сн[ауеы]|сном)(?:$|\P{L})|отдых|высып|спать|бессон/iu],
  ['family',/семь|семе|родител|дет[ьеи]|реб[её]|внук/iu],
  ['checkups',/чек.?ап|консультац|врач|осмотр|показател|диагност|профилакт/iu],
  ['nutrition',/питан|(?:^|\P{L})ед[ауые](?:$|\P{L})|поест|овощ|фрукт|рацион|меню|полезн|тарелк|продукт/iu],
  ['movement',/движ|заряд|размин|ходьб|гуля|трениров|спорт|активн|йог/iu],
  ['venue',/где|павильон|\b55\b/iu],
  ['program',/программ|событи|заняти|посетить|расписан|август|когда|лекци|куда|маршрут|^1[345]$/iu]
]
export function classify(text) {
  if(/назнач|препарат|диагноз|(?:^|\P{L})леч[ие]|болит|симптом|дозиров|лекарств|таблетк|аллерги/iu.test(text))return 'medical'
  return rules.find(([,re])=>re.test(text))?.[0]??'unknown'
}
const labels=[
  [/сахар|сироп|паток|декстроз|фруктоз|глюкоз|(?:^|\P{L})м[ёе]д[ау]?(?:$|\P{L})/iu,'Сахар и сиропы','Проверьте, сколько разных подсластителей в списке. Для сравнения берите одинаковую массу продукта.'],
  [/ароматиз|ванилин/iu,'Ароматизатор','Он придаёт запах. Содержание настоящих ягод или фруктов уточняйте отдельно.'],
  [/инулин|клетчатк|отруб|пектин|цельнозерн/iu,'Пищевые волокна','Инулин, пектин, отруби и цельные злаки могут быть источниками клетчатки. Ищите её количество в таблице пищевой ценности.'],
  [/соль|натри[яй]/iu,'Соль и натрий','Сравните количество соли на 100 г и учтите размер порции. Не все соединения натрия являются поваренной солью.'],
  [/закваск|бифидо|лактоба/iu,'Закваска','Проверьте, указаны ли микроорганизмы и условия хранения. Слово «био» само по себе ничего не говорит о количестве живых культур.'],
  [/[еe][ -]?\d{3}|консервант|эмульгатор|красител/iu,'Пищевые добавки','Индекс E обозначает конкретное вещество. Сам код не определяет безопасность всего продукта. Сверьте назначение добавки по этикетке.'],
  [/пальмов|гидроген|маргарин/iu,'Растительные жиры','Уточните тип масла и способ обработки. Пальмовое масло и частично гидрогенизированные жиры — разные ингредиенты.'],
  [/молок|молоч|орех|арахис|пшениц|глютен|кунжут|соев|яйц/iu,'Аллергены','Посмотрите выделенные ингредиенты и предупреждение о возможных следах. Этот разбор не проверяет продукт на безопасность при аллергии.']
]
export function ingredients(text){
  return labels.filter(([regex])=>regex.test(text)).map(([,name,help])=>({name,help}))
}
const festivalDay=text=>text.match(/(?:^|[^\d.:])(1[345])(?:$|[^\d:])/u)?.[1]||''
const allowed=intent=>typeof intent==='string'&&Object.hasOwn(topics,intent)
// Only labels from local dictionaries may reach chat history. A free-form
// question, even one with an unrecognised name, is never echoed or sent.
export function describeQuestion(text,explicit,context){
  const clean=text.normalize('NFKC').trim()
  if(!clean||redactSensitive(clean)!==clean||clean.includes('[скрыто]'))return null
  const intent=allowed(explicit)?explicit:classify(clean)
  const found=ingredients(clean)
  const topic=!explicit&&intent!=='medical'&&found.length&&
    (context==='eco'||intent==='unknown'||found.length>1)?'eco':intent
  const day=festivalDay(clean)
  const label=topics[topic]??(topic==='medical'?'Вопрос о здоровье':'Вопрос гиду')
  return {topic,day,found,label:label+(day?' · '+day+' августа':'')}
}
const byTheme={
  sleep:/сон|сна|отдых/iu, movement:/ходьб|размин|зарядк|прогул|трениров/iu,
  nutrition:/питани|продукт|этикетк/iu, eco:/этикетк|состав|экологич/iu,
  checkups:/осмотр|консультац|чекап/iu, family:/семе|семь|дет[иье]/iu, contest:/проект/iu
}
export function matchingSessions(rows,topic,text){
  const day=festivalDay(text)
  const theme=Object.hasOwn(byTheme,topic)?byTheme[topic]:null
  if(!theme&&topic!=='program')return []
  return rows.filter(r=>(!theme||theme.test(r.title+' '+r.venue))&&(!day||r.date.endsWith('-'+day))).slice(0,3)
}
export async function requestGuide(intent,signal){
  if(!allowed(intent))return ''
  const res=await fetch('/api/guide',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({intent}),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal})
  if(!res.ok || !res.headers.get('Content-Type')?.includes('application/json'))return ''
  const {answer}=await res.json()
  return typeof answer==='string'&&answer.length<=1200?answer.trim():''
}
