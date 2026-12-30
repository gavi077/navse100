// node --test tests/privacy.mjs
// Set PRIVACY_BROWSER=1 to opt in to the Playwright interaction check.
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import test from 'node:test'
import { containsSecret, redactSensitive, draftFieldError, draftCsv } from '../dist/privacy.js'
import { partners, exhibitors, competition, winners } from '../business.mjs'

test('mask contacts and documents without suppressing festival details',()=>{
  for (const message of [
    '+7 (000) 123-45-67', '000-000-000 00', '1234 0000 0000 0000',
    'guest+demo@example.test', '@guest_test', 'guest @ example.test', 'паспорт 00 00 123456',
    'мой адрес: ул. Примерная, 1', 'ФИО:Тестовый Гость', 'диагноз: пример',
    '＋７（０００）１２３４５６７', 'guest＠example.test'
  ]) {
    assert.equal(redactSensitive(message),'[скрыто]')
    assert.ok(draftFieldError({type:'textarea'},message))
  }
  for (const message of [
    'Где павильон № 55?', 'Когда 13–15 августа 2027 года?', 'Факт-паспорт фестиваля',
    'Эко-детектив', 'Как пройти к фонтану?', 'Сколько стоит участие в конкурсе?'
  ]) assert.equal(redactSensitive(message),message)
})

test('recognized secrets cannot enter any field',()=>{
  const samples=[
    'токен = пример', 'па\u200bроль: пример', 'secret=demo',
    'api_key: example', '-----BEGIN '+'PRIVATE KEY-----', 'Bearer example',
    'https://test:demo@example.test/', 'cookie: demo', 'код из смс 0000',
    'sk-'+'or-v1-'+'x'.repeat(20), '1a'.repeat(24)
  ]
  for(const sample of samples) {
    assert.ok(containsSecret(sample))
    assert.equal(redactSensitive(sample),'[скрыто]')
    for(const type of ['text','email','url','textarea','number','select']) {
      assert.match(draftFieldError({type},sample),/ключ/)
    }
  }
  const site={type:'url',optional:true}
  for(const url of ['https://example.test/?a=1','https://example.test/#data','javascript:void(0)','https://example.test/a%40b.test','https://example.test/%2540','https://example.test/%2B70001234567']) {
    assert.ok(draftFieldError(site,url))
  }
  assert.equal(draftFieldError(site,'https://example.test/проект'),'')
  assert.equal(draftFieldError(site,''),'')
  assert.equal(draftFieldError({type:'email'},'guest@example.test'),'')
  assert.ok(draftFieldError({options:['Чекапы']},'unknown'))
  assert.equal(draftFieldError({type:'number'},'24.5'),'')
  for(const value of ['0','0.01','4.02','100001'])assert.ok(draftFieldError({type:'number'},value))
})

test('spreadsheet protection and quoted CSV with BOM',()=>{
  const draft={season:2027,status:'draft',consent:{text:'Согласие',timestamp:'2027-01-01'}}
  for(const value of ['=1+1','+1','  -1','\t@1','\u200b=1','\r\n＝1','\u0001@1']) {
    const csv=draftCsv(draft,[['Проект',value],['Идея','Один;\n"два"']])
    assert.ok(csv.startsWith('\ufeff'))
    const rows=csv.trim().split(/\r?\n/)
    assert.equal(rows.length,2)
    assert.ok(rows[1].startsWith('"2027";"Черновик";"\''))
    assert.ok(rows[1].includes('"Один; ""два"""'))
  }
})

const require=createRequire(import.meta.url)
let chromium
try { if(process.env.PRIVACY_BROWSER==='1') chromium=require('playwright').chromium } catch (error) {
  if (error.code!=='MODULE_NOT_FOUND') throw error
}
const executablePath=process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : chromium?.executablePath())
const skip=process.env.PRIVACY_BROWSER!=='1' ? 'Optional. Set PRIVACY_BROWSER=1' :
  !chromium || !existsSync(executablePath) ? 'Requires Playwright and Chromium' : false
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')

