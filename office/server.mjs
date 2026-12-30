import {createServer} from 'node:http'
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {packages,winnerRecords} from '../business.mjs'
import * as program from '../program.mjs'
import * as editorial from '../editorial.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const data=join(root,'data')
const initial={packages,winners:winnerRecords,speakers:program.speakerProfiles,schedule:program.scheduleRecords,cities:program.cityRecords,articles:editorial.articleRecords??editorial.articles}
const structure={
  winners:'season name region city category status image summary results url? approved published',
  packages:'id role icon label title audience offer example cta cost?',
  schedule:'day start end venue track name description citySlug documentUrl? speakerId? sample published?',
  cities:'slug name region type start? end? plannedYear? venue coords label? theme title body documentUrl? registration? published?',
  speakers:'id name position photo bio topic url? published?',
  articles:'slug category title description date author image alt body published?'
}
const spec=Object.fromEntries(Object.entries(structure).map(([k,v])=>[k,v.split(' ')]))
const access={admin:[...Object.keys(spec),'drafts'],editor:['articles','schedule','cities','speakers'],manager:['drafts']}
const fail=(msg,code=400)=>{throw Object.assign(new Error(msg),{status:code})}
const verify=(condition,msg)=>{if(!condition)fail(msg)}
const safeAddress=/^(?:https:\/\/[^\s"'<>\\]+|\/(?!\/)[^\s"'<>\\]*)$/
const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const choices={role:['partner','sponsor','exhibitor'],icon:['talk','spark','expo','press'],theme:['park','forest','sea','mountains','peaks']}
choices.category=editorial.categories??Array.from(new Set(initial.articles.map(a=>a.category)))
function validate(key,rows) {
  verify(Array.isArray(rows)&&rows.length<=2000,'Нужен список до 2000 записей.')
  if(['packages','schedule','cities'].includes(key))verify(rows.some(r=>r.published!==false),'Оставьте хотя бы одну доступную запись.')
  const unique=new Set()
  return rows.map((row,i)=>{
    const out={}
    verify(row&&Object.keys(row).every(k=>spec[key].includes(k)||spec[key].includes(k+'?')),'Есть неизвестные поля. Проверьте формат данных.')
    for(const attr of spec[key]) {
      const k=attr.replace('?',''),v=row[k],at='Строка '+(i+1)+', поле '+k
      if(attr.endsWith('?')&&(v==null||v===''))continue
      if(['approved','published','sample','registration'].includes(k))verify(typeof v==='boolean',at)
      else if(k==='coords'||(k==='label'&&key==='cities')) {
        verify(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite),at)
        if(k==='coords')verify(Math.abs(v[0])<=180&&Math.abs(v[1])<=90,at)
      } else {
        const s=String(v??'')
        verify(s.trim().length&&s.length<100000&&['string','number'].includes(typeof v),at)
        if(key==='articles'&&k==='body') {
          const stripped=s.replace(/<\/?(?:p|h2|h3|strong|em|ul|li|ol)>|<\/a>|<a href="(?:https:\/\/|\/(?!\/))[^"<>\s\\]*"(?: target="_blank" rel="noopener noreferrer")?>/g,'')
          verify(!/[<>]/.test(stripped),at+'. Допустимы абзацы, заголовки и ссылки по образцу.')
        } else verify(!/[<>]/.test(s),at)
        if(['slug','citySlug'].includes(k))verify(/^[a-z0-9_-]{1,96}$/.test(s),at)
        if(['id','speakerId'].includes(k))verify(/^[a-z0-9_-]{1,96}$/.test(s),at)
        if(['slug','id'].includes(k)){verify(!unique.has(s),'Повтор идентификатора '+s);unique.add(s)}
        if(['url','photo','image','documentUrl'].includes(k))verify(safeAddress.test(s)&&!s.includes('..'),at)
        if(k==='season'||k==='plannedYear')verify(/^20\d\d$/.test(s),at)
        if(k==='day'||k==='date'||(key==='cities'&&['start','end'].includes(k)))verify(validDate(s),at)
        if(key==='schedule'&&['start','end'].includes(k))verify(/^([01]\d|2[0-3]):[0-5]\d$/.test(s),at)
        if(choices[k]&&(k!=='category'||key==='articles'))verify(choices[k].includes(s),at)
      }
      out[k]=v
    }
    if(key==='winners') verify(out.approved||!out.published,'Подтвердите результат перед публикацией.')
    if(key==='cities'){
      verify(out.plannedYear ? !out.start&&!out.end : out.start&&out.end, 'Укажите обе даты или только планируемый год.')
      verify(!out.plannedYear||!out.registration, 'Сначала укажите даты встречи, затем откройте регистрацию.')
    }
    if(key==='schedule'||(key==='cities'&&!out.plannedYear))verify(out.start<=out.end,'Начало позже окончания.')
    return out
  })
}
const rev=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex')
const fileFor=key=>join(data,key+'.json')
const getRows=key=>existsSync(fileFor(key))?JSON.parse(readFileSync(fileFor(key),'utf8')):initial[key]??[]
const save=(key,rows)=>{
  mkdirSync(data,{recursive:true})
  const file=fileFor(key),temp=file+'.'+randomBytes(8).toString('hex')
  writeFileSync(temp,JSON.stringify(rows,null,2)+'\n',{mode:0o600,flag:'wx'})
  renameSync(temp,file)
}
// Limit archival to generated pages previously indexed by our own sitemap.
function routes(){
  const file=join(root,'dist','sitemap.xml')
  const text=existsSync(file)?readFileSync(file,'utf8'):''
  return new Set([...text.matchAll(/<loc>https:\/\/[^/]+\/(news|cities)\/([a-z0-9_-]+)\/<\/loc>/g)].map(m=>m[1]+'/'+m[2]))
}
function build(){
  const before=routes()
  execFileSync(process.execPath,['build.cjs'],{cwd:root,timeout:30000,stdio:'pipe'})
  const after=routes(), stamp=String(Date.now())
  for(const route of before){
    if(after.has(route))continue
    const src=join(root,'dist',route,'index.html')
    if(!existsSync(src)||!readFileSync(src,'utf8').includes('/'+route+'/">'))continue
    const archive=join(data,'previous',stamp,route)
    mkdirSync(archive,{recursive:true})
    renameSync(src,join(archive,'index.html'))
  }
}
export function createOffice() {
  const keys=Object.fromEntries(Object.keys(access).map(role=>[role,randomBytes(32).toString('base64url')]))
  let drafts=[]
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
    const send=(value,status=200,type='application/json')=>{
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8'})
      res.end(type==='application/json'?JSON.stringify(value):value)
    }
    try{
      const host='127.0.0.1:'+server.address().port
      if(req.headers.host!==host)fail('Недоступно',403)
      const files={'/':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/style.css':['style.css','text/css']}
      if(req.method==='GET'&&Object.hasOwn(files,req.url)){
        const [filename,type]=files[req.url]
        return send(readFileSync(new URL(filename,import.meta.url)),200,type)
      }
      if(req.method!=='POST'||req.url!=='/api')fail('Недоступно',404)
      if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')fail('Источник отклонён',403)
      const auth=Buffer.from(req.headers.authorization||'')
      const role=Object.keys(keys).find(r=>{const b=Buffer.from('Bearer '+keys[r]);return b.length===auth.length&&timingSafeEqual(auth,b)})
      if(!role)fail('Проверьте ключ доступа.',401)
      const chunks=[];let size=0
      for await(const chunk of req){size+=chunk.length;if(size>4*1024*1024)fail('Лимит 4 МБ.',413);chunks.push(chunk)}
      let body
      try{body=JSON.parse(Buffer.concat(chunks).toString())}catch{fail('Неверный JSON.')}
      const {action,key,rows,revision}=body
      if(action==='login')return send({role,sections:access[role],spec,choices})
      if(action==='build'&&role==='admin'){
        build()
        return send({message:'Сборка готова в dist. Публикация выполняется отдельно.'})
      }
      if(!access[role].includes(key))fail('Нет доступа к этому разделу.',403)
      let list=key==='drafts'?drafts:getRows(key)
      if(action==='save'){
        if(revision!==rev(list))fail('Данные изменились. Откройте раздел заново.',409)
        if(key==='drafts'){
          verify(Array.isArray(rows)&&rows.length<=5000&&rows.every(r=>r&&r.status==='draft'&&typeof r.role==='string'&&typeof r.contact?.name==='string'&&typeof r.contact?.email==='string'),'Некорректный файл черновиков.')
          drafts=list=rows
        }else{
          list=validate(key,rows)
          save(key,list)
        }
      }else if(action!=='read')fail('Недоступно',403)
      send({rows:list,revision:rev(list)})
    }catch(error){
      send({error:error.status?error.message:'Проверьте исходные файлы и сборку.'},error.status||500)
    }
  })
  return {server,keys}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {server,keys}=createOffice()
  server.listen(4176,'127.0.0.1',()=>{
    console.log('Кабинет организатора   http://127.0.0.1:4176/')
    console.log('Ключи текущего запуска. Храните их в тайне.')
    for(const [role,key] of Object.entries(keys)) console.log(role,key)
  })
}
