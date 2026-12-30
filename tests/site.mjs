import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {shuttlePoint} from '../art/landmarks.js'

const read=path=>readFileSync('dist/'+path,'utf8')
const pages=readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('index.html'))
const home=read('index.html')

test('Every static page has a canonical URL, one heading, valid JSON-LD and local assets',()=>{
  assert.ok(pages.length>1)
  const sitemap=read('sitemap.xml')
  for(const page of pages){
    const html=read(page)
    assert.equal(html.match(/<h1\b/g)?.length,1,page)
    const canonical=html.match(/rel="canonical" href="([^"]+)"/)[1]
    assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'),page)
    const meta=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
    assert.ok(meta['@graph'].some(s=>s['@type']==='BreadcrumbList'))
    for(const [,path] of html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)){
      assert.ok(existsSync('dist'+path+(path.endsWith('/')?'index.html':'')),page+' -> '+path)
    }
    for(const [,target] of html.matchAll(/href="\/#([^"]+)"/g))assert.ok(home.includes('id="'+target+'"'),target)
    assert.ok(!/\bundefined\b|\bNaN\b/.test(html.replace(/<script[\s\S]*?<\/script>/g,'')),page)
  }
})
test('Home contains the island, guide, lighting and event components',()=>{
  for(const feature of ['<eclipse-sky','data-light-picker','id="guide"','data-route','class="focus-island"','id="program"','id="partners"','id="geography"','id="competition"','id="winners"','id="news"','id="games"','2027-08-13T09:00:00+03:00']) assert.ok(home.includes(feature),feature)
  assert.equal(home.match(/class="marker"/g).length,5)
  assert.equal(home.match(/class="island-film"/g).length,1)
  assert.equal(readdirSync('dist/views').length,36)
  assert.equal(read('festival.json').includes('Электрификация'),true)
  for(const item of ['Event','Organization','FAQPage','ItemList'])assert.ok(home.includes('"@type":"'+item+'"'))
})
test('The shuttle does not jump during a revolution',()=>{
  let [x,z]=shuttlePoint(.29)
  const [x0,z0]=[x,z]
  for(let i=1;i<=1440;i++){
    const [X,Z]=shuttlePoint(.29+i*60.32/1440)
    assert.ok(Math.hypot(X-x,Z-z)<.23)
    x=X;z=Z
  }
  assert.ok(Math.hypot(x-x0,z-z0)<1e-6)
})
