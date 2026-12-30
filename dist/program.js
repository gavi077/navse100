const S = (root, selector) => Array.from(root.querySelectorAll(selector));
const statuses = ['Предстоит','Идёт сейчас','Завершено','В планах'];

function exportSchedule(root) {
  const data = root.querySelector('.prg-sessions');
  const sample = data.dataset.sample === 'true';
  const lines = [
    'Здорово на все 100! · '+data.dataset.heading,
    sample ? 'ПРИМЕР РАСПИСАНИЯ. Время и темы мероприятий могут измениться.' : 'Программа фестиваля',
    data.dataset.timezone
  ];
  let day = '';
  for (const item of S(data,'.prg-item')) {
    if (day !== item.dataset.date) {
      day = item.dataset.date;
      lines.push('', new Date(day).toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'long',timeZone:'UTC'}).toUpperCase());
    }
    lines.push(
      '',
      item.querySelector('.prg-time').textContent+'  '+item.querySelector('strong').textContent,
      item.dataset.venue+' · '+item.dataset.track,
      item.querySelector('.prg-info').textContent.trim()
    );
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download = 'zdorovo-'+data.querySelector('[data-date]').dataset.date+(sample?'-primer.txt':'-programma.txt');
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}

function initSchedule(root) {
  const days = S(root,'[data-day]');
  const rows = S(root,'.prg-item');
  const filters = S(root,'select[data-filter]');
  const empty = root.querySelector('.prg-empty');
  let day = days.find(el=>el.getAttribute('aria-pressed')==='true')?.dataset.day;
  function render() {
    for (const el of days) el.setAttribute('aria-pressed',String(el.dataset.day===day));
    for (const row of rows) {
      const matches = filters.every(el=>!el.value || el.value===row.dataset[el.dataset.filter]);
      row.hidden = !matches || row.dataset.date!==day;
      if (row.hidden) row.open = false;
    }
    empty.hidden = rows.some(el=>!el.hidden);
  }
  for (const btn of days) btn.addEventListener('click',()=>{
    day = btn.dataset.day;
    render();
  });
  for (const select of filters) select.addEventListener('change',render);
  root.querySelector('[data-clear]').addEventListener('click',()=>{
    filters.forEach(select=>{select.value='';});
    render();
    days.find(el=>el.dataset.day===day)?.focus();
  });
  root.querySelector('[data-download-schedule]')?.addEventListener('click',()=>exportSchedule(root));
  render();
}

function updateStatus(node, today) {
  const {start,end} = node.dataset;
  const status = !start || !end ? 3 : today<start?0:today<=end?1:2;
  node.dataset.status=String(status);
  const label = node.querySelector('.geo-status');
  if (label) label.textContent=statuses[status];
  for (const n of S(node,'[data-before]')) n.hidden=status===2;
  for (const n of S(node,'[data-after]')) n.hidden=status!==2;
}

function initMapOrArchive(root) {
  const archive = root.id==='archive';
  const rows = S(root,archive?'.geo-archive-item':'.geo-city');
  const markers = S(root,'.geo-pin,.geo-marker');
  const year = root.querySelector('[data-filter="year"]');
  const city = root.querySelector('[data-filter="city"]');
  const status = root.querySelector('[data-filter="status"]');
  const empty = root.querySelector('.prg-empty');
  function render() {
    const visible = new Set();
    for (const item of rows) {
      const d = item.dataset;
      const matchesYear = !year.value || d.year===year.value;
      const matchesStatus = archive?d.status==='2':!status.value || status.selectedIndex===Number(d.status)+1;
      const matchesCity = !city?.value || city.value===d.city;
      item.hidden = !(matchesYear && matchesStatus && matchesCity);
      if (!item.hidden) visible.add(d.slug);
    }
    for (const marker of markers) {
      marker.toggleAttribute('hidden',!visible.has(marker.dataset.slug));
    }
    empty.hidden = visible.size!==0;
  }
  if (!archive) {
    const targets = [...rows, ...markers];
    for (const trigger of [...rows,...S(root,'.geo-pin')]) {
      function highlight(on) {
        for (const item of targets) if(item.dataset.slug===trigger.dataset.slug) item.classList.toggle('geo-selected',on);
      }
      trigger.addEventListener('mouseenter',()=>highlight(true));
      trigger.addEventListener('mouseleave',()=>highlight(false));
      trigger.addEventListener('focus',()=>highlight(true));
      trigger.addEventListener('blur',()=>highlight(false));
    }
  }
  root.querySelector('[data-clear]').addEventListener('click',()=>{
    for (const select of S(root,'select[data-filter]')) select.value='';
    render();
    year.focus();
  });
  root.addEventListener('change',()=>{
    render();
    const list=root.querySelector('.geo-list');
    if(list)list.scrollTop=0;
  });
  function refresh(today) {
    rows.forEach(node=>updateStatus(node,today));
    markers.forEach(node=>updateStatus(node,today));
    if (archive) {
      for (const item of rows.filter(el=>el.dataset.status==='2')) {
        const y = item.dataset.year;
        if (!Array.from(year.options).some(opt=>opt.value===y)) year.add(new Option(y,y),1);
        const name = item.dataset.city;
        if (!Array.from(city.options).some(opt=>opt.value===name)) city.add(new Option(name,name));
      }
    }
    render();
  }
  return refresh;
}

for (const section of document.querySelectorAll('.festival-program')) initSchedule(section);
const renderers = S(document,'.festival-geo,.festival-archive').map(initMapOrArchive);
const pages = S(document,'.geo-page');
if (renderers.length || pages.length) {
  const moscow = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
  let currentDate = '';
  function refresh() {
    const date = moscow.format(new Date());
    if (date===currentDate) return;
    currentDate=date;
    renderers.forEach(render=>render(date));
    pages.forEach(page=>updateStatus(page,date));
  }
  refresh();
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) refresh(); });
  setInterval(refresh,60000);
}
