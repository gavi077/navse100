import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {classify, describeQuestion, ingredients, matchingSessions, requestGuide, topics} from '../dist/guide-core.js'

test('The browser uses exactly the twelve public topics from the FCC adapter',()=>{
  const source=readFileSync(new URL('../server/guide.py',import.meta.url),'utf8')
  const serverTopics=Array.from(source.matchAll(/^    "([a-z]+)": \("/gm),m=>m[1])
  assert.equal(serverTopics.length,12)
  assert.deepEqual(serverTopics.sort(),Object.keys(topics).sort())
  for(const [intent,label] of Object.entries(topics))assert.equal(classify(label),intent,label)
  const samples={
    program:'Хочу составить маршрут на 14 августа',
    movement:'Где состоится утренняя зарядка?',
    sleep:'Хотелось узнать о сне',
    nutrition:'Подскажите лекцию о питании',
    family:'Что посмотреть с детьми?',
    checkups:'Где пройти чекап?',
    energy:'Рассчитать индекс энергии',
    eco:'Разберите состав продукта',
    venue:'Как добраться до павильона № 55?',
    visit:'Вход бесплатный?',
    partners:'Интересуют форматы для партнёров',
    contest:'Подам проект на конкурс',
    medical:'Какое лекарство принять?',
    unknown:'Здравствуйте!'
  }
  for(const [intent,text] of Object.entries(samples))assert.equal(classify(text),intent,text)
})

test('Questions, contact information and names do not enter history',()=>{
  for(const message of [
    'Напишите мне на person@example.org про билет', 'Мой номер +7 (900) 000-00-00',
    'Меня зовут Гость', 'Мой пароль: qwerty', 'мой адрес Москва', 'www.example.org',
    'телефон ７９０００００００００', 'Пришлите на @example'
  ])assert.equal(describeQuestion(message),null)
  const info=describeQuestion('анна иванова хочет лекцию о сне 14 августа')
  assert.deepEqual(info,{topic:'sleep',day:'14',found:[],label:'Сон и отдых · 14 августа'})
  assert.equal(describeQuestion('Встреча в 14:00').day,'')
  assert.equal(describeQuestion('У меня аллергия на молоко и сахар').topic,'medical')
  assert.equal(describeQuestion('Мне нужен врач', 'toString').topic,'checkups')
})

test('Ingredient analysis is local and reports only recognised categories',()=>{
  const result=describeQuestion('молоко, сахар, инулин, ароматизатор, E-330',null,'eco')
  assert.equal(result.topic,'eco')
  assert.deepEqual(result.found.map(i=>i.name),[
    'Сахар и сиропы','Ароматизатор','Пищевые волокна','Пищевые добавки','Аллергены'
  ])
  assert.equal(describeQuestion('овсяные отруби').topic,'eco')
  assert.equal(ingredients('медицинский осмотр').length,0)
  assert.equal(ingredients('сахар, мёд, патока, сироп').length,1)
})

test('A local interest opens named sessions with full date, venue and timing',()=>{
  const rows=[
    {title:'Сон и ритм большого города',venue:'Лекторий',date:'2027-08-14',time:'11:00–11:45'},
    {title:'Семейная зарядка',venue:'Открытые тренировки',date:'2027-08-15',time:'10:00–10:30'},
    {title:'Чтение этикетки',venue:'Экомаркет',date:'2027-08-13',time:'13:00–13:45'}
  ]
  assert.deepEqual(matchingSessions(rows,'sleep','14'),[rows[0]])
  assert.deepEqual(matchingSessions(rows,'sleep','15 августа'),[])
  assert.deepEqual(matchingSessions(rows,'family',''),[rows[1]])
  assert.deepEqual(matchingSessions(rows,'movement','15 августа'),[rows[1]])
  assert.deepEqual(matchingSessions(rows,'eco','13'),[rows[2]])
  assert.deepEqual(matchingSessions(rows,'program',''),rows)
  assert.deepEqual(matchingSessions(rows,'toString',''),[])
})

test('Only allowlisted strings go to the same-origin guide endpoint',async t=>{
  const controller=new AbortController()
  const fetch=t.mock.method(globalThis,'fetch',async (url,options)=>{
    assert.equal(url,'/api/guide')
    assert.equal(options.method,'POST')
    assert.equal(options.signal,controller.signal)
    assert.equal(options.credentials,'omit')
    assert.equal(options.redirect,'error')
    assert.equal(options.referrerPolicy,'no-referrer')
    assert.deepEqual(options.headers,{'Content-Type':'application/json'})
    return Response.json({answer:'Выберите день'})
  })
  for(const bad of [null,undefined,'medical','unknown','program ','__proto__','constructor',['eco'],{intent:'energy'},'guest@example.org']){
    assert.equal(await requestGuide(bad,controller.signal),'')
  }
  assert.equal(fetch.mock.callCount(),0)
  for(const intent of Object.keys(topics)){
    assert.equal(await requestGuide(intent,controller.signal),'Выберите день')
    const args=fetch.mock.calls.at(-1).arguments
    assert.deepEqual(JSON.parse(args[1].body),{intent})
  }
})

test('Unusable, oversized and failed responses fall back locally',async t=>{
  const responses=[new Response('<html>'),Response.json({answer:'a'.repeat(1201)}),
    Response.json({answer:'discard'},{status:503}),Response.json({answer:['unexpected']})]
  t.mock.method(globalThis,'fetch',async ()=>responses.shift())
  while(responses.length)assert.equal(await requestGuide('program'),'')
})
