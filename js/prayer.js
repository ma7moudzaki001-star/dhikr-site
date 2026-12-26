// التاريخ الهجري والميلادي + مواقيت الصلاة + الأذان والتنبيهات
const CITIES=[
  ['القاهرة',30.0444,31.2357,'Africa/Cairo','Egyptian'],['الإسكندرية',31.2001,29.9187,'Africa/Cairo','Egyptian'],
  ['الجيزة',30.0131,31.2089,'Africa/Cairo','Egyptian'],['المنصورة',31.0409,31.3785,'Africa/Cairo','Egyptian'],
  ['طنطا',30.7865,31.0004,'Africa/Cairo','Egyptian'],['الزقازيق',30.5877,31.502,'Africa/Cairo','Egyptian'],
  ['بنها',30.4591,31.1786,'Africa/Cairo','Egyptian'],['شبين الكوم',30.5594,31.0118,'Africa/Cairo','Egyptian'],
  ['دمنهور',31.0341,30.4682,'Africa/Cairo','Egyptian'],['كفر الشيخ',31.1117,30.9388,'Africa/Cairo','Egyptian'],
  ['دمياط',31.4165,31.8133,'Africa/Cairo','Egyptian'],['بورسعيد',31.2653,32.3019,'Africa/Cairo','Egyptian'],
  ['الإسماعيلية',30.5965,32.2715,'Africa/Cairo','Egyptian'],['السويس',29.9668,32.5498,'Africa/Cairo','Egyptian'],
  ['الفيوم',29.3084,30.8428,'Africa/Cairo','Egyptian'],['بني سويف',29.0661,31.0994,'Africa/Cairo','Egyptian'],
  ['المنيا',28.1099,30.7503,'Africa/Cairo','Egyptian'],['أسيوط',27.1801,31.1837,'Africa/Cairo','Egyptian'],
  ['سوهاج',26.5591,31.6957,'Africa/Cairo','Egyptian'],['قنا',26.1551,32.716,'Africa/Cairo','Egyptian'],
  ['الأقصر',25.6872,32.6396,'Africa/Cairo','Egyptian'],['أسوان',24.0889,32.8998,'Africa/Cairo','Egyptian'],
  ['مرسى مطروح',31.3543,27.2373,'Africa/Cairo','Egyptian'],['الغردقة',27.2579,33.8116,'Africa/Cairo','Egyptian'],
  ['شرم الشيخ',27.9158,34.33,'Africa/Cairo','Egyptian'],['العريش',31.1316,33.7984,'Africa/Cairo','Egyptian'],
  ['مكة المكرمة',21.4225,39.8262,'Asia/Riyadh','UmmAlQura'],['المدينة المنورة',24.4672,39.6111,'Asia/Riyadh','UmmAlQura'],
  ['الرياض',24.7136,46.6753,'Asia/Riyadh','UmmAlQura'],['القدس',31.7767,35.2345,'Asia/Jerusalem','MuslimWorldLeague'],
  ['عمّان',31.9454,35.9284,'Asia/Amman','MuslimWorldLeague'],['دبي',25.2048,55.2708,'Asia/Dubai','Dubai'],
  ['الكويت',29.3759,47.9774,'Asia/Kuwait','Kuwait'],['الدوحة',25.2854,51.531,'Asia/Qatar','Qatar']
];
const METHODS={Egyptian:'الهيئة المصرية العامة للمساحة',UmmAlQura:'أم القرى',MuslimWorldLeague:'رابطة العالم الإسلامي',Karachi:'جامعة كراتشي',Dubai:'دبي',Kuwait:'الكويت',Qatar:'قطر',NorthAmerica:'أمريكا الشمالية'};
const PRAYERS=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
const ADHANS=[['adhan-refaat','الشيخ محمد رفعت'],['adhan-abdulbasit','الشيخ عبد الباسط'],['adhan-minshawi','الشيخ المنشاوي'],['adhan-makkah','أذان مكة'],['adhan-fajr','أذان الفجر (مالك شيبة)']];
const adhanAudio=new Audio();

