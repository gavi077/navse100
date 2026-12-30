import {guide,inlineGuide} from './guide.mjs';
import {travel} from './travel.mjs';
import fs from 'node:fs';
import {program, speakers, geography, archive, speakerProfiles, regionalPages, cityRecords} from './program.mjs';
import {games, news, articles} from './editorial.mjs';
import {partners, exhibitors, competition, winners, documents} from './business.mjs';

const origin='https://zdorovo-na-vse-100-2027.blossomingcoot5.chatgpt.site';
const title='Здорово на все 100! — Всероссийский оздоровительный фестиваль 2027';
const desc='13–15 августа 2027 года, Москва, ВДНХ, павильон № 55. Бесплатные чекапы, лекции, открытые тренировки и конкурс оздоровительных проектов.';
const esc = s=> String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const svg=(paths,vb='0 0 24 24')=>`<svg aria-hidden="true" viewBox="${vb}" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const icons={
 arrow:svg('<path d="M4 12h16m-7-7 7 7-7 7"/>'),
 chev:svg('<path d="m6 9 6 6 6-6"/>'),
 time:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 bolt:svg('<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>'),
 pin:svg('<path d="M19.5 10c0 4.8-7.5 12-7.5 12S4.5 14.8 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>'),
 plus:svg('<path d="M12 5v14M5 12h14" stroke-width="2.4"/>'),
 play:svg('<path d="M6 4.6Q6 2.9 7.6 3.8L20 11Q21.6 12 20 13L7.6 20.2Q6 21.1 6 19.4Z" fill="currentColor" stroke="none"/>'),
 pause:svg('<path d="M8.5 6v12m7-12v12" stroke-width="3.5"/>'),
 rotate:svg('<path d="M8 17C-1 15-1 8 11 8h3m-3-3 3 3-3 3m5-2c9 2 9 8-3 9m3-3-3 3 3 3"/>'),
 menu:svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
 close:svg('<path d="m6 6 12 12M18 6 6 18"/>')
};
const logoIcon=`<svg viewBox="0 0 99 49" aria-hidden="true" class="logo-mark" fill="none"><defs><linearGradient id="lg" x1="0%" y1="0%" x2="84%" y2="85%"><stop stop-color="#ebffce"/><stop offset=".42" stop-color="#ceff79"/><stop offset="1" stop-color="#59d898"/></linearGradient></defs><g stroke="url(#lg)" stroke-width="8.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13 16 7v34M51 12C40 1 25 10 25 24c0 14 15 23 27 11L68 16C81 0 94 11 94 24c0 13-14 24-27 11l-4-4"/><path d="M40 22.5 45 27l14-17" stroke-width="5.5"/></g></svg>`;
fs.writeFileSync('dist/icon.svg',logoIcon.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
const brand=`<a class="brand" href="/" aria-label="Здорово на все сто! На главную">${logoIcon}<span>Здорово<br>на все сто!</span></a>`;
const navItems={about:'О фестивале',program:'Программа',geography:'Города',competition:'Конкурс',partners:'Партнёрам',visitors:'Посетителям',speakers:'Спикеры',exhibitors:'Экспонентам',games:'Интерактивы',news:'Новости',winners:'Победители',media:'Медиатека',archive:'Архив',documents:'Документы',contacts:'Контакты'};
const links=(from=0,to=15)=>Object.entries(navItems).slice(from,to).map(([id,label])=>`<a href="/#${id}">${label}</a>`).join('');
const visitor=`<button class="btn neon" data-register="visitor">Иду на фестиваль ${icons.arrow}</button>`;
const header=`<header class="wrap navbar">${brand}<nav aria-label="Основная навигация">${links(0,5)}<button aria-expanded="false" aria-controls="more" class="menu-open">Ещё ${icons.chev}</button></nav>${visitor}<button type="button" class="burger menu-open" aria-label="Меню" aria-expanded="false" aria-controls="more">${icons.menu}</button><div id="more" hidden><div>${links(0,5)}</div>${links(5)}</div></header>`;
const footer=`<footer id="contacts"><div class="wrap">
<div class="foot-head">${brand.replaceAll("lg","footlg")}<a href="#top" class="btn outline">Наверх</a></div>
<div class="foot-links"><div><h3>Контакты</h3><p>Москва, ВДНХ, павильон № 55<br>Проспект Мира, 119</p><a target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=ВДНХ+павильон+55+Москва">Открыть в Яндекс Картах</a><p>Контакты оргкомитета и состав организаторов уточняются.</p></div><div>${links(0,5)}</div><div>${links(5,10)}</div><div>${links(10)}</div></div>
<div class="foot-bottom"><span>«Здорово на все 100!» · 2027</span><span>Демонстрационная версия. Даты и площадка предварительные.</span><button data-privacy>Персональные данные</button></div>
</div></footer><dialog id="modal"><button aria-label="Закрыть" class="modal-close" data-close>${icons.close}</button><div id="dialog-body"></div></dialog>`;
const zones=['Зона бесплатных чекапов','Лекторий долголетия','Экомаркет регионов','Открытые тренировки','Стенд конкурса проектов'];
const pulse=`<svg class="pulse-bg" viewBox="0 0 1600 735" preserveAspectRatio="none" fill="none" aria-hidden="true">
<defs><linearGradient id="stroke"><stop stop-color="#cdff88"/><stop offset=".13" stop-color="#97f779" stop-opacity="0"/><stop offset=".48" stop-color="#b4fd7f" stop-opacity="0"/><stop offset=".66" stop-color="#d4ff91"/><stop offset=".75" stop-color="#cefe80" stop-opacity=".5"/><stop offset="1" stop-color="#bcff85"/></linearGradient>
<filter id="blur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
<path id="ecg" d="M-5 517 C43 583 37 390 61 470 S89 631 111 562S124 529 159 534C359 554 755 482 806 515S906 521 946 319S1006 194 1025 239S1151 413 1281 296S1415 195 1401 250C1448 250 1456 225 1468 245Q1483 289 1493 234T1510 177C1530 177 1537 359 1559 289 S1577 242 1611 249"/></defs>
<g stroke="url(#stroke)"><use href="#ecg" stroke-width="9" filter="url(#blur)"/><use href="#ecg" stroke-width="3"/></g></svg>`;
const decor=`<div class="decor" aria-hidden="true">${pulse}<div class="mist"></div><i class="wave"></i><i class="wave w2"></i>${[0,1,2].map((i)=>`<i class="leaf l${i}"></i>`).join('')}${[0,1,2,3,4].map(i=>`<i class="bubble b${i}"></i>`).join('')}<div class="fireflies"></div></div>`;
const island=`<div id="island" class="island">
<button class="focus-island" aria-label="Приблизить остров" aria-pressed="false">${svg('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="magnify" d="M10 7v6"/>')}</button>
<div class="model" role="group" aria-label="Интерактивный остров фестиваля" tabindex="0" aria-description="Крутите остров мышью, пальцем или стрелками клавиатуры. Нажмите на метку, чтобы узнать о площадке.">
<img class="poster" src="/assets/hero.webp" fetchpriority="high" draggable="false" alt="3D-макет ВДНХ с павильоном, парком, стеклянными куполами и сценами фестиваля" width="640" height="480"><video class="island-film" playsinline muted preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
<svg aria-hidden="true" viewBox="0 0 408 62" class="island-badge" fill="none" stroke="#dcffac" stroke-linejoin="round" stroke-linecap="round">
 <g stroke-width="1.4">
  <path d="M2 32Q205 83 406 32 M4 27Q21 30 40 35M378 31L404 26"/>
  <path d="M25 36q4-13 8 1l5-16 4 18m3 1V27l3-6 3 6v14m3-1v-7l4-8 4 8v10m6 2V31l4-5 3 5v14m-1-16 7-14 6 16-6-5v20m6-1V34l5-7 5 8v12m3 1v-6l4-3 4 4v7"/>
  <path d="M116 50v-9m-3 4q-8-2-3-8-3-6 4-6 5-10 10 1 6-1 4 7 2 6-6 6l-5-4m15 11V40q-10-2-3-9 5-7 7 0 7 5 0 9"/>
  <path d="M275 51V40m-3 4q-8-4-2-8-1-7 6-5 6-3 7 6 5 5-3 7l-4-4m12 11V39q-8-1-3-9 5-8 8 0 5 6-2 9"/>
  <path d="M296 49V36l6-3v16m3-1V34l4-7 4 7v13m4 0V23l4-9 5 9v22m-9-20h9m3 19V29h13v13m-12-13 6-7 5 7m5 12V29l3-6 3 6v11m5-2v-7l3-15 3 13v9m5-1q0-10 5-9 0-9 5-4 8 6-1 10"/>
 </g>
 <g stroke="#faffdb" stroke-width="2.1">
  <path d="M146 55V34h55v22m-59-23h63m-60-5h57l3 5m-63 0 3-5m10 0v-5h37v5m-31 0h25m-17-5V16h9v7m-3-7V9l-3-6-2 6v7m-3-6h11"/>
  <path d="M151 37v18m6-18v18m33-18v19m6-19v19m-32 0V46a9.5 9.5 0 0 1 19 0v10"/>
 </g>
 <g stroke="none" fill="#faffdf" font-family="Arial,sans-serif" font-weight="800">
  <text x="213" y="32" font-size="15" textLength="51" lengthAdjust="spacingAndGlyphs">ОСТРОВ</text>
  <text x="212" y="51" font-size="21" textLength="52" lengthAdjust="spacingAndGlyphs">ВДНХ</text>
 </g>
