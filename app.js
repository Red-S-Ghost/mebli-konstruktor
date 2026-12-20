(()=>{'use strict';
const m=document.getElementById('main'), get=(k)=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},h=(s)=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])), $=(s,parent=document)=>parent.querySelector(s);
const data=window.MEBLI_CONTENT||{articles:[],sources:[]},articles=data.articles||[],by=new Map(articles.map(a=>[String(a.id),a]));
const sectionDefs={'Старт':'Вихідні дані, обміри й матеріали.','БАЗИС':'Панелі, крайка, отвори та модель виробу.','GibLab':'Від даних деталей до виробничого проєкту.','Контроль':'Послідовність складання й перевірка перед передачею.','1С':'Базова звірка позицій і кількості.','Випадки':'Розібрані приклади геометрії та комплексної звірки.'};
const sectionLabel=s=>s==='Старт'?'Вихідні дані':s;
const sections=[...new Set(articles.map(a=>a.section).filter(Boolean))],zero=(n)=>String(n).padStart(2,'0'),u=(a)=>'#/article/'+encodeURIComponent(a.id),securl=s=>'#/atlas/'+encodeURIComponent(s),time=a=>Number.isFinite(+a.minutes)&&+a.minutes>0?h(a.minutes)+' хв':'Матеріал';
const factoryArticles=articles.filter(a=>typeof a.factoryExample==='string'&&a.factoryExample.trim());
const factoryPicks=['work-order','factory-sizing','thin-parts','vitryna','cnc-chain','report-factory'].map(k=>by.get(k)).filter(a=>a&&factoryArticles.includes(a));
const picks=factoryPicks.length?factoryPicks:factoryArticles.slice(0,6);
const quickTopics=[['dimensions','Габарити'],['factory-sizing','Чистовий розмір'],['panel-standard','Крайка'],['fittings-factory','Фурнітура'],['cnc-chain','ЧПК'],['accounting','1С']].map(([id,label])=>[by.get(id),label]).filter(([a])=>a);
function topicLinks(){return '<nav class="quick-topics" aria-label="Швидкі теми">'+quickTopics.map(([a,label])=>'<a href="'+u(a)+'">'+h(label)+' <i class="diag" aria-hidden="true"></i></a>').join('')+'</nav>'}
const words=[['База','Поверхня, ребро або точка, від якої відлічують координати чи розміри. Для свердління потрібно також знати, з якого боку дивимося на деталь.','giblab-transfer'],['Боковина','Вертикальна бічна панель корпусу. Її положення визначає, між якими поверхнями встановлюють горизонтальні деталі.','open-cell'],['Габарит','Відстань між крайніми точками за вибраною віссю. Габарит виробу, внутрішній проріз та розмір деталі — різні величини.','dimensions'],['Деталь','Окремий елемент виробу з визначеним матеріалом, розміром та обробкою. Схожий контур ще не означає однакової обробки.','parts-list'],['Заготовка','Матеріал після первинної підготовки, до завершення всіх операцій. Розмір заготовки не завжди дорівнює чистовому.','giblab-size'],['Крайка','Матеріал для облицювання торця панелі. Зазначають конкретний торець, матеріал і товщину крайки.','panel-edges'],['Номенклатура','Довідник позицій в обліковій системі. Назву, одиницю виміру й характеристику звіряють окремо.','accounting'],['Пласть','Одна з двох широких поверхонь плити; не плутайте з вузьким торцем.','panel-edges'],['Присадка','Система отворів для кріплень або фурнітури. Для опису потрібні координати, сторона, діаметр і глибина.','hardware'],['Специфікація','Структурований перелік складових виробу із зазначенням позицій, матеріалів та кількості.','parts-list'],['Чистовий розмір','Розмір готової деталі після всіх запланованих операцій. Його порівнюють з іншим розміром лише на тому самому етапі.','giblab-size']];
let filter='',term='',current='',part='side',explode=false;
const norm=x=>String(x??'').toLocaleLowerCase('uk').replace(/чпу/g,'чпк').replace(/[‐‑‒–—−]/g,'-').replace(/фальш[\s-]*(?=панел|планк)/g,'фальш').replace(/(^|[^\p{L}\p{N}])(?:sd|сд)[-\s]*(?=\d)/gu,'$1сд-').replace(/[’ʼ`']/g,'').replace(/(\d),(?=\d)/g,'$1.').replace(/(\d)\s*[×хx*]\s*(?=\d)/gi,'$1×').replace(/\s*×\s*/g,'×').replace(/\s+/g,' ').trim();
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();m.focus({preventScroll:true});m.scrollIntoView({block:'start'})});
function markTheme(){const dark=getComputedStyle(document.documentElement).getPropertyValue('--mode').includes('dark'),t=$('#theme');t.setAttribute('aria-label',dark?'Увімкнути світлу тему':'Увімкнути темну тему');t.title=t.getAttribute('aria-label');t.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M19.8 15.2A8.7 8.7 0 0 1 8.7 4.1a8.7 8.7 0 1 0 11.1 11.1Z"/></svg>'}
$('#theme').onclick=()=>{let t=getComputedStyle(document.documentElement).getPropertyValue('--mode').includes('dark')?'light':'dark';document.documentElement.dataset.theme=t;set('meble-theme',t);markTheme()};markTheme();matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',markTheme);
const heading=(label,title,desc)=>'<div class="pghead"><div class="eyebrow">'+h(label)+'</div><h1>'+h(title)+'</h1><p class="lead">'+h(desc)+'</p></div>';
const parts={side:['01 · Боковини','Дві вертикальні панелі задають зовнішню ширину. Горизонтальні деталі розміщені між ними.'],top:['02 · Кришка','Верхня панель завдовжки 564 мм: від 600 мм віднято дві боковини по 18 мм.'],bottom:['03 · Дно','Дно замикає корпус знизу. Показано геометрію: спосіб кріплення перевіряють окремо.']};
function drawing(){const P=(x,y,z)=>[Math.round((115+x*.43+y*.32)*10)/10,Math.round((252+x*.125-y*.18-z*.46)*10)/10], poly=(p,fill,d='')=>'<polygon points="'+p.map(pt=>pt.join(',')).join(' ')+'" fill="'+fill+'" stroke="#b3d8bb" stroke-linejoin="round" stroke-width="1.15" '+d+'/>',line=(a,b,color='#8faa99',dash='')=>'<path d="M'+a+' L'+b+'" fill="none" stroke="'+color+'" stroke-width="1" '+(dash?'stroke-dasharray="3 4"':'')+'/>',txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" class="panel-label">'+t+'</text>';
const box=(x,y,z,w,d,k,tag,shift)=>{const o=explode?shift:[0,0,0],p=(a,b,c)=>P(x+a+o[0],y+b+o[1],z+c+o[2]),chosen=tag===part;let colors=chosen?['#467353','#89bc83','#78ad78','#55875e']:['#213f34','#45634d','#3a5845','#2a493b'];return '<g>'+poly([p(0,d,0),p(w,d,0),p(w,d,k),p(0,d,k)],colors[0])+poly([p(w,0,0),p(w,d,0),p(w,d,k),p(w,0,k)],colors[0])+poly([p(0,0,0),p(w,0,0),p(w,0,k),p(0,0,k)],colors[1])+poly([p(0,0,0),p(0,d,0),p(0,d,k),p(0,0,k)],colors[3])+poly([p(0,0,k),p(w,0,k),p(w,d,k),p(0,d,k)],colors[2])+'</g>'};
return '<svg viewBox="0 0 575 400" aria-labelledby="figtitle" role="img"><title id="figtitle">Відкритий корпус, '+(explode?'рознесений вигляд':'вигляд у зборі')+'. Зовнішні габарити: 600 на 400 на 300 міліметрів.</title>'+line(P(0,0,-45),P(600,0,-45))+line(P(0,0,0),P(0,0,-60),'#708c79','3')+line(P(600,0,0),P(600,0,-60),'#708c79','3')+txt(230,337,'600 мм')+line(P(-94,0,0),P(-94,0,400))+line(P(-110,0,0),P(0,0,0),'#708c79','3')+line(P(-110,0,400),P(0,0,400),'#708c79','3')+txt(29,163,'400')+line(P(633,0,0),P(633,300,0))+txt(442,315,'300')+box(582,0,0,18,300,400,'side',[44,0,0])+box(18,0,0,564,300,18,'bottom',[0,0,-48])+box(0,0,0,18,300,400,'side',[-44,0,0])+box(18,0,382,564,300,18,'top',[0,0,49])+txt(18,379,'ІЗОМЕТРІЯ / 01')+txt(430,379,'ОДИНИЦІ: мм')+'</svg>'}
function plate(){return '<div class="plate"><div class="plate-head"><span>Габарити корпусу</span><b>600 × 400 × 300 мм</b></div><div class="board">'+drawing()+'<div class="plate-mode"><button data-mode aria-pressed="'+explode+'">'+(explode?'Зібрати':'Рознести')+' <i class="diag" aria-hidden="true"></i></button></div></div><div class="plate-caption"><div class="parts" role="group" aria-label="Виділити деталь">'+Object.entries(parts).map(([k,p])=>'<button data-part="'+k+'" aria-pressed="'+(k===part)+'">'+p[0]+'</button>').join('')+'</div><p aria-live="polite">'+parts[part][1]+'</p></div></div>'}
function home(){return '<section class="hero"><div class="eyebrow">Меблевий довідник · Виробництво</div><h1>Від креслення<br><em>до цеху.</em></h1><div class="hero-copy"><p class="lead">Чистові розміри, крайка, свердління й складання. Норми для БАЗИС і GibLab: коли діють, які є винятки та що звірити перед запуском.</p><div class="hero-index"><a class="link hero-link" href="#/products">Знайти за виробом <i class="diag" aria-hidden="true"></i></a><a class="link" href="#/factory">Виробничі правила <i class="diag" aria-hidden="true"></i></a></div></div></section><div class="intro-strip"><span>Швидкий перехід</span><p>Відкрийте потрібне правило за операцією або знайдіть розмір у прикладах.</p><a href="#/atlas" class="link">Пошук за розмірами й правилами <i class="diag" aria-hidden="true"></i></a></div>'+topicLinks()+homeFactory()+'<section class="book-contents" aria-labelledby="book-index"><div class="secbar"><div><div class="kicker">02 / Зміст</div><h2 id="book-index">Розділи довідника</h2></div><a href="#/atlas" class="link">Усі матеріали <i class="diag" aria-hidden="true"></i></a></div><div class="chapters">'+sections.map((s,i)=>'<a class="chapter" href="'+securl(s)+'"><span class="chaptercode">'+zero(i+1)+'</span><h3>'+h(sectionLabel(s))+'</h3><p>'+h(sectionDefs[s]||'Матеріали та практичні пояснення.')+'</p><span class="chapterlink" aria-hidden="true"><i class="diag"></i></span></a>').join('')+'</div></section><section class="learn" aria-labelledby="learn-box"><div><div class="kicker">03 / Геометрія</div><h2 id="learn-box">Будова корпусу</h2><p class="lead">Габарити корпусу й розміри панелей. Схема показує розміщення боковин, кришки та дна.</p>'+(by.has('open-cell')?'<a class="link" href="'+u(by.get('open-cell'))+'">Формули габаритів <i class="diag" aria-hidden="true"></i></a>':'')+'</div><div id="plate">'+plate()+'</div></section>'}
const studies={
  'factory-sizing':'<path class="vfill" d="M44 87 119 45l146 33 28 22-74 46L52 111Z"/><path d="m44 87 171 37 78-46m-78 46v22m78-46V78l-174-33m-67 66 167 35m-178-12 176 42m-172-57-7 25m181 17-7 24m-160-92 157 35"/><path class="vhot" d="m215 124 78-46v22l-74 46-4-22Z"/><path class="vhot" d="M226 117v21m-7-17v20m14-28v20m7-24v20m7-24v20m7-24v20m7-24v19m7-23v19m7-23v18m7-22v18m7-22v18"/>',
  'cnc-chain':'<path class="vfill" d="M43 116 156 57l135 27-91 75-157-33Z"/><path d="m43 116 157 32 91-64m-91 64v11m-112-52 72-39 98 20-60 48Z"/><path class="vhot" d="M88 107 111 94 155 88 176 90 198 84 221 101 195 118 165 113 138 126Z"/><path d="M180 38v57m-8-54h16m-15 0v49l7 9 7-9V41"/><ellipse cx="180" cy="99" rx="21" ry="6"/><path d="m72 119 11 2m135 9 9 2m-59 10 6 1"/>',
  'work-order':'<path class="vfill" d="m73 56 143 13 41 106L93 159Z"/><path d="m105 83 94 9m-87 10 86 9m-83 9 91 9m-87 9 62 6"/><path class="vhot" d="m188 145 7 8 18-18"/>',
  'thin-parts':'<path class="vfill" d="m67 118 139-37 58 18-138 40Z"/><path d="m67 118 59 20 138-39m-138 39v16l138-40V99m-197 19v12l59 24"/><path class="vhot" d="m67 145 59 21m-61-26 4 11m54 10 4 11"/>',
  'vitryna':'<path class="vfill" d="M86 59h143v104H86z"/><path d="M101 74h112v74H101zM121 91h74v38h-74z"/><path class="vhot" d="M101 74l20 17m74 0 18-17m-92 55-20 19m94-19 18 19"/>',
  'report-factory':'<path class="vfill" d="M112 57h111v107H112z"/><path d="M137 87h61m-61 16h61m-61 16h61m-61 16h38m-54-48h6m-6 16h6m-6 16h6m-6 16h6"/><path class="vhot" d="m184 143 8 8 17-20"/>'
};
function studySketch(id){return '<svg class="study-sketch" viewBox="0 0 335 207" aria-hidden="true" fill="none" focusable="false">'+(studies[id]||studies['report-factory'])+'</svg>'}
function factoryCard(a,i){return '<a class="factory-card" href="'+u(a)+'"><span class="kicker">'+zero(i+1)+' / '+h(sectionLabel(a.section))+'</span><i class="diag" aria-hidden="true"></i><div class="study-print">'+studySketch(a.id)+'</div><h3>'+h(a.title)+'</h3><p>'+h(a.factoryExample||a.summary)+'</p></a>'}
function homeFactory(){if(!picks.length)return '';const top=['factory-sizing','cnc-chain'].map(id=>picks.find(a=>a.id===id)).filter(Boolean),rest=picks.filter(a=>!top.includes(a));return '<section class="factory-band" aria-labelledby="home-factory"><div class="secbar"><div><div class="kicker">01 / Виробничий довідник</div><h2 id="home-factory">Робочі приклади</h2></div><a href="#/factory" class="link">Усі правила <i class="diag" aria-hidden="true"></i></a></div><div class="factory-grid">'+[...top,...rest].map(factoryCard).join('')+'</div></section>'}
function factoryPage(){return heading('Цех / Довідник','Виробничі правила','Знайдіть розмір, обробку, вузол або перевірку скрипту. Матеріали відділяють виробничі норми від прикладів та технічних можливостей.')+topicLinks()+refLookup('Наприклад: припуск, ДВП, XNC…')}
const kindNames={model:'Розбір моделі',case:'Розібраний приклад',norm:'Виробнича норма',script:'Скрипт перевірки',manual:'Ручна перевірка (не перевіряє скрипт)',tech:'Технічна довідка',base:'Огляд і приклади'};
const kindTabs={model:'Розбори моделей',case:'Розібрані приклади',norm:'Виробничі норми',script:'Скрипт перевірки',manual:'Ручна перевірка',tech:'Технічна довідка',base:'Огляди й приклади'};
// Published links are stable; this legacy slug is a manual check, not an automated one.
const kindOverrides=new Map([['script-wardrobe-depth','manual']]);
const kindOf=a=>kindOverrides.get(a.id)||/^(norm|script|tech|case|model)-/.exec(a.id)?.[1]||'base';
const kindText=a=>kindNames[kindOf(a)];
const families=[
 {id:'wardrobes',title:'Шафи',desc:'Наповнення, навіска, внутрішня глибина, відкривання та задні стінки.',seeds:['norm-wardrobe','script-wardrobe-depth','shelving-dvp','fittings-factory','mirrors','assembly','case-mirror-faces']},
 {id:'kitchens',title:'Кухні',desc:'Перевірки корпусу, фасаду, підвішування, присадки й доступу під час складання.',seeds:['norm-kitchen','hardware','fixed-geometry','panel-standard','assembly']},
 {id:'pedestals',title:'Тумби',desc:'Кришка й опори, рейки, шухляди, доступ до кріплень і зазори.',seeds:['norm-deflection','deflection','production-drawers','norm-drawers','assembly','case-fix-before-slider']},
 {id:'dressers',title:'Комоди',desc:'Шухляди, напрямні, фасади та послідовність монтажу.',seeds:['production-drawers','norm-drawers','mirrors','assembly']},
 {id:'tables',title:'Столи',desc:'Стільниця, зв’язки, поперечні планки й вільний хід під час складання.',seeds:['norm-deflection','deflection','assembly','case-fix-before-slider']},
 {id:'display',title:'Вітрини',desc:'Скло, пази, рамкові фасади, вузькі планки та крайка.',seeds:['vitryna','norm-glass','norm-vitryna-paz','fixed-geometry']},
 {id:'shelves',title:'Полиці й стелажі',desc:'Опори, корисні розміри, переставлення полиць і прогин.',seeds:['norm-shelves','shelving-dvp','norm-deflection','deflection','giblab-size']}
];
const familyMap=new Map(families.map(f=>[f.id,f]));
const familyAliases=new Map(Object.entries({wardrobe:'wardrobes',kitchen:'kitchens',pedestal:'pedestals',cabinet:'pedestals',dresser:'dressers',table:'tables',vitryna:'display',shelf:'shelves',rack:'shelves','шафа':'wardrobes','тумба':'pedestals','кухня':'kitchens','комод':'dressers','стіл':'tables','вітрина':'display','полиці':'shelves','стелажі':'shelves'}));
for(const f of families){familyAliases.set(f.id,f.id);familyAliases.set(norm(f.title),f.id)}
const familySlug=s=>familyAliases.get(norm(s));
const familyOf=new Map(articles.map(a=>{
  const assigned=new Set((Array.isArray(a.products)?a.products:[]).map(familySlug).filter(id=>familyMap.has(id)));
  for(const f of families)if(f.seeds.includes(a.id))assigned.add(f.id);
  return [a.id,assigned];
}));
function familyUrl(f){return '#/products'+(f?'/'+encodeURIComponent(f.id):'')}
function familyWeight(f,a){
  const source=kindOf(a),i=f.seeds.indexOf(a.id);
  if(source==='norm'&&i>=0)return 200-i;
  return ({model:95,case:65,norm:55,script:35,manual:35,tech:23,base:10})[source]+(i>=0?3:0);
}

function productLinks(a){
  const groups=families.filter(f=>familyOf.get(a.id)?.has(f.id));
  return groups.length?'<nav class="product-links" aria-label="Пов’язані вироби">'+groups.map(f=>'<a href="'+familyUrl(f)+'">'+h(f.title)+'</a>').join('')+'</nav>':'';
}
function productPage(f){
  const links='<nav class="quick-topics" aria-label="Групи виробів"><a href="#/products">Усі вироби</a>'+families.map(g=>'<a href="'+familyUrl(g)+'"'+(g===f?' aria-current="page"':'')+'>'+h(g.title)+'</a>').join('')+'</nav>';
  if(f){
    return '<div class="entry"><a class="back" href="#/products">← Усі вироби</a></div>'+heading('Вироби / Вузли',f.title,f.desc)+links+refLookup('Шукати у цій групі виробів…');
  }
  return heading('Покажчик / Вироби','За виробом','Виберіть групу, щоб знайти вузол, розмір або перевірку. Спільні правила можуть бути в кількох групах — їхня адреса й зміст однакові.')+
    '<div class="product-directory">'+families.map((g,i)=>{
      const found=articles.filter(a=>familyOf.get(a.id)?.has(g.id));
      const order=a=>familyWeight(g,a);
      const main=[...found].sort((a,b)=>order(b)-order(a)).slice(0,3);
      return '<section class="product-family"><div><div class="kicker">'+zero(i+1)+' / '+found.length+' матеріалів</div><h2><a href="'+familyUrl(g)+'">'+h(g.title)+' <i class="diag" aria-hidden="true"></i></a></h2><p>'+h(g.desc)+'</p></div><ul aria-label="Вибрані матеріали">'+main.map(a=>'<li><a href="'+u(a)+'">'+h(a.title)+' <span>'+h(kindText(a))+'</span></a></li>').join('')+'</ul></section>';
    }).join('')+'</div><p><a class="link" href="#/atlas">Пошук за операцією, розміром або форматом <i class="diag" aria-hidden="true"></i></a></p>';
}
const decisionNames={yes:'Можна',no:'Не можна',depends:'Залежить від умов'};
const decisionOf=a=>(Array.isArray(a.decisions)?a.decisions:[]).filter(d=>d&&Object.hasOwn(decisionNames,d.kind)&&typeof d.text==='string'&&d.text.trim());
function decisionBlocks(a){
  const rules=decisionOf(a);
  return rules.length?'<dl class="decision-list">'+rules.map(({kind,text})=>'<div data-decision="'+kind+'"><dt>'+decisionNames[kind]+'</dt><dd>'+h(text)+'</dd></div>').join('')+'</dl>':'';
}
const indexTemplate=document.createElement('template');
function indexed(a){
  indexTemplate.innerHTML=a.body||'';
  const chunks=[];let anchor='';
  for(const node of indexTemplate.content.querySelectorAll('h2, p, li, tr, dd, pre, blockquote')){
    if(node.tagName==='H2'){anchor=node.id||'';continue}
    const raw=(node.tagName==='TR'?[...node.children].map(c=>c.textContent).join(' · '):node.textContent).replace(/\s+/g,' ').trim();
    if(raw)chunks.push({raw,norm:norm(raw),anchor});
  }
  for(const d of decisionOf(a))chunks.push({raw:d.text,norm:norm(d.text),anchor:''});
  const title=norm(a.title),tags=norm((a.tags||[]).join(' ')),summary=norm([a.summary,a.factoryExample].filter(Boolean).join(' '));
  return {a,title,tags,summary,chunks,hay: [title,tags,summary,norm(sectionLabel(a.section)),norm(indexTemplate.content.textContent),chunks.map(c=>c.norm).join(' ')].join(' ')};
}
const searchIndex=articles.map(indexed);
indexTemplate.innerHTML='';
const pageSize=24;
let kind='',limit=pageSize,family=null;
function regexp(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function matchers(value){
  return (norm(value).match(/"[^"]+"|\S+/g)||[]).slice(0,20).map(token=>{
    const phrase=token[0]==='"'&&token.endsWith('"'), w=phrase?token.slice(1,-1):token;
    if(/^[+−-]?\d+(?:\.\d+)?(?:×\d+(?:\.\d+)?){0,3}$/.test(w)){
      const rx=new RegExp('(?:^|[^0-9.])'+regexp(w)+'(?![0-9]|\\.[0-9])');
      return s=>rx.test(s);
    }
    return s=>s.includes(w);
  });
}
const factoryIndex=searchIndex.filter(({a})=>factoryArticles.includes(a)||kindOf(a)!=='base');
const familyIndexes=new Map(families.map(f=>[f.id,searchIndex.filter(({a})=>familyOf.get(a.id)?.has(f.id))]));
const pool=()=>current==='factory'?factoryIndex:current==='products'&&family?familyIndexes.get(family.id):searchIndex;
function resultset(){
  const wanted=matchers(term),exactValue=/(?:^|\s)\d+(?:[.,]\d+)?(?:\s|$|×)/.test(norm(term));
  return pool().map((x,i)=>({x,i})).filter(({x})=>(!filter||x.a.section===filter)&&(!kind||kindOf(x.a)===kind)&&wanted.every(hit=>hit(x.hay)))
    .map(({x,i})=>({x,i,score:wanted.reduce((n,hit)=>n+(hit(x.title)?8:0)+(hit(x.tags)?4:0)+(hit(x.summary)?2:0),0)})).sort((a,b)=>(exactValue?Number(kindOf(b.x.a)==='norm')-Number(kindOf(a.x.a)==='norm'):0)||b.score-a.score||(wanted.length?Number(kindOf(b.x.a)==='norm')-Number(kindOf(a.x.a)==='norm'):0)||(family?familyWeight(family,b.x.a)-familyWeight(family,a.x.a):0)||a.i-b.i).map(({x})=>x);
}
function resultSnippet(item){
  const tests=matchers(term);
  if(!tests.length||tests.every(hit=>hit([item.title,item.summary].join(' '))))return null;
  let best=null,points=0;
  for(const chunk of item.chunks) {
    const n=tests.filter(hit=>hit(chunk.norm)).length;
    if(n>points||(n===points&&best&&chunk.raw.length<=360&&best.raw.length>360)){best=chunk;points=n;}
  }
  if(!best||!points)return null;
  const raw=best.raw;
  if(raw.length<=320)return {text:raw,anchor:best.anchor};
  const sentences=raw.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[raw];
  const useful=sentences.map(s=>({s:s.trim(),hits:tests.filter(hit=>hit(norm(s))).length})).sort((a,b)=>b.hits-a.hits)[0]?.s||raw;
  if(useful.length<=320)return {text:useful,anchor:best.anchor};
  const words=useful.split(' ');
  let hit=words.findIndex(w=>tests.some(test=>test(norm(w))));
  if(hit<0)hit=0;
  const from=Math.max(0,hit-9),end=Math.min(words.length,hit+23);
  return {text:(from?'… ':'')+words.slice(from,end).join(' ')+(end<words.length?' …':''),anchor:best.anchor};
}
function rows(list){return list.map((entry,i)=>{const a=entry.a,sample=resultSnippet(entry);return '<a class="row" data-result-i="'+i+'" href="'+u(a)+(typeof sample?.anchor==='string'&&sample.anchor?'/'+encodeURIComponent(sample.anchor):'')+'"><span class="no">'+zero(i+1)+'</span><span><strong>'+h(a.title)+'</strong><small>'+h(current==='factory'?a.factoryExample||a.summary:a.summary)+'</small>'+(sample?'<small class="hit-snippet">'+h(sample.text)+'</small>':'')+'</span><span class="row-tail">'+h(sectionLabel(a.section))+'<br><span class="row-kind">'+h(kindText(a))+'</span> <i class="diag" aria-hidden="true"></i></span></a>'}).join('')}
function searchHash(){
  const p=new URLSearchParams();
  if(term.trim())p.set('q',term.trim().slice(0,200));
  if(kind)p.set('kind',kind);
  const loc=current==='factory'?'#/factory':current==='products'?familyUrl(family):'#/atlas';
  if(current!=='atlas'&&filter)p.set('section',filter);
  return loc+(current==='atlas'&&filter?'/'+encodeURIComponent(filter):'')+(p.size?'?'+p.toString():'');
}
function refresh(){
  const items=resultset(),shown=items.slice(0,limit);
  $('#results').innerHTML=items.length?rows(shown):'<div class="blank"><h2>Збігів не знайдено</h2><p>Змініть запит або заберіть один із фільтрів.</p><button class="subbtn" data-reset>Скинути пошук</button>'+(current==='products'&&term?'<a class="link no-matches-all" href="#/atlas?'+h(new URLSearchParams({q:term}).toString())+'">Шукати в усьому довіднику</a>':'')+'</div>';
  $('#count').textContent='Знайдено матеріалів: '+items.length+(shown.length<items.length?' · показано '+shown.length:'');
  const pager=$('#result-more');
  pager.innerHTML=shown.length<items.length?'<button class="subbtn" data-more>Показати ще '+Math.min(pageSize,items.length-shown.length)+'</button>':'';
  $('#search-clear').hidden=!term&&!filter&&!kind;
  m.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  m.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
}
function lookup(placeholder){return '<label class="lookup"><span aria-hidden="true">⌕</span><input id="query" type="search" maxlength="200" autocomplete="off" aria-label="Пошук у матеріалах" placeholder="'+h(placeholder)+'" value="'+h(term)+'"><span aria-hidden="true" class="meta">/</span></label>'}
function facetPanel(){
  const items=pool();
  const available=sections.filter(s=>items.some(({a})=>a.section===s));
  const kinds=Object.keys(kindTabs).filter(k=>items.some(({a})=>kindOf(a)===k));
  const chip=(name,value,label,n)=>'<button class="filter" data-'+name+'="'+h(value)+'"'+(value===(name==='kind'?kind:filter)?' aria-pressed="true"':' aria-pressed="false"')+'>'+h(label)+' <span class="facet-count">'+n+'</span></button>';
  return '<div class="facets"><div><div class="kicker" id="facet-section">Розділ</div><div class="filterbar" role="group" aria-labelledby="facet-section">'+chip('filter','','Усі розділи',items.length)+available.map(s=>chip('filter',s,sectionLabel(s),items.filter(({a})=>a.section===s).length)).join('')+'</div></div>'+(kinds.length>1?'<div><div class="kicker" id="facet-kind">Тип матеріалу</div><div class="filterbar" role="group" aria-labelledby="facet-kind">'+chip('kind','','Усі типи',items.length)+kinds.map(k=>chip('kind',k,kindTabs[k],items.filter(({a})=>kindOf(a)===k).length)).join('')+'</div></div>':'')+'</div>';
}
function searchResults(){
  return '<div class="search-state"><div id="count" role="status" class="meta"></div><button type="button" id="search-clear" class="textbtn" data-reset hidden>Очистити фільтри</button></div><div id="results" class="rows"></div><div id="result-more"></div>';
}
function refLookup(placeholder){return lookup(placeholder)+'<p class="search-help">Пошук за точним розміром, наприклад <strong>3,5×16</strong>, або за словами. Можна вводити кому або крапку як десятковий роздільник.</p>'+facetPanel()+searchResults()}
function atlas(){return heading('Покажчик / Теми','Довідник конструктора','Шукайте правила, точні розміри та способи перевірки. Поєднуйте запит з розділом і типом матеріалу.')+refLookup('Наприклад: 3,5×16, кут, PROJECT…')}
function glossary(){return heading('Термінологія / 03','Словник майстерні','Короткі визначення конструктивних і виробничих термінів. Перейдіть до матеріалу, щоб побачити контекст.')+'<div class="gloss">'+words.map(([w,d,id])=>'<section><h2>'+h(w)+'</h2><p>'+h(d)+'</p>'+(by.has(id)?'<a class="link" href="'+u(by.get(id))+'">У контексті →</a>':'')+'</section>').join('')+'</div>'}
function sources(){return heading('Бібліографія / 04','Джерела й межі','Звіряйте технічні параметри за документацією вашої версії програми, фурнітури й обладнання. Виробничі правила застосовуйте у зазначених умовах.')+'<ul class="srclist">'+(data.sources||[]).filter(s=>/^https?:\/\//.test(s.url)).map(s=>'<li><a href="'+h(s.url)+'" rel="noreferrer">'+h(s.title)+'</a></li>').join('')+'</ul><p class="callout">Перед запуском звірте геометрію, міцність, фурнітуру та можливість складання конкретного виробу.</p>'}
function article(a){
  if(!a)return notfound();
  const tags=new Set((a.tags||[]).map(t=>norm(t)));
  const score=b=>(a.related||[]).includes(b.id)?100:Number(a.section===b.section)+2*(b.tags||[]).filter(t=>tags.has(norm(t))).length;
  const related=articles.filter(b=>b.id!==a.id&&score(b)>0).sort((b,c)=>score(c)-score(b)).slice(0,6);
  const summary=(a.summary||'').trim(),example=(a.factoryExample||'').trim();
  return '<div class="entry"><a href="'+securl(a.section)+'" class="back">← Довідник / '+h(sectionLabel(a.section))+'</a></div><div class="article-layout"><article class="reader"><div class="pghead"><div class="eyebrow">'+h(sectionLabel(a.section))+' · '+h(kindText(a))+'</div><h1>'+h(a.title)+'</h1><p class="subtitle">'+h(summary)+'</p></div>'+productLinks(a)+(a.id==='script-wardrobe-depth'&&by.has('norm-wardrobe')?'<p class="manual-ref"><a class="link" href="#/article/norm-wardrobe/norm-rule-052">Виробнича норма: шафа глибиною менш як 500 мм</a></p>':'')+decisionBlocks(a)+(example&&norm(example)!==norm(summary)?'<div class="article-example"><div class="kicker">Коротко</div><p>'+h(example)+'</p></div>':'')+'<nav id="inline-toc" class="inline-toc" aria-label="У статті" hidden></nav><div class="body">'+a.body+'</div></article><aside class="side"><div class="kicker">Споріднені матеріали</div>'+related.map(b=>'<a href="'+u(b)+'">'+h(b.title)+' <i class="diag" aria-hidden="true"></i></a>').join('')+(a.factoryExample?'<a href="#/factory"><strong>Усі виробничі правила</strong> <i class="diag" aria-hidden="true"></i></a>':'')+'<a href="#/glossary">Словник майстерні <i class="diag" aria-hidden="true"></i></a><a href="#/sources">Джерела <i class="diag" aria-hidden="true"></i></a></aside></div>';
}
function articleDecorate(a,requested){
  const body=$('.reader .body'),toc=$('#inline-toc');
  if(!a||!body||!toc)return null;
  for(const el of body.querySelectorAll('h2,h3,dt,strong')){
    const text=norm(el.textContent).replace(/:$/,'');
    if(text==='можна')el.dataset.decision='yes';
    else if(text==='не можна')el.dataset.decision='no';
    else if(text.startsWith('залежить від'))el.dataset.decision='depends';
    if(el.tagName==='DT'&&el.hasAttribute('data-decision'))el.nextElementSibling?.classList.add('decision-dd');
  }
  const headings=[...body.querySelectorAll('h2')],links=[],used=new Set();
  for(const [i,node] of headings.entries()){
    const stem=node.id||norm(node.textContent).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'section-'+i;
    let id=stem,k=1;while(used.has(id)||document.getElementById(id)&&document.getElementById(id)!==node)id=stem+'-'+(++k);
    used.add(id);node.id=id;node.tabIndex=-1;
    links.push('<a href="'+u(a)+'/'+encodeURIComponent(id)+'">'+h(node.textContent)+'</a>');
  }
  if(links.length>=2){
    toc.hidden=false;
    const listing='<div class="article-topics">'+links.join('')+'</div>';
    toc.innerHTML=links.length>6?'<details><summary>У цьому матеріалі · '+links.length+' пунктів</summary>'+listing+'</details>':'<div class="kicker">У цьому матеріалі</div>'+listing;
  }
  if(kindOf(a)!=='base'&&!body.querySelector('details')&&headings.length>1){
    const first=headings[0],second=headings[1];
    if(first.parentNode===body&&second.parentNode===body){
      const more=document.createElement('details');more.className='body-more';more.innerHTML='<summary>Докладніше: умови, винятки й перевірка</summary>';
      for(let n=second;n;){const next=n.nextSibling;more.append(n);n=next}
      body.append(more);
    }
  }
  let target;if(requested)target=[...body.querySelectorAll('[id]')].find(el=>el.id===requested);
  if(target){for(let node=target.parentElement;node&&node!==body;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true}
  return target;
}
function notfound(){return heading('404 / Поза довідником','Сторінку не знайдено','Можливо, посилання змінилося. Пошукайте потрібну тему в покажчику.')+'<a class="btn" href="#/atlas">Відкрити довідник →</a>'}
let wantsearch=false;
function render(move=false){
  const [path,rawParams='']=location.hash.replace(/^#\/?/,'').split(/\?(.*)/s);
  let seg;try{seg=path.split('/').map(decodeURIComponent)}catch{seg=['404']}
  const [page,id,sectionId]=seg,params=new URLSearchParams(rawParams);
  current=page||'home';
  if(current==='route'){current='atlas';history.replaceState(null,'','#/atlas')}
  family=current==='products'?familyMap.get(id)||null:null;
  if(current==='atlas'||current==='factory'||family){
    term=(params.get('q')||'').slice(0,200);
    const asked=current==='atlas'?id:params.get('section'),section=asked==='Практикум'?'Випадки':asked;
    filter=sections.includes(section)?section:'';
    const k=params.get('kind');kind=Object.hasOwn(kindTabs,k)?k:'';
    limit=pageSize;
    if(filter&&asked!==section)history.replaceState(null,'',searchHash());
  }
  const a=by.get(id);
  let title='Виробнича енциклопедія',target=null;
  switch(current){
    case'home':m.innerHTML=home();break;
    case'atlas': case'factory':
      title=current==='atlas'?'Довідник конструктора':'Виробничі правила';m.innerHTML=current==='atlas'?atlas():factoryPage();refresh();
      $('#query').oninput=e=>{term=e.target.value;limit=pageSize;history.replaceState(null,'',searchHash());refresh()};break;
    case'products':
      title=family?.title||'За виробом';
      m.innerHTML=id&&!family?notfound():productPage(family);
      if(family){refresh();$('#query').oninput=e=>{term=e.target.value;limit=pageSize;history.replaceState(null,'',searchHash());refresh()}}break;
    case'glossary':title='Словник майстерні';m.innerHTML=glossary();break;
    case'sources':title='Джерела';m.innerHTML=sources();break;
    case'article':title=a?.title||'Сторінку не знайдено';m.innerHTML=article(a);target=articleDecorate(a,sectionId);break;
    default:title='Сторінку не знайдено';m.innerHTML=notfound();
  }
  document.title=title+' · Меблевий довідник';
  document.querySelectorAll('header nav a').forEach(a=>{if(a.hash==='#/'+current||(current==='article'&&a.hash===(by.get(id)?.factoryExample?'#/factory':'#/atlas')))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true})}
  else if(move){window.scrollTo(0,0);m.focus({preventScroll:true})}
  if(wantsearch&&current==='atlas'){$('#query').focus();wantsearch=false}
}
m.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-mode')||b.hasAttribute('data-part')){
    if(b.hasAttribute('data-mode'))explode=!explode;else part=b.dataset.part;
    $('#plate').innerHTML=plate();$(b.hasAttribute('data-mode')?'[data-mode]':'[data-part="'+part+'"]').focus({preventScroll:true});
  }else if(b.hasAttribute('data-filter')||b.hasAttribute('data-kind')){
    if(b.hasAttribute('data-filter'))filter=b.dataset.filter;else kind=b.dataset.kind;
    limit=pageSize;history.replaceState(null,'',searchHash());refresh();
  }else if(b.hasAttribute('data-reset')){
    term='';filter='';kind='';limit=pageSize;history.replaceState(null,'',searchHash());$('#query').value='';refresh();$('#query').focus();
  }else if(b.hasAttribute('data-more')){
    const previous=limit;limit+=pageSize;refresh();$('[data-result-i="'+previous+'"]')?.focus();
  }
});
let closedForPrint=[];
window.addEventListener('beforeprint',()=>{closedForPrint=[...m.querySelectorAll('.reader details:not([open])')];for(const d of closedForPrint)d.open=true});
window.addEventListener('afterprint',()=>{for(const d of closedForPrint)if(d.isConnected)d.open=false;closedForPrint=[]});
function openSearch(){if($('#query')){$('#query').focus();$('#query').select();return}term='';wantsearch=true;location.hash='/atlas'}$('#search-btn').onclick=openSearch;document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/input|textarea|select/i.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();openSearch()}if(e.key==='Escape'&&$('#query')&&document.activeElement===$('#query')){$('#query').blur();$('#search-btn').focus()}});window.addEventListener('hashchange',()=>render(true));render();})();