test('seven local-only roles, configurator, consent, cleanup and office import', {skip}, async t=>{
  const browser=await chromium.launch({executablePath})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:375,height:780},reducedMotion:'reduce'})
  page.setDefaultTimeout(3800)
  const failures=[]
  page.on('pageerror',()=>failures.push('script error'))
  const markup=`<!doctype html><html lang="ru"><meta charset="utf-8">
    <link rel="stylesheet" href="/base.css"><link rel="stylesheet" href="/business.css">
    <body><div id="more" hidden></div><button data-register="visitor">Форма</button>
    ${partners}${exhibitors}${competition}${winners}
    <dialog id="modal"><button class="modal-close" data-close>×</button><div id="dialog-body"></div></dialog>
    <script type="module" src="/site.js"></script><script type="module" src="/business.js"></script></body></html>`
  // Resolve assets only from the checkout and reject all network traffic.
  await page.route('**/*',route=>{
    const {origin,pathname}=new URL(route.request().url())
    if (origin==='https://local.test' && route.request().method()==='GET') {
      if(pathname==='/') return route.fulfill({contentType:'text/html',body:markup})
      if(/^\/(?:[\w-]+\.(?:js|css)|assets\/[\w-]+\.woff)$/.test(pathname)) {
        return route.fulfill({path:new URL('../dist'+pathname,import.meta.url).pathname})
      }
    }
    failures.push('unexpected request')
    return route.abort()
  })
  const office=await browser.newPage()
  await office.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/') return route.fulfill({contentType:'text/html',body:read('office/index.html')})
    if(path==='/app.js') return route.fulfill({contentType:'text/javascript',body:read('office/app.js')+'\nwindow.csvRows=csvRows'})
    return route.abort()
  })
  await office.goto('https://office.test/')
  const originalURL='https://local.test/?utm_source=untrusted'
  await page.goto(originalURL)
  const $=selector=>page.locator(selector).first()
  const click=selector=>$(selector).click()
  const download=async selector=>{
    const [file]=await Promise.all([page.waitForEvent('download'),click(selector)])
    const raw=readFileSync(await file.path(),'utf8')
    await file.delete()
    return raw
  }
  for (const role of ['visitor','partner','sponsor','exhibitor','contestant','speaker','media']) {
    await click('[data-register=visitor]')
    await $('[data-biz-role]').selectOption(role)
    await click('[data-biz-example]')
    await click('#biz-form button[type=submit]')
    assert.equal(await $('[data-biz-show]').count(),0)
    await $('[name=consent]').check()
    await $('[name=name]').fill('пароль: пример')
    await click('#biz-form button[type=submit]')
    assert.equal(await $('[data-biz-show]').count(),0)
    await $('[name=name]').fill('Гость Фестиваля')
    await click('#biz-form button[type=submit]')
    await $('[data-biz-show]').waitFor()
    assert.ok(!(await $('#dialog-body').innerHTML()).includes('guest@example.com'))
    await click('[data-biz-show]')
    assert.match(await $('#biz-preview').innerText(),/guest@example.com/)
    await click('[data-biz-show]')
    assert.equal(await $('#biz-preview').textContent(),'')
    const json=await download('[data-biz-json]')
    const csv=await download('[data-biz-csv]')
    const draft=JSON.parse(json)
    assert.equal(draft.role,role)
    assert.equal(draft.status,'draft')
    assert.equal(draft.consent.accepted,true)
    assert.equal(draft.consent.scope,'local-draft')
    assert.ok(!csv.includes('untrusted'))
    const imported=await office.evaluate(raw=>window.csvRows(raw),csv)
    assert.deepEqual(imported,[draft])
    await click('[data-biz-edit]')
    assert.ok(!await $('[name=consent]').isChecked())
    await $('[name=consent]').check()
    await $('[data-biz-role]').selectOption(role==='visitor'?'partner':'visitor')
    assert.ok(!await $('[name=consent]').isChecked())
    await click('[data-close]')
    await $('#biz-form').waitFor({state:'detached'})
  }
  await click('[data-config-role=sponsor]')
  await $('.biz-choice [data-config-role=exhibitor]').click()
  await $('[name=area]').fill('24.5')
  await $('[name=equipment]').selectOption({index:1})
  await click('#biz-config button')
  assert.equal(await $('#biz-form [name=area]').inputValue(),'24.5')
  assert.equal(await $('#biz-form [name=equipment]').inputValue(),'Доступ к сети и розетки')
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  assert.equal(await $('#biz-form').count(),0)
  assert.equal(page.url(),originalURL)
  assert.ok(await page.evaluate(()=>localStorage.length===0&&sessionStorage.length===0))
  assert.deepEqual(failures,[])
})

