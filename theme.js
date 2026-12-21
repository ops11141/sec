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
