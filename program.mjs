import {existsSync,readFileSync} from 'node:fs';

// The editor writes data outside dist/. Never include unpublished records in generated markup.
function readRecords(key, defaults) {
  const file = new URL('./data/'+key+'.json',import.meta.url);
  const data=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):defaults;
  if (!Array.isArray(data)) throw new Error('Нужен массив записей в data/'+key+'.json');
  return data.filter(row=>row && row.published!==false);
}
function validated(condition,field,code) {
  if (!condition) throw new Error('Проверьте поле «'+field+'» у записи «'+code+'»');
}
function validDate(s){
  return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
}
const safeUrl = url=>typeof url==='string' && /^(?:https:\/\/|\/(?![\/\\]))/i.test(url) ? url : '';
const pair = v=>Array.isArray(v) && v.length===2 && v.every(Number.isFinite);

// Natural Earth public domain 1:50m Admin 0 (RUS), equidistant conic, 60° N, 100° E.
const russiaPath = "M823,352 823,355 821,355ZM586,134 585,133 587,132ZM522,170 524,171 521,172ZM482,68 481,67 483,67ZM853,54 862,48 864,49 860,49 875,39 878,40 878,38 880,38 886,39 888,41 889,39 892,39 891,37 894,38 893,36 883,37 883,33 885,31 888,32 886,31 887,28 885,30 887,26 894,21 898,21 900,17 902,17 901,19 903,22 906,23 902,26 906,25 906,29 902,33 906,31 908,34 911,32 912,38 913,36 915,37 918,35 916,38 919,38 918,41 915,40 917,41 916,44 911,46 909,50 902,50 897,54 896,62 890,63 885,59 887,62 884,62 887,64 887,67 893,66 897,69 898,72ZM854,519 850,516 850,514 854,511 853,504 851,503 846,493 842,490 847,480 849,481 857,479 858,477 856,473 858,470 856,463 857,460 855,459 853,449 855,442 851,439 851,436 847,436 844,439 843,443 839,445 837,451 825,457 822,455 821,450 819,450 816,446 813,447 807,444 798,444 790,447 787,444 787,441 777,433 773,426 759,414 740,414 724,423 720,433 725,433 727,437 722,459 724,466 716,473 715,476 707,476 700,473 697,476 692,476 687,473 683,474 677,480 674,486 670,486 657,494 639,494 633,490 633,487 627,487 623,483 619,484 611,482 603,485 602,487 595,487 587,483 585,472 567,468 560,463 551,473 554,486 546,493 541,490 531,490 524,488 522,486 522,481 512,479 511,477 509,478 507,475 492,482 483,484 483,487 481,488 470,488 469,491 462,491 458,484 459,482 452,484 447,481 446,475 441,472 440,464 435,460 426,462 424,460 420,460 421,457 418,456 419,453 417,451 414,452 413,455 409,456 403,419 397,410 397,407 399,407 401,404 389,405 387,407 384,406 380,409 377,406 373,407 373,403 378,401 373,400 373,397 371,396 368,398 369,393 367,394 361,391 364,385 364,377 359,377 357,373 353,371 347,371 346,373 326,367 322,369 317,365 300,361 297,357 295,357 293,360 291,360 294,362 294,364 291,363 291,365 295,371 287,367 284,369 283,374 273,374 275,377 274,379 279,385 279,388 275,391 271,391 266,388 266,385 262,387 260,386 256,375 253,372 250,373 249,370 244,366 236,367 232,357 228,362 230,354 228,350 229,347 225,344 222,337 216,336 217,333 215,330 208,332 202,329 193,329 188,336 185,335 185,324 171,329 170,333 163,335 163,341 159,345 165,352 161,366 159,363 157,364 159,371 153,370 152,372 151,370 147,370 144,367 142,368 142,366 141,368 132,371 128,370 126,372 127,379 123,384 127,383 118,389 115,407 105,408 101,403 102,393 99,383 102,381 100,379 99,373 97,374 97,371 90,367 92,366 90,356 82,344 80,336 77,332 75,332 77,316 75,313 76,307 74,305 74,294 77,296 77,293 78,298 82,300 85,298 91,298 90,299 93,301 95,292 99,297 101,295 108,299 109,297 105,294 107,294 102,292 106,289 113,290 117,296 119,296 123,295 126,289 129,291 129,287 134,288 137,285 135,283 135,277 133,276 132,269 130,270 132,261 126,258 126,253 123,250 123,248 129,243 126,234 130,231 133,232 136,224 131,219 130,215 127,216 125,212 132,206 133,203 137,205 136,206 138,209 143,210 145,204 143,201 146,200 148,192 150,192 151,188 155,188 156,185 157,186 160,184 160,179 156,175 158,170 156,169 156,164 161,161 163,158 162,157 168,156 169,151 171,150 174,152 183,144 193,145 193,143 196,142 196,144 199,144 200,147 202,147 205,153 206,148 204,145 208,139 204,136 223,141 242,141 246,128 253,128 254,123 257,123 258,119 261,119 261,117 266,115 268,117 279,104 288,105 292,99 292,95 295,92 299,92 299,90 309,94 311,93 311,96 314,94 315,98 318,97 319,102 317,103 315,100 314,102 316,107 312,108 316,108 320,117 320,128 318,133 319,141 320,140 319,148 315,154 305,156 295,150 291,140 290,131 288,130 288,122 290,120 288,115 285,128 283,127 284,133 282,137 276,138 268,147 269,154 267,157 269,163 274,164 276,161 274,157 276,152 281,150 283,154 282,160 284,167 289,169 293,160 312,162 314,170 312,170 314,173 323,167 324,161 334,156 336,148 342,159 340,166 339,167 334,164 329,164 327,173 328,176 335,178 340,174 345,176 346,174 363,178 362,181 365,181 365,179 373,179 375,181 372,180 369,185 365,185 370,188 370,190 375,188 378,189 381,193 392,194 391,198 388,200 390,203 393,199 395,201 398,200 400,197 400,191 405,190 415,201 417,205 416,206 422,215 424,224 431,219 429,218 430,210 426,206 434,195 434,190 444,186 455,174 465,181 462,189 456,194 456,204 446,223 448,233 444,235 442,240 431,247 430,246 429,249 426,250 424,247 426,247 424,247 423,244 419,242 418,243 422,251 431,255 432,253 438,252 444,246 449,244 453,231 462,231 463,241 460,247 463,251 467,252 462,248 462,246 464,243 466,243 467,234 460,227 456,228 452,225 454,221 453,218 461,209 460,197 472,191 473,184 475,184 475,189 470,196 470,200 468,201 469,204 473,207 476,207 479,212 481,212 482,211 479,211 479,207 476,206 473,201 473,196 477,196 480,200 482,197 480,197 480,195 485,194 488,195 492,200 494,206 500,207 499,211 495,212 492,221 492,223 497,216 497,220 493,225 495,227 495,225 499,223 498,215 502,209 498,200 494,196 494,192 496,190 495,185 497,182 513,185 521,184 515,189 518,194 516,188 521,188 523,186 520,179 518,178 523,178 520,174 518,174 520,172 522,174 525,171 523,170 524,168 526,169 535,165 549,162 545,162 545,160 555,160 554,163 558,163 564,159 567,161 567,165 567,159 564,156 573,157 571,155 571,150 577,141 580,140 586,143 581,148 591,149 588,155 593,154 593,151 603,150 606,154 608,154 609,158 610,155 612,159 613,158 613,163 609,161 614,164 610,173 593,195 591,195 588,202 593,197 599,195 603,191 604,192 608,188 603,187 605,184 608,185 608,183 610,183 609,185 613,187 615,186 615,183 619,193 618,197 621,199 619,198 620,190 618,189 620,187 637,183 638,184 636,186 642,189 654,187 652,185 655,185 656,182 653,179 653,176 657,174 662,176 664,174 665,176 666,173 675,175 675,178 678,179 676,183 681,183 681,186 674,185 682,190 682,188 684,190 682,192 688,196 693,196 696,198 694,182 703,185 708,178 718,179 718,176 716,177 716,173 721,173 723,171 717,167 718,163 715,166 714,165 714,161 718,159 718,157 715,155 735,146 736,147 734,149 731,150 730,153 732,153 738,146 739,151 736,149 738,152 736,155 738,156 740,154 739,145 747,140 751,141 749,146 753,144 755,145 757,143 757,147 758,143 761,142 768,144 777,128 787,122 793,123 798,128 803,126 810,130 811,129 814,134 813,130 807,125 808,117 820,105 820,99 826,101 830,98 834,99 836,95 833,91 825,91 821,87 830,78 829,77 834,70 834,67 843,61 845,57 852,54 898,72 901,81 898,85 892,87 891,90 893,87 896,88 891,92 891,101 893,95 892,92 896,93 897,90 896,86 900,88 904,86 903,84 910,84 913,87 915,86 914,85 924,84 929,89 922,97 919,96 919,98 921,98 922,111 924,116 922,122 925,126 923,128 925,128 927,133 928,145 933,150 922,152 918,164 921,173 914,168 914,177 916,180 912,180 913,184 911,183 910,185 911,188 916,192 920,205 924,209 929,209 927,206 932,204 934,209 939,213 943,211 948,214 948,218 945,218 943,214 942,218 944,219 948,229 958,232 958,237 954,240 954,249 958,254 965,257 961,259 961,266 958,267 960,267 965,272 969,282 968,294 923,266 911,251 910,241 905,238 907,234 906,231 909,228 908,219 904,211 903,199 899,190 899,183 901,178 899,178 898,175 895,174 894,171 888,166 888,163 891,161 890,159 885,162 883,170 889,176 892,176 888,179 892,194 891,198 888,194 886,197 880,188 878,188 878,193 874,193 872,199 869,202 869,208 871,210 873,219 872,225 875,231 874,233 877,236 881,233 884,235 879,241 876,242 876,247 873,248 873,251 870,255 867,254 871,247 864,248 862,252 860,253 861,251 854,254 853,258 855,258 852,260 855,262 853,264 851,263 848,268 842,270 842,275 839,274 826,284 823,290 823,300 821,305 823,311 819,327 819,340 812,361 813,363 818,363 824,359 829,368 831,363 829,362 832,359 831,362 835,362 834,368 838,365 839,359 840,364 842,363 838,354 841,354 844,350 851,353 861,353 863,356 860,358 866,360 866,363 870,364 872,367 871,373 874,383 883,395 889,409 887,431 889,438 889,448 884,485 879,497 873,504 866,504 865,506 862,501 860,505 860,502 858,504 856,514 852,515 854,516ZM458,55 458,59 458,56 452,56 452,53ZM463,59 464,63 461,64 459,62 455,62 454,64 451,60 452,58 457,59 458,61 461,58ZM469,135 443,134 435,138 434,136 432,138 430,137 429,140 425,140 424,142 422,141 422,143 418,145 415,144 412,139 410,139 411,133 417,133 421,131 424,132 423,129 428,128 427,126 429,124 429,126 435,126 442,123 449,125 451,123 453,126 460,128 474,126 475,131ZM412,141 415,145 405,150 401,155 399,163 400,173 397,173 395,169 395,172 387,162 389,159 391,160 392,154 387,150 388,146 391,144 396,145 400,142 399,140 403,141 404,138 411,139ZM560,98 563,101 563,103 561,103 562,108 552,111 548,107 552,101 551,100 557,95 559,95ZM562,110 562,115 564,111 568,113 567,121 565,121 568,123 568,125 565,127 554,123 553,119 550,117 556,110ZM576,121 575,126 578,122 583,128 582,132 573,134 568,138 566,137 569,127 571,127 571,121 574,121 575,119ZM692,126 693,125 695,127 693,120 708,118 708,126 703,126 700,121 698,124 706,128 706,131 703,131 700,135 697,135 698,140 692,140 686,136 686,131 684,128 686,124ZM713,117 714,114 719,114 721,111 725,111 725,109 726,115 722,119 713,120 711,115ZM829,51 824,49 822,43 828,45ZM862,336 879,351 879,354 886,362 888,362 910,380 917,382 918,384 908,381 904,384 903,388 911,405 916,406 922,410 925,409 930,415 930,417 925,412 919,414 918,416 921,425 915,421 906,403 898,397 895,389 884,373 880,369 875,368 870,362 870,359 864,351 865,348 867,348 867,344 865,341 860,339ZM823,39 825,36 830,35 830,44 826,45 822,43ZM278,146 276,147 276,145ZM389,154 389,157 386,158 387,153ZM812,129 806,127 805,124ZM708,99 706,101 707,98ZM716,175 715,177 712,177ZM607,151 608,153 605,151ZM557,158 556,160 553,159ZM557,149 555,150 554,148 558,147ZM536,145 535,144 537,143ZM473,183 472,180 474,180 475,181ZM479,177 478,178 481,177ZM431,195 430,196 432,193ZM421,248 420,244 423,246ZM456,66 455,65 457,65ZM457,70 455,67 458,69ZM467,70 466,68 468,69ZM473,83 472,81 475,81ZM479,70 477,73 476,68 479,68ZM362,167 354,167 353,165 355,161 361,160 363,165ZM486,80 485,77 492,76 492,80ZM471,78 470,77 472,73 475,78ZM485,77 479,80 477,75 481,74ZM483,74 481,72 485,73ZM463,71 461,68 464,68ZM471,75 469,77 467,76 469,73ZM481,64 482,66 479,68 475,65 476,63ZM473,64 476,71 472,71 469,66ZM484,63 484,61 486,64ZM549,115 546,110 552,112ZM549,96 548,97 545,95ZM708,143 706,145 704,141 706,140ZM712,141 718,142 721,145 711,149 709,152 709,143ZM683,138 681,138 680,133ZM828,349 830,349 829,355 826,353 825,355 825,349ZM824,95 824,97 820,99 817,97 821,93ZM924,195 925,197 921,192 921,186 925,188ZM975,204 977,205 976,206 967,207 969,203 970,205ZM974,320 973,321 971,317ZM970,299 968,299 968,297 970,297ZM971,305 971,310 969,311 967,309 969,304 967,300 970,301ZM965,302 964,303 963,301ZM979,344 978,345 978,343ZM980,358 979,361 979,354ZM976,384 975,386 974,379 977,373ZM971,394 967,413 966,397 970,396 970,391 972,391 973,392ZM962,416 965,414 962,426 964,428 961,426ZM615,178 614,182 609,180 610,177ZM509,105 511,108 509,108ZM522,94 520,94 521,92 523,93ZM460,174 459,175 457,173 459,170 464,171 464,175ZM481,194 478,193 482,190 485,192ZM490,191 487,188 490,186ZM509,161 508,163 506,162 508,160ZM404,188 401,190 399,188 400,186 398,185 398,182 400,179 403,179ZM125,122 121,121 120,123 122,125 126,124 125,129 127,134 125,137 121,137 119,139 112,116 118,117 120,120ZM69,265 71,266 71,272 73,274 71,276 72,278 70,285 76,291 73,293 67,286 62,285 61,282 51,278 52,274 57,273 58,271 56,261 67,267Z";

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[ch]);
const icon = (paths, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const pin = icon('<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',18);
const calendar = icon('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18M7.5 15h1m3.5 0h1m3.5 0h.5M7.5 18h1m3.5 0h1"/>',20);
const download = icon('<path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5"/>',19);
const plus = icon('<path d="M5 12h14M12 5v14"/>',20);
const unique = values => Array.from(new Set(values));
function select(name,label,values) {
  return `<select aria-label="${esc(label)}" data-filter="${name}"><option value="">${esc(label)}</option>${
    values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')
  }</select>`;
}

// Use the actual speaker's key only after participation is confirmed.
// { id, name, photo, position, bio, topic, url }
export const speakerProfiles = readRecords('speakers',[]).map(s=>{
  validated(s.id && s.name,'id, name',s.name);
  return {...s,id:String(s.id),photo:safeUrl(s.photo),url:safeUrl(s.url)};
});
const tracks = ['Движение', 'Активное долголетие', 'Питание и экология', 'Деловая программа'];
const venues = ['Открытые тренировки','Лекторий долголетия','Зона бесплатных чекапов','Экомаркет регионов','Стенд Конкурса проектов'];
const event = (day,start,end,venue,track,name,description,speakerId=null) => ({
  day, start, end, venue:venues[venue], track:tracks[track], name, description, speakerId, sample:true, citySlug:'moscow'
});

// The sample stays visibly distinct from any approved programme or official file.
export const scheduleRecords = readRecords('schedule',[
    event('2027-08-13','10:00','10:30',0,0,'Утренняя разминка в парке','Мягкая разминка для плеч, спины и ног. Для занятия пригодятся удобная обувь и вода.'),
    event('2027-08-13','10:30','11:15',2,1,'С чего начать профилактический осмотр','Как выбрать обследование, подготовить вопросы врачу и сохранить результаты предыдущих осмотров.'),
    event('2027-08-13','11:30','12:30',1,3,'Здоровье в городе. Опыт регионов','Круглый стол о том, как организовать открытые тренировки и занятия для старшего поколения в городских парках.'),
    event('2027-08-13','13:00','13:45',3,2,'Этикетка под лупой','На примере продуктов с экорынка разберём список ингредиентов, размеры порций и экологическую маркировку.'),
    event('2027-08-13','15:00','16:30',4,3,'От идеи до регионального проекта','Разберём, как описать аудиторию, подобрать показатели результата и подготовить короткую презентацию для жюри.'),
    event('2027-08-14','10:00','10:45',0,0,'Техника скандинавской ходьбы','Пробное занятие о подборе длины палок, постановке стопы, работе рук и выборе темпа.'),
    event('2027-08-14','11:00','11:45',1,1,'Сон и ритм большого города','Беседа о дневном свете, вечерних привычках и вопросах, которые стоит обсудить со специалистом по сну.'),
    event('2027-08-14','12:00','13:00',3,2,'Сезонные продукты российских регионов','Вместе соберём тарелку из местных овощей, зерновых и бобовых. Рассмотрим варианты замены ингредиентов в разные сезоны.'),
    event('2027-08-14','13:30','14:30',1,3,'Как курорты работают с запросами семей','Отраслевая дискуссия о доступной среде, понятной навигации и форматах отдыха для разных поколений.'),
    event('2027-08-14','15:00','16:00',4,3,'Презентации оздоровительных практик','Короткие выступления проектных команд. После каждой презентации предусмотрено время для вопросов участников.'),
    event('2027-08-15','10:00','10:30',0,0,'Семейная зарядка на свежем воздухе','Упражнения в парах и игры на координацию. Участники выбирают комфортный темп движения.'),
    event('2027-08-15','11:00','11:40',2,1,'Как подготовиться к консультации врача','На примере дневника самочувствия обсудим, какие наблюдения и вопросы помогают выстроить разговор со специалистом.'),
    event('2027-08-15','12:00','12:45',1,2,'Питание долгожителей. Что изучает наука','Как устроены исследования пищевых привычек и почему по одному наблюдению трудно судить о пользе отдельного продукта.'),
    event('2027-08-15','13:00','14:00',4,3,'Как оценить результаты проекта','Практикум о выборе метрик, сборе обратной связи и представлении результатов партнёрам.'),
    event('2027-08-15','15:00','15:45',0,0,'Прогулка в своём темпе','Совместная прогулка по территории ВДНХ. Обсудим, как найти подходящий маршрут рядом с домом.')
  ]).map(e=>{
    validated(validDate(e.day),'day',e.name);
    const hhmm = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
    validated(hhmm.test(e.start) && hhmm.test(e.end),'start, end',e.name);
    return {...e,citySlug:e.citySlug||'moscow'};
  });
function timetable(city){
  const all = scheduleRecords.filter(e=>e.citySlug===city.slug);
  // Replace the complete demo as soon as a verified event is published for this city.
  const sample = all.length>0 && all.every(e=>e.sample===true);
  const events = all.filter(e=>sample||!e.sample).sort((a,b)=>a.day.localeCompare(b.day)||a.start.localeCompare(b.start));
  return {
    sample,events,
    title:city.slug==='moscow'?'Программа фестиваля':'Программа встречи',
    documentUrl:sample?'':safeUrl(city.documentUrl||events.find(e=>e.documentUrl)?.documentUrl),
    heading:dates(city)+' · '+(city.slug==='moscow'?'ВДНХ':city.name),
    timezone:city.slug==='moscow'?'Время московское.':'Время местное.',
    offset:city.slug==='moscow'?'+03:00':''
  };
}
function dayLabel(date){
  const day = new Date(date+'T12:00:00Z');
  const month = day.toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
  const weekday = day.toLocaleDateString('ru-RU',{weekday:'short',timeZone:'UTC'});
  return `${month} <span>· ${weekday}</span>`;
}

function renderProgram(data) {
  const days=unique(data.events.map(e=>e.day)).sort();
  if (!days.length) return `<section id="program" class="section">
    <div class="wrap"><h2>${esc(data.title)}</h2>
      ${data.documentUrl?`<a class="btn btn-light" download href="${esc(data.documentUrl)}">${download} Скачать программу</a>`:'<p class="lead">Расписание появится после утверждения программы.</p>'}
    </div></section>`;
  return `<section id="program" class="section festival-program">
    <div class="wrap">
      <div class="prg-title">
        <div>
          <div class="eyebrow">${esc(data.heading)}</div>
          <h2>${esc(data.title)}</h2>
          <p class="prg-sub">${data.sample ? 'Пример расписания до утверждения программы.' : ''} ${esc(data.timezone)}</p>
        </div>
        ${data.documentUrl
          ? `<a class="btn btn-light" download href="${esc(data.documentUrl)}">${download} Скачать программу</a>`
          : `<button type="button" class="btn btn-light" data-download-schedule>${download} Скачать ${data.sample?'пример':'программу'}</button>`}
      </div>
      <div class="prg-tools">
        <div class="prg-days" role="group" aria-label="День фестиваля">
          ${days.map((day,i)=>`<button type="button" data-day="${day}" aria-pressed="${!i}">${dayLabel(day)}</button>`).join('')}
        </div>
        <div class="prg-selects">
          ${select('venue','Все площадки',unique(data.events.map(e=>e.venue)))}
          ${select('track','Все направления',unique(data.events.map(e=>e.track)))}
        </div>
      </div>
      <div class="prg-sessions" data-sample="${data.sample}" data-heading="${esc(data.heading)}" data-timezone="${esc(data.timezone)}">
        ${data.events.map(e=>{
          const person = speakerProfiles.find(s=>e.speakerId!=null && s.id===String(e.speakerId));
          return `<details class="prg-item" data-date="${e.day}" data-venue="${esc(e.venue)}" data-track="${esc(e.track)}"${e.day===days[0]?'':' hidden'}>
            <summary>
              <span class="prg-time"><time datetime="${e.day}T${e.start}${data.offset}">${esc(e.start)}</time>–<time datetime="${e.day}T${e.end}${data.offset}">${esc(e.end)}</time></span>
              <span class="prg-content">
                <span class="prg-track">${esc(e.track)}</span>
                <strong>${esc(e.name)}</strong>
              </span>
              <span class="prg-venue">${pin}${esc(e.venue)}</span>
              <span class="prg-plus">${plus}</span>
            </summary>
            <div class="prg-info">
              <p>${esc(e.description)}</p>
              ${person?`<a href="/#speaker-${esc(person.id)}">${esc(person.name)} · ${esc(person.position)}</a>`:''}
            </div>
          </details>`;
        }).join('')}
        <div class="prg-empty" hidden><p>В этот день нет событий с такими параметрами.</p>
          <button class="btn btn-light" type="button" data-clear>Сбросить фильтры</button>
        </div>
      </div>
    </div>
  </section>`;
}


function microphone() {
  // A single vector drawing scales with the application panel, including on high-DPI screens.
  return `<svg class="prg-mic" viewBox="0 0 540 334" aria-hidden="true" focusable="false" fill="none">
    <defs>
      <radialGradient id="prg-halo">
        <stop stop-color="#dcff8f" stop-opacity=".7"/><stop offset=".48" stop-color="#97e871" stop-opacity=".25"/><stop offset="1" stop-color="#83da76" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="prg-paper" x2="0.85" y2="1">
        <stop stop-color="#d2fc88"/><stop offset=".3" stop-color="#80d076"/><stop offset=".75" stop-color="#178369"/><stop offset="1" stop-color="#114734"/>
      </linearGradient>
      <linearGradient id="prg-metal">
        <stop stop-color="#47836b"/><stop offset=".05" stop-color="#d1f7c6"/><stop offset=".14" stop-color="#87baa6"/><stop offset=".26" stop-color="#fcffe9"/><stop offset=".48" stop-color="#b8e4ca"/><stop offset=".74" stop-color="#7c9a87"/><stop offset=".88" stop-color="#325b46"/><stop offset="1" stop-color="#bbed91"/>
      </linearGradient>
      <linearGradient id="prg-dark">
        <stop stop-color="#10271c"/><stop offset=".1" stop-color="#214c37"/><stop offset=".25" stop-color="#416850"/><stop offset=".49" stop-color="#214633"/><stop offset=".85" stop-color="#031711"/><stop offset="1" stop-color="#4c8556"/>
      </linearGradient>
      <linearGradient id="prg-lime">
        <stop stop-color="#7ebc61"/><stop offset=".23" stop-color="#f4ffcc"/><stop offset=".5" stop-color="#dbff92"/><stop offset=".8" stop-color="#8aba32"/><stop offset="1" stop-color="#c2ef9b"/>
      </linearGradient>
      <pattern id="prg-steel" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="1.25" cy="1.25" r="1.15" fill="#072216"/><circle cx="3.75" cy="3.75" r="1.15" fill="#072216"/>
      </pattern>
      <pattern id="prg-mesh" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="m0 0 7 7M7 0 0 7" stroke="#092d1c" stroke-width=".65"/>
      </pattern>
    </defs>
    <ellipse cx="303" cy="172" rx="237" ry="237" fill="url(#prg-halo)"/>
    <g transform="translate(305 168) rotate(-22)" stroke="#e3ffab" stroke-opacity=".31">
      <ellipse rx="241" ry="107"/><ellipse rx="316" ry="135"/><ellipse rx="391" ry="161"/>
      <circle cx="-225" cy="38" r="6" fill="url(#prg-lime)"/><circle cx="223" cy="-41" r="4" fill="url(#prg-lime)"/>
      <circle cx="-146" cy="-120" r="5" fill="#daff9d"/>
    </g>
    <g fill="url(#prg-paper)">
      <path d="M277 340Q116 319 147 146Q267 189 277 340Z"/>
      <path d="M278 340Q337 145 527 124Q443 324 278 340Z"/>
      <path d="M211 333Q333 258 538 289Q376 402 211 333Z"/>
      <path d="M245 357Q140 359 58 260Q164 248 245 357Z"/>
    </g>
    <path d="M147 146q71 80 130 194M527 124Q389 240 278 340M538 289q-184 12-327 44M58 260q102 40 187 97" stroke="#e6ffa3" stroke-width="1.5" opacity=".5"/>
    <g transform="translate(290 162) rotate(17)">
      <rect x="-10" y="93" width="20" height="125" rx="8" fill="url(#prg-metal)"/>
      <rect x="-18" y="128" width="36" height="100" rx="6" fill="url(#prg-dark)"/>
      <rect x="-18" y="128" width="36" height="5" rx="2" fill="url(#prg-lime)"/>
      <path d="M-74 9v20a74 74 0 0 0 148 0V9" stroke="#092e24" stroke-width="16" stroke-linecap="round"/>
      <path d="M-74 9v20a74 74 0 0 0 148 0V9" stroke="url(#prg-metal)" stroke-width="10" stroke-linecap="round"/>
      <rect x="-83" y="-3" width="166" height="24" rx="9" fill="url(#prg-dark)"/>
      <rect x="-58" y="-122" width="116" height="196" rx="58" fill="url(#prg-dark)" stroke="#c7f4a4" stroke-width=".8"/>
      <path d="M-58-21v-44a58 58 0 0 1 116 0v44Z" fill="url(#prg-metal)"/>
      <path d="M-58-21v-44a58 58 0 0 1 116 0v44Z" fill="url(#prg-steel)"/>
      <path d="M-58-21v-44a58 58 0 0 1 116 0v44Z" fill="url(#prg-mesh)"/>
      <rect x="-61" y="-69" width="122" height="8" rx="3" fill="url(#prg-metal)"/>
      <rect x="-61" y="-26" width="122" height="8" rx="3" fill="url(#prg-lime)"/>
      <circle cy="17" r="15" fill="url(#prg-metal)"/><circle cy="17" r="13" fill="#102f22"/>
      <circle cy="17" r="5" fill="#caff6e"/>
      <path d="M-27 44h54M-22 51h44M-15 58h30" stroke="#061d13" stroke-width="4" stroke-linecap="round"/>
    </g>
  </svg>`;
}

export const speakers = `<section id="speakers" class="section festival-speakers">
  <div class="wrap">
    <div class="prg-speakers-card">
      <div>
        <div class="eyebrow">Деловая программа</div>
        <h2>Спикеры и эксперты</h2>
        <p>${speakerProfiles.length?'':'Состав спикеров 2027 года уточняется. '}Поделитесь результатами исследования, расскажите о практике своего региона или проведите мастер-класс на ВДНХ.</p>
        <button type="button" class="btn" data-register="speaker">Стать спикером</button>
      </div>
      ${microphone()}
    </div>
    ${speakerProfiles.length?`<div class="prg-speaker-list">${speakerProfiles.map(s=>`<article id="speaker-${esc(s.id)}" class="panel">
      ${s.photo?`<img loading="lazy" src="${esc(s.photo)}" alt="${esc(s.name)}">`:''}
      <h3>${esc(s.name)}</h3><p>${esc(s.position)}</p>
      <details><summary>${esc(s.topic||'Об эксперте')}</summary>${esc(s.bio)}</details>
      ${s.url?`<a href="${esc(s.url)}">Профиль эксперта</a>`:''}
    </article>`).join('')}</div>`:''}
  </div>
</section>`;

// Separate participation metadata from the map projection. WGS84 coordinates in [longitude, latitude].
export const cityRecords = readRecords('cities',[
  {slug:'moscow', name:'Москва', region:'Москва', type:'Фестиваль', start:'2027-08-13', end:'2027-08-15',
    venue:'ВДНХ, павильон № 55 «Электрификация»', coords:[37.63,55.83], label:[408,166],
    theme:'park', title:'Фестиваль на ВДНХ',
    body:'Фестиваль планируется в павильоне № 55 «Электрификация» и на площади Промышленности рядом с ракетой «Восток». В проекте программы — открытые тренировки, лекторий, экомаркет и конкурс оздоровительных проектов.',
    registration:true},
  {slug:'nalchik', name:'Нальчик', region:'Кабардино-Балкария', type:'Выездная сессия', start:'2026-10-27', end:'2026-10-28',
    venue:'«Синдика Отель»', coords:[43.61,43.48], label:[-69,440],
    theme:'mountains', title:'Кабардино-Балкария',
    body:'Нальчик в предгорьях Кавказа — один из городов регионального тура фестиваля. Площадка выездной сессии в Кабардино-Балкарии — «Синдика Отель».'},
  {slug:'makhachkala', name:'Махачкала', region:'Дагестан', type:'Выездная сессия', start:'2026-10-30', end:'2026-10-31',
    venue:'«Точка кипения» ДГУ', coords:[47.50,42.98], label:[356,554],
    theme:'sea', title:'Республика Дагестан',
    body:'Каспийское побережье на карте фестиваля представляет Махачкала. Региональная площадка — «Точка кипения» Дагестанского государственного университета.'},
  {slug:'ekaterinburg', name:'Екатеринбург', region:'Свердловская область', type:'Выездная сессия', start:'2026-11-20', end:'2026-11-21',
    venue:'Ельцин Центр', coords:[60.60,56.83], label:[344,391],
    theme:'forest', title:'Свердловская область',
    body:'Уральский этап тура объединяет участников фестиваля в Екатеринбурге. Площадка выездной сессии в Свердловской области — Ельцин Центр.'},
  {slug:'pyatigorsk', name:'Пятигорск', region:'Ставропольский край', type:'Выездная сессия', start:'2026-12-11', end:'2026-12-12',
    venue:'Санаторий им. Лермонтова', coords:[43.07,44.05], label:[-69,306],
    theme:'peaks', title:'Ставропольский край',
    body:'Пятигорск представляет на карте фестиваля Кавказские Минеральные Воды. Площадка декабрьской встречи — санаторий имени Лермонтова.'},
  ...[
    ['kazan','Казань','Республика Татарстан','park',[49.12,55.79],[511,284]],
    ['saint-petersburg','Санкт-Петербург','Санкт-Петербург','sea',[30.31,59.94],[231,38]],
    ['pskov','Псков','Псковская область','forest',[28.33,57.82],[-69,38]],
    ['krasnoyarsk','Красноярск','Красноярский край','mountains',[92.87,56.01],[847,486]],
    ['krasnodar','Краснодар','Краснодарский край','park',[38.97,45.04],[-69,172]],
    ['grozny','Грозный','Чеченская Республика','peaks',[45.69,43.32],[76,554]]
  ].map(([slug,name,region,theme,coords,label])=>({
    slug,name,region,theme,coords,label,type:'Выездная сессия',plannedYear:'2027',
    title:region===name?'Региональный тур фестиваля':region,venue:'Площадка уточняется',
    body:name+' входит в проект регионального тура «Здорово на все 100!». Дата встречи и место проведения пока не утверждены. Регистрация на этот этап ещё не открыта.'
  }))
]);
const usedLabels = cityRecords.filter(c=>pair(c.label)).map(c=>c.label);
const usedSlugs = new Set();
function placeLabel(coords) {
  const [x,y]=project(coords);
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  for (let r=80;r<1000;r+=55) {
    for (let i=0;i<16;i++) {
      const a=i*Math.PI/8;
      const lx=clamp(Math.round(x+r*Math.sin(a)),110,930);
      const ly=clamp(Math.round(y-r*Math.cos(a)),45,535);
      if (!usedLabels.some(([u,v])=>Math.abs(u-lx)<230 && Math.abs(v-ly)<120)) {
        usedLabels.push([lx,ly]);
        return [lx,ly];
      }
    }
  }
  return [clamp(x,110,930),clamp(y-60,45,535)];
}
const cities=cityRecords.map(c=>{
  validated(typeof c.slug==='string' && /^[a-z0-9_-]{1,96}$/.test(c.slug) && !usedSlugs.has(c.slug),'slug',c.name);
  usedSlugs.add(c.slug);
  const planned=!c.start && !c.end && /^20\d{2}$/.test(c.plannedYear);
  const dated=validDate(c.start) && validDate(c.end) && c.end>=c.start && !c.plannedYear;
  validated(planned || dated,'plannedYear или start, end',c.name);
  validated(pair(c.coords) && Math.abs(c.coords[0])<=180 && Math.abs(c.coords[1])<=90,'coords',c.name);
  const theme=['park','mountains','peaks','forest','sea'].includes(c.theme)?c.theme:'forest';
  const label=pair(c.label)?c.label:placeLabel(c.coords);
  if(planned) return {...c,label,theme,registration:false,program:''};
  const schedule=timetable(c);
  return {...c,label,theme,program:schedule.events.length||schedule.documentUrl?renderProgram(schedule):''};
});
export const program = cities.find(c=>c.slug==='moscow')?.program || renderProgram({title:'Программа фестиваля',events:[]});
function season(c) {
  return c.plannedYear ? String(c.plannedYear) : c.start.slice(0,4);
}
function dates(c,year=true) {
  if(c.plannedYear) return (year?season(c)+' · ':'')+'Дата уточняется';
  const dt = new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
  const first=dt.format(new Date(c.start)),last=dt.format(new Date(c.end));
  if (c.start===c.end) return first+(year?' '+c.start.slice(0,4):'');
  const range=c.start.slice(0,7)===c.end.slice(0,7)?first.split(' ')[0]+'–'+last:first+' — '+last;
  return range+(year?' '+c.end.slice(0,4):'');
}
const current = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const statuses=['Предстоящие','Текущие','Завершённые','В планах'];
const statusFor = c => c.plannedYear ? 3 : current < c.start ? 0 : current <= c.end ? 1 : 2;
function attrs(c) {
  const dates=c.plannedYear?'':` data-start="${c.start}" data-end="${c.end}"`;
  return `data-slug="${c.slug}" data-year="${season(c)}"${dates} data-status="${statusFor(c)}"`;
}
const statusLabel = c => `<span class="geo-status">${['Предстоит','Идёт сейчас','Завершено','В планах'][statusFor(c)]}</span>`;
function project([lon,lat]){
  const theta = Math.PI/180 * ((lon<0?lon+360:lon)-100) * Math.sin(Math.PI/3);
  const rho = 180/Math.PI/Math.tan(Math.PI/3)+60-lat;
  return [568+12.6*rho*Math.sin(theta),12.6*rho*Math.cos(theta)-53].map(n=>Number(n.toFixed(2)));
}
// Margins leave room for callouts around the densely grouped cities of the Caucasus.
const mapBox={left:-210,top:-34,width:1240,height:658};
function mapIllustration(){
  return `<div class="geo-map">
    <svg viewBox="${mapBox.left} ${mapBox.top} ${mapBox.width} ${mapBox.height}" width="${mapBox.width}" height="${mapBox.height}" fill="none" class="geo-graphic" aria-hidden="true">
      <defs>
        <linearGradient id="geo-layer" x1="0" x2=".66" y1="0" y2="1">
          <stop stop-color="#d1f28c"/><stop offset=".32" stop-color="#90db8d"/>
          <stop offset=".75" stop-color="#4bb885"/><stop offset="1" stop-color="#24865e"/>
        </linearGradient>
        <linearGradient id="geo-emboss" x1=".1" x2=".85" y1="0" y2="1">
          <stop stop-color="#509546"/><stop offset="1" stop-color="#0b513a"/>
        </linearGradient>
        <pattern id="geo-texture" patternUnits="userSpaceOnUse" width="7" height="7">
          <circle cx="3.5" cy="3.5" r="1.25" fill="#e6ffdc" opacity=".6"/>
        </pattern>
        <path id="geo-outline" d="${russiaPath}" fill-rule="evenodd"/>
        <clipPath id="geo-mask"><use href="#geo-outline"/></clipPath>
      </defs>
      <g class="geo-relief">
        <use href="#geo-outline" fill="url(#geo-emboss)" transform="translate(0,12)" stroke="#1a6d48" stroke-width="1"/>
        <use href="#geo-outline" fill="#71c28e" transform="translate(0,8)" />
        <use href="#geo-outline" fill="url(#geo-emboss)" transform="translate(0,5)"/>
        <use href="#geo-outline" fill="url(#geo-layer)" stroke="#e3ffca" stroke-width="1.6"/>
        <g clip-path="url(#geo-mask)">
          <path d="M0 378Q192 152 395 257T812 272T1040 269V580H0Z" fill="#085e45" opacity=".12"/>
          <path d="M0 412Q217 271 501 342T803 365T1040 269V580H0Z" fill="#085e45" opacity=".10"/>
          <rect width="1040" height="580" fill="url(#geo-texture)"/>
        </g>
      </g>
      ${cities.map(c=>{
        const [x,y] = project(c.coords);
        const [lx,ly] = c.label;
        return `<g class="geo-marker" ${attrs(c)}>
          <path d="M${x} ${y} L${lx} ${ly}" stroke="#155638" stroke-width="1.9" stroke-linecap="round"/>
          <circle cx="${x}" cy="${y}" r="4.2" fill="#11492f" stroke="#f0ffcd" stroke-width="1.8"/>
        </g>`;
      }).join('')}
    </svg>
    ${cities.map((c,i)=>`<a href="/cities/${c.slug}/" class="geo-pin" ${attrs(c)} aria-label="${esc(c.name)} · ${dates(c)}"
      style="left:${((c.label[0]-mapBox.left)*100/mapBox.width).toFixed(3)}%;top:${((c.label[1]-mapBox.top)*100/mapBox.height).toFixed(3)}%"><i></i><b aria-hidden="true">${i+1}</b><span>${esc(c.name)}</span></a>`).join('')}
  </div>`;
}
const years = unique(cities.map(season)).sort().reverse();
const datedCities=cities.filter(c=>!c.plannedYear);
export const geography = `<section id="geography" class="section festival-geo">
  <div class="wrap">
    <div class="prg-title">
      <div>
        <div class="eyebrow">Москва и региональный тур</div>
        <h2>География фестиваля</h2>
        <p class="prg-sub">Выберите город на карте или в списке, чтобы узнать о встрече.</p>
      </div>
      <div class="prg-selects">
        ${select('year','Все годы',years)}
        ${select('status','Все статусы',statuses)}
      </div>
    </div>
    <div class="geo-layout">
      ${mapIllustration()}
      <div class="geo-list" role="region" aria-label="Города фестиваля">
        ${cities.map((c,i)=>`<a href="/cities/${c.slug}/" class="geo-city" ${attrs(c)}>
          <span class="geo-city-main"><strong><b aria-hidden="true">${i+1}</b>${esc(c.name)}</strong>${statusLabel(c)}</span>
          <span class="geo-date">${dates(c)}</span>
          ${c.plannedYear?'':`<span class="geo-venue">${pin} ${esc(c.venue)}</span>`}
        </a>`).join('')}
        <div class="prg-empty" hidden><p>Для выбранного периода событий нет.</p>
          <button type="button" class="btn btn-light" data-clear>Показать все города</button>
        </div>
      </div>
    </div>
  </div>
</section>`;

// Lightweight landscape layers give each stop its own colour and silhouette.
function landscape(theme,thumbnail=false){
  const palette = {
    park:['#b8e299','#efffc2','#75b775','#29856a','#0d503d'],
    mountains:['#89cfbf','#fff2b0','#77aba5','#317f79','#134f49'],
    sea:['#a4e1ef','#fff6b7','#90c7c2','#489da2','#1c656d'],
    forest:['#dae091','#fffbbe','#99b66b','#50855d','#23503f'],
    peaks:['#c7dce4','#fffac1','#95b0b6','#548f9b','#234d60']
  }[theme];
  const [sky,sun,far,mid,near]=palette;
  const high=theme==='peaks'||theme==='mountains';
  const west=theme==='mountains';
  const peakX = west?312:508;
  const tree=(x,y,h,color)=>`<path d="M0 -100 -14 -55 -7 -57 -21 -26 -12 -30 -25 0 25 0 12 -30 21 -26 7 -57 14 -55Z" transform="translate(${x} ${y}) scale(${h/100})" fill="${color}"/>`;
  const park=theme==='park'?`<g transform="translate(410,232)" fill="#edf8cb">
    <path d="M-86 0V-69L-59-78V-89H-35V-107H-26V-130L-16-135L-11-151H-4L0-205L4-151H11L16-135L26-130V-107H35V-89H59V-78L86-69V0Z"/>
    <path d="M-90-66H90v7H-90Zm17-11H73v4H-73Zm34-35H39v5H-39Z" fill="#b7bd79"/>
    ${Array.from({length:12},(_,i)=>`<rect x="${-80+i*14}" y="-56" width="6" height="50" fill="${mid}"/>`).join('')}
    <circle cy="-205" r="6" fill="#f4db78"/>
  </g>`:'';
  return `<svg viewBox="0 0 660 342" class="geo-art" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <rect width="660" height="342" fill="${sky}"/>
    <g fill="${sun}"><circle cx="${west?480:355}" cy="129" r="138" opacity=".2"/><circle cx="${west?480:355}" cy="129" r="103" opacity=".4"/><circle cx="${west?480:355}" cy="129" r="70"/></g>
    <path d="M0 179Q88 116 188 170T371 169T660 167V342H0Z" fill="${far}" opacity=".58"/>
    ${high?`<g transform="translate(${peakX},0)"><path d="M-274 239 -121 108 -90 123 -35 72 -18 84 0 49 37 98 51 96 161 206 278 287H-274Z" fill="${far}"/>
      <path d="M0 49 37 98 51 96 112 157 42 118 14 130 4 111 -24 126 -18 97 -62 128 -91 124 -35 72 -18 84Z" fill="#fcffee"/>
      <path d="M0 49 37 98 51 96 147 190 96 229 2 160 32 156 3 100 18 106Z" fill="${mid}" opacity=".38"/>
    </g>`:''}
    ${theme==='forest'?Array.from({length:thumbnail?16:50},(_,i)=>tree(i*(thumbnail?44:14),210,45+(i*i%43),far)).join(''):''}
    ${park}
    <path d="M0 181 Q75 138 178 178 T392 222 T660 181V342H0Z" fill="${mid}"/>
    ${theme==='sea'?`<path d="M0 207H660V342H0Z" fill="#65bdc7"/>${Array.from({length:13},(_,i)=>`<path d="M${340+(i*i%8)*10} ${209+i*8}h${90-4*i}" stroke="${sun}" stroke-width="3" opacity=".78" stroke-linecap="round"/>`).join('')}`:
    Array.from({length:thumbnail?12:36},(_,i)=>tree(i*(thumbnail?60:20),290,45+(i*i%61),mid)).join('')}
    <path d="M0 242 Q132 214 268 264 T502 270 T660 214V342H0Z" fill="${near}"/>
    ${theme!=='sea'?[156,225,267,512,564,590,642].map((x,i)=>tree(x, i>2?260:273,70+((i+6)*27)%96,near)).join(''):''}
    <path d="M462 56q11-3 21 7 8-11 22-10M530 83q6-1 12 4 5-8 12-7" stroke="${near}" fill="none" stroke-linecap="round" stroke-width="3"/>
  </svg>`;
}

export const archive = `<section id="archive" class="section festival-archive">
  <div class="wrap">
    <div class="prg-title">
      <div>
        <div class="eyebrow">История фестиваля</div>
        <h2>Архив мероприятий</h2>
      </div>
      <div class="prg-selects">
        ${select('year','Все годы',years.filter(year=>datedCities.some(c=>year===season(c)&&statusFor(c)===2)))}
        ${select('city','Все города',unique(datedCities.filter(c=>statusFor(c)===2).map(c=>c.name)))}
      </div>
    </div>
    <div class="geo-archive-items">
      ${datedCities.toSorted((a,b)=>b.start.localeCompare(a.start)).map(c=>`<a class="geo-archive-item" ${attrs(c)} data-city="${esc(c.name)}" href="/cities/${c.slug}/"${statusFor(c)!==2?' hidden':''}>
        ${landscape(c.theme,true)}
        <span><strong>${esc(c.name)}</strong>${esc(c.region)}</span>
        <span>${calendar} ${dates(c)}</span>
        <span>${pin} ${esc(c.venue)}</span>
        <span class="geo-stop-action">Подробнее</span>
      </a>`).join('')}
      <div class="prg-empty" hidden><p>Для этого выбора в архиве нет событий.</p><button type="button" class="btn btn-light" data-clear>Сбросить фильтры</button></div>
    </div>
    <div class="geo-archive-links">
      <a href="/#winners" class="btn btn-dark">Победители 2026 года</a>
      <a href="/#media" class="btn btn-light">Медиатека</a>
    </div>
  </div>
</section>`;

function renderRegion(c) {
  const done=statusFor(c)===2;
  const sections = [
    ['Спикеры',c.speakers],['Участники',c.participants],['Партнёры',c.partners],['Новости',c.news],
    ['Фотоотчёт',c.media],['Документы',c.documents],['Контакты',c.contacts]
  ];
  return `<section class="section geo-page" ${attrs(c)}>
    <div class="wrap">
      <nav aria-label="Навигация" class="geo-breadcrumbs"><a href="/">Главная</a><span> / </span><a href="/#geography">География фестиваля</a><span> / </span>${esc(c.name)}</nav>
      <div class="geo-page-head">
        <div class="geo-page-copy">
          <div class="eyebrow">${esc(c.type)} · ${season(c)}</div>
          <h1>${esc(c.name)}</h1>
          <p>${esc(c.title)}</p>
        </div>
        ${landscape(c.theme)}
      </div>
      <div class="geo-about">
        <div>
          ${statusLabel(c)}
          <h2>О мероприятии</h2>
          <p class="lead">${esc(c.body)}</p>
          ${!c.program&&!c.plannedYear?`<p class="prg-sub" data-after${done?'':' hidden'}>Подробной программы этого этапа в архиве пока нет.</p>`:''}
        </div>
        <aside class="panel geo-facts">
          <p>${calendar}<strong>${dates(c)}</strong></p>
          <p>${pin}<span>${esc(c.venue)}</span></p>
          ${c.plannedYear?'<a class="btn btn-dark" href="/#geography">Все города тура</a>':`
          <a class="geo-directions" href="https://yandex.ru/maps/?text=${encodeURIComponent(c.name+', '+c.venue)}" target="_blank" rel="noopener noreferrer">Открыть площадку на карте</a>
          <a class="btn btn-dark" href="/#archive" data-after${done?'':' hidden'}>В архив мероприятий</a>`}
          ${c.registration?`<button type="button" class="btn btn-dark" data-before data-register="visitor"${done?' hidden':''}>Посетить фестиваль</button>`:''}
        </aside>
      </div>
      ${sections.filter(([,items])=>Array.isArray(items) && items.length).map(([label,items])=>`<section class="geo-details"><h2>${label}</h2>
        ${items.map(item=>`<article>
          ${safeUrl(item.image)?`<img loading="lazy" src="${esc(item.image)}" alt="${esc(item.title)}">`:''}
          <h3>${esc(item.title)}</h3><p>${esc(item.description)}</p>
          ${safeUrl(item.url)?`<a href="${esc(item.url)}">${esc(item.linkLabel||'Подробнее')}</a>`:''}
        </article>`).join('')}</section>`).join('')}
      <nav class="geo-related" aria-label="Разделы фестиваля">
        <a href="/#news">Новости фестиваля</a>
        <a href="/#media">Медиатека</a>
        <a href="/#documents">Документы</a>
        <a href="/#contacts">Контакты</a>
      </nav>
    </div>
  </section>${c.program??''}`;
}

export const regionalPages = cities.map(c=>({
  slug:c.slug, title:`${c.name} · ${c.type} ${season(c)}`, description:`${dates(c)}, ${c.name}, ${c.venue}. ${c.body}`,
  html:renderRegion(c),
  start:c.start, end:c.end, city:c.name, venue:c.venue,
  latitude:c.coords[1], longitude:c.coords[0]
}));