// Test actual form declarations, validation and export handlers in Node. No
// web server, model, browser, install or downloaded file is needed.
test('all seven drafts round-trip through the office CSV importer without a browser',async t=>{
  const csvRows=runInNewContext(read('office/app.js')+'\n;csvRows',{
    JSON,window:{},Option:class {},
    document:{getElementById:()=>({append(){}}),querySelector:()=>({})}
  })
  const listeners={},buttons=new Map()
  const document={
    querySelectorAll:()=>[],
    querySelector(selector){return buttons.get(selector)??null},
    addEventListener(name,handler){(listeners[name]??=[]).push(handler)},
    createElement:()=>({click(){},remove(){}}),body:{append(){}}
  }
  let html='',file
  const window={addEventListener(){},showDialog(value){html=value}}
  // Synthetic controls exercise the same allowlist and exports as the page.
  const submit=target=>listeners.submit.forEach(handler=>handler({target,preventDefault(){}}))
  const input=value=>({value,setCustomValidity(error){this.error=error}})
  const download=async type=>{
    buttons.get('[data-biz-'+type+']').onclick()
    return file.text()
  }
  for (const selector of ['#biz-preview','[data-biz-show]','[data-biz-edit]','[data-biz-clear]',
    '[data-biz-json]','[data-biz-csv]','[data-biz-calendar]']) buttons.set(selector,{})
  t.mock.method(URL,'createObjectURL',blob=>{file=blob;return 'blob:offline'})
  t.mock.method(globalThis,'fetch',()=>assert.fail('registration must not use the network'))
  globalThis.document=document
  globalThis.window=window
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  await import('../dist/business.js')
  const multiline='Первая строка; "цитата"\nВторая строка\u2028Продолжение'
  const roles={
    visitor:{visit:'13 августа'},
    partner:{organisation:'Пример',format:'Инфопартнёр',idea:multiline},
    sponsor:{organisation:'Пример',zone:'Лекторий долголетия',support:'Оборудование',branding:'Оформление зоны',idea:multiline},
    exhibitor:{organisation:'Пример',area:'24.5',demo:'Консультации',equipment:'Доступ к сети и розетки',product:multiline},
    contestant:{project:'Пример',region:'Москва',summary:multiline},
    speaker:{organisation:'Пример',job:'Тренер',talk:multiline},
    media:{organisation:'Пример',job:'Редактор',report:'Интервью'}
  }
  const contact={name:'Тестовый Гость',email:'guest@example.test'}
  for(const [role,fields] of Object.entries(roles)){
    const controls=Object.fromEntries(Object.entries({role,url:'',...contact,...fields,utm_source:'unknown-field'}).map(([k,v])=>[k,input(v)]))
    controls.consent={checked:false}
    const form={id:'biz-form',elements:{namedItem:key=>controls[key]},
      reportValidity:()=>!Object.values(controls).some(field=>field.error)}
    const change={target:{form,value:role,matches:selector=>selector==='[data-biz-role]'}}
    for(const handler of listeners.change)handler(change)
    assert.match(html,/method="dialog"/)
    assert.match(html,/name="consent" required/)
    for(const key of Object.keys(fields))assert.ok(html.includes('name="'+key+'"'),role+' '+key)
    html=''
    submit(form)
    assert.equal(html,'','requires explicit consent')
    controls.consent.checked=true
    controls.name.value='пароль: пример'
    submit(form)
    assert.equal(html,'','reject secrets')
    controls.name.value=contact.name
    submit(form)
    assert.match(html,/Черновик готов/)
    assert.ok(!html.includes(contact.email))
    const draft=JSON.parse(await download('json'))
    assert.equal(draft.role,role)
    assert.equal(draft.status,'draft')
    assert.deepEqual(draft.fields,fields)
    assert.deepEqual(draft.contact,contact)
    assert.equal(draft.consent.accepted,true)
    assert.equal(draft.consent.scope,'local-draft')
    const csv=await download('csv')
    assert.ok(!csv.includes('unknown-field'))
    assert.deepEqual(Array.from(csvRows(csv)),[draft])
  }
  // The configurator passes only the selected fields to the right role.
  t.mock.method(globalThis,'FormData',function(form){
    return Object.entries(form.elements).filter(([,control])=>control.value)
      .map(([key,control])=>[key,control.value])
  })
  for(const [role,keys] of [['exhibitor',['area','demo','equipment']],['sponsor',['zone','support','branding']]]) {
    const elements=Object.fromEntries(keys.map(key=>[key,{...input(roles[role][key]),validity:{valid:true}}]))
    elements.namedItem=key=>elements[key]
    const actions={},estimate={}
    buttons.set('#biz-config',{
      elements,reportValidity:()=>keys.every(key=>!elements[key].error),
      querySelector:selector=>selector==='output'?estimate:null,
      addEventListener(name,fn){actions[name]=fn}
    })
    const option={dataset:{configRole:role},matches:()=>false}
    const target={closest:s=>s==='[data-config-role]'?option:null}
    listeners.click.forEach(fn=>fn({target,preventDefault(){}}))
    assert.match(html,/id="biz-config"/)
    assert.doesNotMatch(html,/name="(?:name|email)"/)
    assert.ok(estimate.textContent.includes(elements[keys[1]].value))
    actions.submit({preventDefault(){}})
    assert.match(html,/id="biz-form"/)
    assert.ok(html.includes('value="'+role+'" selected'))
    for(const key of keys){
      const selected=key==='area'?'value="24.5"':'selected>'+elements[key].value+'<'
      assert.ok(html.includes(selected),role+' '+key)
    }
  }
})