const prefs=()=>Object.assign({city:0,geo:null,method:'',madhab:'shafi',hijri:0,adhan:'adhan-refaat',alerts:false,before:0},load('prayer',{}));
const setPref=o=>save('prayer',Object.assign(prefs(),o));
function place(){
  const p=prefs();
  if(p.geo)return {name:'موقعي الحالي',lat:p.geo[0],lng:p.geo[1],tz:Intl.DateTimeFormat().resolvedOptions().timeZone,method:p.method||'Egyptian'};
  const c=CITIES[p.city]||CITIES[0];
  return {name:c[0],lat:c[1],lng:c[2],tz:c[3],method:p.method||c[4]};
}
// تاريخ اليوم في توقيت المدينة المختارة
function cityDate(offset=0){
  const s=new Intl.DateTimeFormat('en-CA',{timeZone:place().tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d+offset,12);
}
function times(offset=0){
  const pl=place(),params=adhan.CalculationMethod[pl.method]();
  params.madhab=prefs().madhab==='hanafi'?adhan.Madhab.Hanafi:adhan.Madhab.Shafi;
  return new adhan.PrayerTimes(new adhan.Coordinates(pl.lat,pl.lng),cityDate(offset),params);
}
const clock=d=>new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit',timeZone:place().tz}).format(d);
function nextPrayer(){
  const now=Date.now();
  for(const off of [0,1]){
    const t=times(off);
    for(const [k,name] of PRAYERS)if(k!=='sunrise'&&t[k].getTime()>now)return {k,name,at:t[k]};
  }
}

function drawDates(){
  const d=cityDate(),h=new Date(d);h.setDate(h.getDate()+Number(prefs().hijri));
  $('#hijri').textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(h);
  $('#greg').textContent=new Intl.DateTimeFormat('ar-EG-u-ca-gregory',{day:'numeric',month:'long',year:'numeric'}).format(d)+' م';
}

function toast(msg){
  const el=$('#toast');el.querySelector('span').textContent=msg;el.hidden=false;
}
async function systemNotify(title,body){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  try{
    const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
    if(reg)await reg.showNotification(title,{body,dir:'rtl',lang:'ar',tag:'prayer'});
    else new Notification(title,{body,dir:'rtl',lang:'ar',tag:'prayer'});
  }catch(e){}
}
function playAdhan(prayer){
  stopAudio();
  const file=prayer==='fajr'?'adhan-fajr':prefs().adhan;
  adhanAudio.src=`audio/${file}.mp3`;
  adhanAudio.play().catch(()=>toast('حان وقت الصلاة (اضغط على الصفحة مرة ليعمل صوت الأذان)'));
}

function tick(){
  const n=nextPrayer(),left=Math.max(0,n.at-Date.now());
  const hh=Math.floor(left/36e5),mm=Math.floor(left/6e4)%60,ss=Math.floor(left/1e3)%60;
  const two=x=>ar(String(x).padStart(2,'0'));
  $('#next').textContent=`${n.name} ${clock(n.at)} · باقي ${two(hh)}:${two(mm)}:${two(ss)}`;
  const day=cityDate().toDateString();
  if(tick.day!==day){tick.day=day;drawDates()}
  const p=prefs();
  if(!p.alerts)return;
  const now=Date.now(),done=load('alerted',{});
  for(const [k,name] of PRAYERS){
    if(k==='sunrise')continue;
    const at=times()[k].getTime(),key=k+':'+at;
    if(now>=at&&now<at+60000&&!done[key]){
      done[key]=1;save('alerted',done);
      toast(`حان الآن وقت صلاة ${name}`);systemNotify('الأذان',`حان الآن وقت صلاة ${name} - ${place().name}`);playAdhan(k);
    }
    const pre=at-p.before*60000;
    if(p.before&&now>=pre&&now<pre+60000&&!done['pre'+key]){
      done['pre'+key]=1;save('alerted',done);
      toast(`باقي ${ar(p.before)} دقيقة على صلاة ${name}`);systemNotify('تنبيه الصلاة',`باقي ${ar(p.before)} دقيقة على صلاة ${name}`);
    }
  }
}

function prayerPage(){
  const p=prefs(),pl=place(),t=times(),n=nextPrayer();
  const opt=(list,sel)=>list.map(([v,l])=>`<option value="${v}" ${String(v)===String(sel)?'selected':''}>${l}</option>`).join('');
  view.innerHTML=`<h2>مواقيت الصلاة - ${pl.name}</h2>
  <div class="times">${PRAYERS.map(([k,name])=>`<div class="time ${k===n.k&&t[k].getTime()===n.at.getTime()?'on':''}"><b>${name}</b><span>${clock(t[k])}</span></div>`).join('')}</div>
  <div class="dk form">
   <label>المدينة <select id="city">${p.geo?'<option value="geo" selected>موقعي الحالي</option>':''}${opt(CITIES.map((c,i)=>[i,c[0]]),p.geo?'':p.city)}</select></label>
   <button class="mini" id="geo">📍 استخدم موقعي</button>
   <label>طريقة الحساب <select id="method">${opt([['','تلقائي حسب المدينة'],...Object.entries(METHODS)],p.method)}</select></label>
   <label>العصر <select id="madhab">${opt([['shafi','الجمهور'],['hanafi','الحنفي']],p.madhab)}</select></label>
   <label>تعديل التاريخ الهجري <select id="hadj">${opt([[-2,'−٢'],[-1,'−١'],[0,'بدون'],[1,'+١'],[2,'+٢']],p.hijri)}</select></label>
  </div>
  <div class="dk form">
   <label>صوت الأذان <select id="adhanSel">${opt(ADHANS.slice(0,4),p.adhan)}</select></label>
   <button class="mini" id="test">▶ تجربة</button><button class="mini" id="stopA">⏹ إيقاف</button>
   <label>تنبيه قبل الصلاة <select id="before">${opt([[0,'بدون'],[5,'٥ دقائق'],[10,'١٠ دقائق'],[15,'١٥ دقيقة']],p.before)}</select></label>
   <button class="play" id="alerts">${p.alerts?'🔔 التنبيهات مفعّلة (اضغط للإيقاف)':'🔕 تفعيل الأذان والتنبيهات'}</button>
   <p class="note" id="amsg">يعمل الأذان والتنبيه والموقع مفتوح في المتصفح. لو أغلقت الصفحة لن يصلك تنبيه.</p>
  </div>`;
  const redraw=()=>{tick.day=null;tick();prayerPage()};
  $('#city').onchange=e=>{if(e.target.value!=='geo'){setPref({city:+e.target.value,geo:null,method:''});redraw()}};
  $('#geo').onclick=()=>{
    if(!navigator.geolocation){$('#amsg').textContent='المتصفح لا يدعم تحديد الموقع';return}
    navigator.geolocation.getCurrentPosition(r=>{setPref({geo:[r.coords.latitude,r.coords.longitude]});redraw()},
      ()=>{$('#amsg').textContent='تعذّر تحديد موقعك، اختر المدينة من القائمة'});
  };
  $('#method').onchange=e=>{setPref({method:e.target.value});redraw()};
  $('#madhab').onchange=e=>{setPref({madhab:e.target.value});redraw()};
  $('#hadj').onchange=e=>{setPref({hijri:+e.target.value});redraw()};
  $('#adhanSel').onchange=e=>setPref({adhan:e.target.value});
  $('#before').onchange=e=>setPref({before:+e.target.value});
  $('#test').onclick=()=>{stopAudio();adhanAudio.src=`audio/${$('#adhanSel').value}.mp3`;adhanAudio.play()};
  $('#stopA').onclick=()=>adhanAudio.pause();
  $('#alerts').onclick=async()=>{
    const on=!prefs().alerts;setPref({alerts:on});
    if(on&&'Notification' in window&&Notification.permission==='default')await Notification.requestPermission();
    prayerPage();
    if(on&&(!('Notification' in window)||Notification.permission!=='granted'))$('#amsg').textContent='إشعارات المتصفح غير مسموحة، سيظهر التنبيه داخل الموقع مع صوت الأذان فقط';
  };
}

function initPrayer(){
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  $('#toast button').onclick=()=>{$('#toast').hidden=true;adhanAudio.pause()};
  tick();setInterval(tick,1000);
}
