/* دارك تلقائي: يتبع جهاز المستخدم، وزر تبديل يدوي يحفظ الاختيار */
(function(){
  var KEY='sec-theme';
  var mq=window.matchMedia('(prefers-color-scheme: dark)');
  function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function apply(mode){
    document.documentElement.setAttribute('data-theme',mode);
    var b=document.getElementById('themeToggle');
    if(b){b.textContent=mode==='dark'?'☀️':'🌙';b.title=mode==='dark'?'الوضع الفاتح':'الوضع الداكن';b.setAttribute('aria-label',b.title);}
  }
  var q=new URLSearchParams(location.search).get('theme');
  apply(q==='dark'||q==='light'?q:(saved()||(mq.matches?'dark':'light')));
  mq.addEventListener&&mq.addEventListener('change',function(e){if(!saved())apply(e.matches?'dark':'light')});
  function addBtn(){
    if(document.getElementById('themeToggle'))return;
    var b=document.createElement('button');
    b.id='themeToggle';b.type='button';
    b.onclick=function(){
      var next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
      try{localStorage.setItem(KEY,next)}catch(e){}
      apply(next);
    };
    document.body.appendChild(b);
    apply(document.documentElement.getAttribute('data-theme')||'light');
  }
  function markCurrent(){
    var here=location.pathname.split('/').pop()||'index.html';
    document.querySelectorAll('.portal-nav a,.nav a').forEach(function(a){
      var target=(a.getAttribute('href')||'').split('?')[0].split('/').pop();
      if(target===here){a.classList.add('current');a.setAttribute('aria-current','page');}
    });
  }
  if(document.body){addBtn();markCurrent();}else document.addEventListener('DOMContentLoaded',function(){addBtn();markCurrent();});
})();

/* عداد زوار موحد لكل الصفحات: يزيد مرة واحدة لكل جلسة متصفح، بلا تتبع أو بيانات شخصية */
(function(){
  var API='https://sec-visitor-counter.ops11141.workers.dev/count';
  var KEY='sec-visitor-counted-session';
  function addCounter(){
    if(window.self!==window.top)return; /* لا عداد داخل إطار مضمّن كقارئ DWG */
    if(document.getElementById('visitorCounter'))return;
    var style=document.createElement('style');
    style.textContent='#visitorCounter{position:relative;z-index:60;margin:28px auto 34px;width:fit-content;max-width:calc(100% - 32px);display:flex;align-items:center;gap:10px;padding:12px 22px;border-radius:999px;font-family:inherit;font-weight:800;font-size:16px;color:#eaf5ef;background:linear-gradient(160deg,rgba(6,61,45,.96),rgba(4,43,32,.96));border:1px solid rgba(240,212,138,.65);box-shadow:0 14px 34px rgba(3,40,28,.35),inset 0 1px 0 rgba(255,255,255,.2)}#visitorCounter .vc-num{color:#f0d48a;font-size:20px;font-variant-numeric:tabular-nums}#visitorCounter.vc-fixed{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap}html[data-theme="light"] #visitorCounter{color:#fff}@media(max-width:650px){#visitorCounter{font-size:14px;padding:10px 17px}#visitorCounter.vc-fixed{bottom:14px}}';
    document.head.appendChild(style);
    var el=document.createElement('div');
    el.id='visitorCounter'; el.setAttribute('role','status');
    el.innerHTML='<span aria-hidden="true">👥</span><span>عدد الزوار</span><span class="vc-num">…</span>';
    if(/comprehensive-dashboard|equipment-map-real|cad-viewer/.test(location.pathname))el.classList.add('vc-fixed');
    document.body.appendChild(el);
    var counted=false;
    try{counted=sessionStorage.getItem(KEY)==='1'}catch(e){}
    fetch(API+'?hit='+(counted?'0':'1'),{cache:'no-store'})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(d){
        if(!counted){try{sessionStorage.setItem(KEY,'1')}catch(e){}}
        el.querySelector('.vc-num').textContent=Number(d.count).toLocaleString('ar-SA');
      })
      .catch(function(){el.querySelector('.vc-num').textContent='—';});
  }
  if(document.body)addCounter();else document.addEventListener('DOMContentLoaded',addCounter);
})();

/* تسجيل Service Worker لتطبيق آيفون PWA: بلا تخزين بيانات، والتحديثات فورية */
(function(){
  if(!('serviceWorker' in navigator))return;
  if(window.self!==window.top)return;
  if(location.protocol!=='https:'&&location.hostname!=='localhost')return;
  var inCad=/\/cad-viewer\//.test(location.pathname);
  var swUrl=(inCad?'../':'')+'sw.js?v=20261222-inner-35';
  window.addEventListener('load',function(){
    navigator.serviceWorker.register(swUrl,{scope:inCad?'../':'./'}).catch(function(){});
  });
})();