</svg>
${zones.map((z,i)=>`<button class="marker" data-zone="${i}" aria-label="${z}" title="${z}">${icons.plus}</button>`).join('')}
</div>
<div class="island-ui"><button disabled id="motion" aria-label="Приостановить вращение"><span class="pause">${icons.pause}</span><span class="play">${icons.play}</span><span class="touch-icon">${icons.rotate}</span>360°</button>
<div data-light-picker></div><button disabled class="tour" data-tour><span class="tour-visual"><b>${icons.play}</b></span><span>Смотреть тур <i>· 1:36</i></span></button></div>
</div>`;
const cityCount=new Set(cityRecords.filter(c=>c.slug!=="moscow").map(i=>i.name)).size
const cityForm=cityCount%100>=11&&cityCount%100<=14?'городов':cityCount%10===1?'город':cityCount%10>=2&&cityCount%10<=4?'города':'городов'
const stats=[
 [String(cityCount),cityForm,'Проект регионального тура','href="#geography"'],
 ['','Бесплатная<br>диагностика','Чекапы и консультации специалистов','data-area="0"'],
 ['3','дня','13–15 августа на ВДНХ в Москве','href="#program"'],
 ['0 ₽','свободный вход','По предварительной регистрации','data-register="visitor"']
].map(([number,txt,sub,act],i)=>{const tag=act.startsWith('href')?'a':'button';return `<${tag} class="stat st${i}" ${act}><strong>${number?`<b>${number}</b>`:''}${txt}</strong><span>${sub}</span><i></i></${tag}>`}).join('');
const hero=`<div class="masthead"><eclipse-sky aria-hidden="true"></eclipse-sky>${decor}${header}<div class="wrap front">
<div class="intro">
<div class="date-line">${icons.bolt}<span>13–15 августа 2027</span><i></i><span>Москва · ВДНХ · № 55</span><i></i><span>Вход свободный</span></div>
<h1>Здорово<br><em>на все сто!</em></h1>
<p class="subhead">II Всероссийский оздоровительный фестиваль</p>
<p class="pitch">Как оставаться здоровым и энергичным до 100 лет? <br>Чекапы, лекции и тренировки у павильона № 55.</p>
<div class="actions">${visitor}<button class="btn outline" data-register="partner">Стать партнёром</button><button class="btn simple" data-register="contestant">Подать проект</button></div>
<div class="clock">${icons.time}<span>До фестиваля</span><time id="clock" datetime="2027-08-13T09:00:00+03:00">13 августа 2027</time></div>
<div class="trip-tools"><button data-route>${icons.pin} Как добраться</button>
<button data-copy-promo title="Скопировать промокод ZDOROVO20. Скидка на проживание пока не подтверждена">Отели <b>−20%*</b> <span>ZDOROVO20</span> ${svg('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>')}</button>
${inlineGuide}</div>
</div>${island}</div></div><div class="stats wrap">${stats}</div>`;
const about=`<section class="section about" id="about"><div class="wrap">
<div class="about-title"><h2>О фестивале</h2><button class="btn btn-dark" data-energy>Составить свой маршрут ${icons.rotate}</button></div>
<div class="about-body"><div class="about-copy"><span class="eyebrow">Активное долголетие</span><h3>Три дня для себя и близких</h3><p>«Здорово на все 100!» объединяет семьи, специалистов и команды оздоровительных проектов со всей России. На фестивале можно попробовать новое занятие, пройти чекап и задать вопросы экспертам.</p>
<div class="areas">${zones.map((z,i)=>`<button data-area="${i}">${z} ${icons.plus}</button>`).join('')}</div></div>
<div class="about-img"><img src="/assets/pulse-move.webp" loading="lazy" alt="Открытая групповая тренировка"><button data-tour class="film">${icons.play} Тур по площадкам</button></div></div>
</div></section>`;
const qa=[
 ['Когда и где пройдёт фестиваль?','Фестиваль запланирован на 13–15 августа 2027 года в Москве. Место проведения — павильон № 55 «Электрификация» и площадь Промышленности на ВДНХ. Перед поездкой проверьте итоговую программу.'],
 ['Сколько стоит вход?','Вход бесплатный по предварительной регистрации. В демонстрационной версии можно подготовить черновик. Он не служит входным билетом.'],
 ['Как добраться до павильона?','От станции метро «ВДНХ» пройдите к главному входу на выставку. На территории ориентируйтесь по указателям к павильону № 55 и площади Промышленности.'],
 ['Как подобрать маршрут по площадкам?','Пройдите короткий опрос в разделе «Интерактивы». Вы получите маршрут с учётом ваших интересов. Результат не является медицинской рекомендацией.'],
 ['Можно ли представить свой проект?','Да. В разделе конкурса можно подготовить описание проекта и результаты работы. Предварительный срок подачи — 15 июля 2027 года. Условия уточняются.'],
 ['Что взять с собой на тренировку?','Подойдут удобная одежда и обувь для занятий на улице. Возьмите питьевую воду и головной убор. Дополнительный инвентарь зависит от программы занятия.']
];
const visitors=`<section class="section visitors" id="visitors"><div class="wrap">
<div><p class="eyebrow">Посетителям</p><h2>Вопросы и ответы</h2><button class="btn btn-dark" data-register="visitor">Иду на фестиваль</button></div>
<div class="questions">${qa.map(([q,a])=>`<details><summary>${q}${icons.plus}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;
const media=`<section class="section med" id="media"><div class="wrap"><div class="eyebrow">Медиатека</div><h2>ВДНХ в трёх измерениях</h2><p class="lead">Виртуальный тур и виды концептуального макета фестиваля 2027 года.</p><div class="media-grid">
${['Тур по острову · 1:36','Парк и экомаркет','Площадь у павильона'].map((name,i)=>`<button ${i?'data-scene="'+i+'"':'data-tour'}><img alt="" loading="lazy" src="/assets/${['hero','park','square'][i]}.webp"><span>${i?'':icons.play}${name}</span></button>`).join('')}</div></div></section>`;
const home=[hero,about,program,speakers,games,partners,exhibitors,competition,winners,geography,news,media,archive,travel,documents,visitors].join('\n');
const org={'@type':'Organization',name:'Всероссийский оздоровительный фестиваль «Здорово на все 100!»',url:origin+'/',logo:origin+'/icon.svg'};
const event={'@type':'Event',name:org.name,startDate:'2027-08-13',endDate:'2027-08-15',description:desc,image:origin+'/assets/hero.webp',location:{'@type':'Place',name:'ВДНХ, павильон № 55 «Электрификация» и площадь Промышленности',address:{'@type':'PostalAddress',addressLocality:'Москва',streetAddress:'Проспект Мира, 119, павильон № 55',addressCountry:'RU'}},isAccessibleForFree:true,eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode'};
const facts = {title, dates:[event.startDate,event.endDate],city:'Москва',venue:event.location.name,address:event.location.address.streetAddress,entry:'Бесплатно по регистрации',status:'Предварительные данные. Состав организаторов уточняется.',source:origin+'/'};
fs.writeFileSync('dist/festival.json',JSON.stringify(facts,null,2)+'\n');
const paths=[];
function page(path,name,description,html,ld=[],img='/assets/hero.webp'){
 const url=origin+path, main=path==='/';
 const crumbs={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:origin+'/'},...(!main?[{'@type':'ListItem',position:2,name,item:url}]:[])]};
 const code=`<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#0b281e">
<link rel="canonical" href="${url}"><link rel="icon" href="/icon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${new URL(img,origin).href}"><meta property="og:url" content="${url}"><meta property="og:locale" content="ru_RU">
${main?'<link rel="preload" as="font" type="font/woff" crossorigin href="/assets/display.woff"><link rel="preload" as="image" href="/assets/hero.webp"><link rel="modulepreload" href="/atmosphere.js">':''}
${['base','program','business','editorial',...(main?['atmosphere','lighting','travel','guide']:[])].map(css=>'<link rel="stylesheet" href="/'+css+'.css">').join('')}
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[org,crumbs,...ld]}).replaceAll('<','\\u003c')}</script></head>
<body id="top">${main?'':'<div class="inner-header">'+header+'</div>'}<main>${html}</main>${footer}${main?guide+'<script src="/eclipse-sky.js"></script>':''}
${['site','program','business',...(main?['editorial','travel','guide']:[])].map(script=>'<script type="module" src="/'+script+'.js"></script>').join('')}</body></html>`;
 fs.mkdirSync('dist'+path,{recursive:true});fs.writeFileSync('dist'+path+'index.html',code.replace(/[ \t]+$/gm,'')+'\n');paths.push(url);
}
page('/',title,desc,home,[event,{'@type':'ItemList',name:'Площадки фестиваля',itemListElement:zones.map((name,i)=>({'@type':'ListItem',position:i+1,name,url:origin+'/#about'}))},{'@type':'FAQPage',mainEntity:qa.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))},...speakerProfiles.map(p=>({'@type':'Person',name:p.name,jobTitle:p.position,image:p.photo,url:p.url}))]);
for(const p of regionalPages)page('/cities/'+p.slug+'/',p.title,p.description,p.html);
for(const a of articles){
 const path='/news/'+a.slug+'/';
 const html=`<article class="article wrap"><a class="back" href="/#news">Пульс оздоровления России</a><div class="eyebrow">${esc(a.category)}</div><h1>${esc(a.title)}</h1><p class="article-meta">${esc(a.author)} · <time datetime="${a.date}">${new Date(a.date).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}</time></p><img class="article-cover" src="${a.image}" alt="${esc(a.alt)}"><div class="article-text">${a.body}</div>
 <div class="article-bottom"><button class="btn btn-dark" data-share>Поделиться</button><a href="/#news" class="btn btn-light">К другим материалам</a></div></article>`;
 page(path,a.title+' — Здорово на все 100!',a.description,html,[{'@type':'Article',headline:a.title,author:{'@type':'Organization',name:a.author},publisher:org,datePublished:a.date,image:new URL(a.image,origin).href,mainEntityOfPage:origin+path}],a.image);
}
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>');
