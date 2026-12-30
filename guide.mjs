const spark='<svg viewBox="0 0 28 28" aria-hidden="true" fill="currentColor"><path d="M12 2c1.1 8.5 3 10.3 10 11.5C15 14.8 13.1 16.8 12 25 10.5 17 9.1 15 1 13.5 9 12 10.8 10 12 2Z"/><path d="M22 0c.7 4 1.4 5 5.4 5.8-4 .7-4.7 1.6-5.4 5.7-.8-4.1-1.6-5-5.5-5.7C20.4 5 21.2 4 22 0Zm.4 17c.6 3.1 1.3 4 4.6 4.6-3.3.8-4 1.5-4.6 4.6-.7-3.1-1.5-3.8-4.7-4.6 3.2-.6 4-1.5 4.7-4.6Z"/></svg>'
export const inlineGuide=`<button class="guide-inline" aria-label="Открыть ИИ-гид фестиваля" data-guide aria-haspopup="dialog">${spark} ИИ-гид</button>`
export const guide=`<button class="guide-fab" hidden aria-label="Открыть ИИ-гид фестиваля" data-guide aria-haspopup="dialog">${spark}<span>ИИ-гид</span></button>
<dialog id="guide" aria-labelledby="guide-name">
  <div class="guide-shell">
    <header><i>${spark}</i><div><h2 id="guide-name">Гид фестиваля</h2><small id="guide-status">Автономный режим</small></div>
    <button type="button" class="guide-x" aria-label="Закрыть гид">×</button></header>
    <div id="guide-log" role="log" aria-label="Диалог с гидом"></div>
    <div class="guide-bar">
      <label id="guide-opt" hidden><input type="checkbox"> Подключить ИИ и передавать только код темы</label>
      <form autocomplete="off"><input maxlength="520" required aria-label="Вопрос гиду" placeholder="Вопрос или состав продукта…" autocapitalize="off" spellcheck="false"><button aria-label="Спросить" type="submit"><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button></form>
      <small>Не вводите личные данные. История исчезнет при закрытии.</small>
    </div>
  </div>
</dialog>`
