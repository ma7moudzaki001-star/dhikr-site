// الأدعية، أسماء الله الحسنى، الأحاديث، والبحث
const norm=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/(صل|زك|حي|نج|مشك)و[اٱ]?(?=[ةه])/g,'$1ا').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const textCard=(t,src,id='')=>`<article class="dk" ${id}><p class="tx">${esc(t)}</p><p class="note">${esc(src)}</p><button class="mini copy">نسخ</button></article>`;
function wireCopy(){
  view.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{
    navigator.clipboard.writeText(b.parentElement.querySelector('.tx').textContent).then(()=>{b.textContent='تم النسخ ✓'}).catch(()=>{b.textContent='تعذّر النسخ'});
  });
}
function duasPage(){
  view.innerHTML=DUAS.map(([title,list])=>`<h2>${title}</h2>${list.map(([t,s])=>textCard(t,s)).join('')}`).join('');wireCopy();
}
function namesPage(){
  view.innerHTML=`<h2>أسماء الله الحسنى</h2>
  <p class="note">قال رسول الله ﷺ: «إن لله تسعة وتسعين اسمًا، مائة إلا واحدًا، من أحصاها دخل الجنة» (متفق عليه). وسرد الأسماء المشهور من رواية الترمذي، وفي ثبوت السرد خلاف بين أهل العلم.</p>
  <div class="names">${NAMES.map((n,i)=>`<div><small>${ar(i+1)}</small><b>${n}</b></div>`).join('')}</div>`;
}
function hadithPage(){
  view.innerHTML=`<h2>أحاديث نبوية صحيحة</h2><p class="note">من «الأربعين النووية» ما رواه البخاري أو مسلم</p>${HADITH.map(([t,n])=>textCard(t,`الحديث رقم ${ar(n)} في الأربعين النووية`)).join('')}`;wireCopy();
}

function learnPage(id){
  const [,title,blocks]=LEARN.find(l=>l[0]===id);
  const chips=id==='seerah'?'':`<div class="chips">${LEARN.filter(l=>l[0]!=='seerah').map(l=>`<a href="#${l[0]}" class="${l[0]===id?'on':''}">${l[1]}</a>`).join('')}</div>`;
  view.innerHTML=chips+`<h2>${title}</h2>`+blocks.map(([h,note,items,num])=>{const tag=num?'ol':'ul';
    return `<article class="dk learn"><h3>${h}</h3><${tag}>${items.map(x=>`<li>${x}</li>`).join('')}</${tag}>${note?`<p class="note">${note}</p>`:''}</article>`}).join('');
}

let ayatLoading=null;
const loadAyat=()=>window.AYAT?Promise.resolve():ayatLoading||(ayatLoading=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src='data/search.js';s.onload=ok;s.onerror=()=>{ayatLoading=null;no()};document.head.append(s);
}));
let lastQuery='';
function searchPage(){
  view.innerHTML=`<h2>البحث</h2><input class="search" id="sq" placeholder="اكتب كلمة: آية، دعاء، ذكر، حديث، اسم، سورة، مدينة..." aria-label="بحث"><div id="res"></div>`;
  const box=$('#sq');box.value=lastQuery;
  let timer;
  box.oninput=()=>{clearTimeout(timer);timer=setTimeout(runSearch,250)};
  box.focus();runSearch();
}
function runSearch(){
  const box=$('#sq');if(!box)return;
  lastQuery=box.value;const k=norm(box.value.trim()),res=$('#res');
  if(k.length<2){res.innerHTML='<p class="note">اكتب حرفين على الأقل</p>';return}
  const has=t=>norm(t).includes(k);
  const group=(title,items)=>items.length?`<h3>${title} (${ar(items.length)})</h3>${items.slice(0,30).join('')}${items.length>30?'<p class="note">تظهر أول ٣٠ نتيجة، اكتب كلمات أكثر</p>':''}`:'';
  const link=(href,title,text)=>`<a class="hit" href="#${href}"><b>${esc(title)}</b>${text?`<span>${esc(text)}</span>`:''}</a>`;
  const pages=[...LEARN.map(l=>[l[0],l[1]]),['prayer','مواقيت الصلاة والأذان'],['masbaha','المسبحة'],['quran','القرآن الكريم'],['duas','الأدعية'],['names','أسماء الله الحسنى'],['hadith','الأحاديث'],...ADHKAR.map(c=>[c[0],c[1]])];
  let html=group('الأقسام',pages.filter(p=>has(p[1])).map(p=>link(p[0],p[1])))
    +group('السور',SURAHS.map((s,i)=>[s,i]).filter(([s])=>has('سورة '+s[0])).map(([s,i])=>link('surah-'+(i+1),'سورة '+s[0],`صفحة ${ar(s[3])}`)))
    +group('أسماء الله الحسنى',NAMES.filter(has).map(n=>link('names',n)))
    +group('الأذكار',ADHKAR.flatMap(c=>c[2].filter(d=>has(d.t+' '+(d.n||''))).map(d=>link(c[0],c[1],d.t))))
    +group('الأدعية',DUAS.flatMap(([,l])=>l.filter(([t,s])=>has(t+' '+s)).map(([t,s])=>link('duas',s,t))))
    +group('تعلّم دينك والسيرة',LEARN.flatMap(l=>l[2].flatMap(([h,,items])=>items.filter(x=>has(h+' '+x)).map(x=>link(l[0],h,x)))))
    +group('الأحاديث',HADITH.filter(([t])=>has(t)).map(([t,n])=>link('hadith','الأربعين النووية '+ar(n),t)));
  const ayat=window.AYAT?AYAT.filter(a=>has(a[3])).map(([s,a,p,t])=>`<a class="hit" href="#page-${p}" data-k="${s}:${a}"><b>سورة ${SURAHS[s-1][0]}: ${ar(a)}</b><span>${esc(t)}</span></a>`):[];
  res.innerHTML=html+group('آيات القرآن',ayat)||(window.AYAT?'<p>لا توجد نتائج</p>':'<p class="note">جارٍ البحث في القرآن...</p>');
  res.querySelectorAll('[data-k]').forEach(a=>a.onclick=()=>save('quran-mark',a.dataset.k));
  if(!window.AYAT)loadAyat().then(runSearch).catch(()=>{res.insertAdjacentHTML('beforeend','<p>تعذّر تحميل نص القرآن</p>')});
}
