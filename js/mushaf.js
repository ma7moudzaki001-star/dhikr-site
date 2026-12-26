// عرض القرآن الكريم صفحةً صفحة بتقسيم مصحف المدينة
// الخطوط (خطوط مجمع الملك فهد QCF4) تُحمَّل من الإنترنت
const QCF_URL='https://cdn.jsdelivr.net/npm/quran-qcf4@1.1.0/fonts-woff2/';
const JUZ_PAGES=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const fontCache={};

function loadFont(i){
  const name=i?'QCF4_Hafs_'+String(i).padStart(2,'0'):'QCF4_QBSML';
  if(!fontCache[name]){
    const face=new FontFace(name,`url(${QCF_URL}${name}${i?'_W':''}.woff2)`);
    fontCache[name]=face.load().then(f=>{document.fonts.add(f);return name}).catch(e=>{delete fontCache[name];throw e});
  }
  return fontCache[name];
}
const fontName=i=>i?'QCF4_Hafs_'+String(i).padStart(2,'0'):'QCF4_QBSML';

function quranIndex(){
  const plain=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  view.innerHTML=`<h2>القرآن الكريم</h2>
  <div class="qbar">
    <select id="juz" aria-label="الجزء"><option value="">اذهب إلى جزء</option>${JUZ_PAGES.map((p,i)=>`<option value="${p}">الجزء ${ar(i+1)}</option>`).join('')}</select>
    <input id="pg" type="number" min="1" max="604" placeholder="صفحة" aria-label="رقم الصفحة"><button class="mini" id="go">اذهب</button>
  </div>
  <input class="search" id="q" placeholder="ابحث باسم السورة أو رقمها" aria-label="بحث"><div class="surahs" id="list"></div>`;
  const draw=()=>{const k=plain($('#q').value.trim()).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    $('#list').innerHTML=SURAHS.map((s,i)=>(!k||String(i+1)===k||plain(s[0]).includes(k))?`<a href="#surah-${i+1}"><span class="num">${ar(i+1)}</span><b>${s[0]}</b><small>ص ${ar(s[3])} · ${ar(s[2])} آية</small></a>`:'').join('')||'<p>لا توجد سورة بهذا الاسم</p>'};
  $('#q').oninput=draw;draw();
  $('#juz').onchange=e=>{if(e.target.value)location.hash='page-'+e.target.value};
  const go=()=>{const n=+$('#pg').value;if(n>=1&&n<=604)location.hash='page-'+n};
  $('#go').onclick=go;$('#pg').onkeydown=e=>{if(e.key==='Enter')go()};
}

let currentPage=0;
function showPage(n){
  currentPage=n;save('quran-page',n);
  const lines=MUSHAF[n-1],mark=load('quran-mark',null);
  const first=lines.find(Array.isArray),sura=first?first[0][2]:lines[0].h;
  const juz=JUZ_PAGES.filter(p=>p<=n).length;
  const short=n<=2; // الفاتحة وأول البقرة: السطور في المنتصف
  view.innerHTML=`<div class="qbar"><a class="link" href="#quran">→ فهرس السور</a></div>
  <div class="page"><div class="phead"><span>سورة ${SURAHS[sura-1][0]}</span><span>الجزء ${ar(juz)}</span></div>
  <div class="lines">${lines.map(l=>{
    if(l.h)return `<div class="line head" style="font-family:QCF4_QBSML">${l.c}</div>`;
    if(l.b)return `<div class="line center" style="font-family:QuranLocal;font-size:.9em">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>`;
    return `<div class="line${short?' center':''}">${l.map(([f,c,s,a])=>`<span class="w" data-k="${s}:${a}" style="font-family:${fontName(f)}">${c}</span>`).join('')}</div>`;
  }).join('')}</div><div class="pnum">${ar(n)}</div></div>
  <div class="pager">${n>1?`<a class="mini" href="#page-${n-1}">الصفحة السابقة</a>`:''}${n<604?`<a class="mini" href="#page-${n+1}">الصفحة التالية</a>`:''}</div>
  <p class="note" style="text-align:center" id="hint">اضغط على أي آية لتعليمها · استخدم سهمي لوحة المفاتيح أو اسحب للتقليب</p>`;

  const paint=k=>view.querySelectorAll('.w').forEach(w=>w.classList.toggle('mark',w.dataset.k===k));
  if(mark)paint(mark);
  mountPlayer(n);
  view.querySelectorAll('.w').forEach(w=>w.onclick=()=>{save('quran-mark',w.dataset.k);paint(w.dataset.k)});

  const fonts=new Set([1,0]);lines.filter(Array.isArray).forEach(l=>l.forEach(w=>fonts.add(w[0])));
  Promise.all([...fonts].map(loadFont)).then(()=>{if(currentPage===n)fitPage()})
    .catch(()=>{if(currentPage===n)$('#hint').textContent='تعذّر تحميل خط المصحف، تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة'});
}

// يضبط حجم الخط بحيث يملأ أطول سطر عرض الصفحة
function fitPage(){
  const box=document.querySelector('.lines');if(!box)return;
  const rows=[...box.querySelectorAll('.line:not(.head)')];
  const natural=r=>[...r.children].reduce((s,c)=>s+c.getBoundingClientRect().width,0)||(()=>{const g=document.createRange();g.selectNodeContents(r);return g.getBoundingClientRect().width})();
  box.style.fontSize='40px';
  const widest=Math.max(...rows.map(natural));
  let size=40*box.clientWidth/widest*0.99;
  if(currentPage<=2)size*=0.85;
  box.style.fontSize=size+'px';
  // السطور القصيرة (آخر السورة) تُوسَّط
  rows.forEach(r=>{if(r.children.length&&natural(r)<box.clientWidth*0.75)r.classList.add('center')});
  box.style.visibility='visible';
}

const turn=d=>{const n=currentPage+d;if(/^#(page|surah)-/.test(location.hash)&&n>=1&&n<=604)location.hash='page-'+n};
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')turn(1);if(e.key==='ArrowRight')turn(-1)});
let touchX=null;
addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{if(touchX===null)return;const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>70)turn(dx>0?1:-1);touchX=null},{passive:true});
addEventListener('resize',fitPage);
