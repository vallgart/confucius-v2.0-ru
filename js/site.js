(function(){
  var head=document.querySelector('.head');
  addEventListener('scroll',function(){head.classList.toggle('is-stuck',scrollY>8)},{passive:true});

  // Большое меню: открывается наведением мыши и нажатием
  var drops=[].slice.call(document.querySelectorAll('button.drop__b')),shade=document.getElementById('shade'),nav=document.querySelector('.nav'),timer,byHover=null;
  function pane(b){return document.getElementById(b.getAttribute('aria-controls'))}
  function openDrop(b){
    drops.forEach(function(x){var on=x===b;x.setAttribute('aria-expanded',on);pane(x).hidden=!on});
    shade.hidden=!b;
    if(b){lang(false);var m=pane(b),r=b.getBoundingClientRect();m.style.setProperty('--x',r.left+r.width/2-m.getBoundingClientRect().left+'px');shade.style.top=head.getBoundingClientRect().bottom+'px'}
  }
  function closeAll(){clearTimeout(timer);byHover=null;openDrop(null)}
  function opened(){return drops.filter(function(b){return b.getAttribute('aria-expanded')==='true'})[0]}
  drops.forEach(function(b){
    b.addEventListener('click',function(){
      clearTimeout(timer);
      if(opened()===b&&byHover!==b)closeAll();else{byHover=null;openDrop(b)}
    });
  });
  nav.addEventListener('pointerover',function(e){
    if(e.pointerType!=='mouse')return;
    var i=e.target.closest('.nav > *');if(!i)return;clearTimeout(timer);
    var b=i.querySelector&&i.querySelector('button.drop__b');
    if(b&&opened()===b)return;
    timer=setTimeout(function(){if(b){byHover=b;openDrop(b)}else closeAll()},opened()?90:140);
  });
  nav.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;clearTimeout(timer);if(byHover)timer=setTimeout(closeAll,260)});
  document.addEventListener('click',function(e){if(!e.target.closest('.drop')||e.target.closest('.mega a'))closeAll()});
  nav.addEventListener('focusout',function(e){if(e.relatedTarget&&!e.relatedTarget.closest('.drop'))closeAll()});

  // Переключатель языка
  var lb=document.getElementById('lng'),ll=document.getElementById('lngl');
  function lang(v){lb.setAttribute('aria-expanded',v);ll.hidden=!v}
  lb.addEventListener('click',function(){var v=ll.hidden;closeAll();lang(v)});
  document.addEventListener('click',function(e){if(!e.target.closest('.lng'))lang(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ll.hidden){lang(false);lb.focus()}});
  lb.parentNode.addEventListener('focusout',function(e){if(e.relatedTarget&&!lb.parentNode.contains(e.relatedTarget))lang(false)});

  // Меню телефона
  var burger=document.querySelector('.burger'),menu=document.getElementById('menu'),rest=[document.querySelector('main'),document.querySelector('.foot')];
  function toggle(open){
    burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Закрыть меню':'Меню');
    burger.querySelector('path').setAttribute('d',open?'M6 6l12 12M18 6L6 18':'M4 7h16M4 12h16M4 17h16');
    menu.hidden=!open;document.documentElement.style.overflow=open?'hidden':'';
    menu.style.top=head.getBoundingClientRect().bottom+'px';
    rest.forEach(function(x){x.inert=open});
  }
  burger.addEventListener('click',function(){toggle(menu.hidden)});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(!menu.hidden){toggle(false);burger.focus()}
    var o=opened();closeAll();if(o)o.focus();
  });
  matchMedia('(min-width:1000px)').addEventListener('change',function(m){if(m.matches&&!menu.hidden)toggle(false)});

  // Ленты фотографий
  document.querySelectorAll('.gal').forEach(function(g){
    var s=g.querySelector('.gal__s'),n=s.children.length,b=g.querySelectorAll('.ctrl button'),c=g.querySelector('.ctrl span');
    function step(){return s.children[1].offsetLeft-s.children[0].offsetLeft}
    function upd(){var i=Math.round(s.scrollLeft/step());c.textContent=(i+1)+' из '+n;b[0].disabled=i===0;b[1].disabled=i===n-1}
    function go(d){s.scrollBy({left:d*step(),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
    b[0].onclick=function(){go(-1)};b[1].onclick=function(){go(1)};
    s.addEventListener('scroll',upd,{passive:true});
    s.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}if(e.key==='ArrowRight'){e.preventDefault();go(1)}});
    upd();
  });

  menu.addEventListener('click',function(e){if(e.target.closest('a'))toggle(false)});

  // Запись в три шага: курс -> группа -> данные. Выбор запоминается в браузере
  var $=function(i){return document.getElementById(i)},all=function(q){return [].slice.call(document.querySelectorAll(q))};
  var KEY='ci-choice',rows=all('.gr'),chips=all('#chs button'),days=all('#seg button');
  var S={l:'',d:'',p:'',g:'',id:''},showKind=function(){};
  try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');Object.keys(S).forEach(function(k){if(typeof o[k]==='string')S[k]=o[k]})}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  function word(n,a,b,c){var d=n%10,h=n%100;return d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c}
  function name(l){return l.replace(/(\D+)(\d)/,function(_,a,b){return a.toUpperCase()+' '+b})}
  function val(r){return r.querySelector('button').value}
  function group(){var r=S.id&&rows.filter(function(x){return val(x)===S.id})[0];if(!r)return null;
    return {t:S.id.split('|')[2],d:r.dataset.d==='mwf'?'Пн, Ср, Пт':'Вт, Чт, Сб'}}
  // Проверяем сохраненное: расписание могло измениться
  if(S.l&&!document.querySelector('.lv [data-l="'+S.l.replace(/\W/g,'')+'"]'))S.l='';
  if(S.id&&(!group()||S.id.split('|')[0]!==S.l))S.id='';

  function draw(){
    var mine=rows.filter(function(c){return c.dataset.l===S.l}),has=function(k,v){return mine.some(function(c){return c.dataset[k]===v})};
    if(mine.length&&!has('d',S.d))S.d=has('d','mwf')?'mwf':'tts';
    var day=mine.filter(function(c){return c.dataset.d===S.d}),few=mine.length<7;
    if(few)S.p=S.g='';
    days.forEach(function(b){b.hidden=!has('d',b.dataset.v);b.setAttribute('aria-pressed',b.dataset.v===S.d)});
    // Фильтры нужны только длинному списку; язык показываем, если есть выбор
    $('chs').hidden=few;var two=has('g','ru')&&has('g','uz');if(!two)S.g='';
    $('chs').querySelector('s').hidden=!two;
    chips.forEach(function(b){var k=b.dataset.k;b.hidden=k==='g'&&!two;b.setAttribute('aria-pressed',S[k]===b.dataset.v)});
    var hit=day.filter(function(c){return(!S.p||c.dataset.p===S.p)&&(!S.g||c.dataset.g===S.g)});
    rows.forEach(function(c){c.hidden=hit.indexOf(c)<0;var on=val(c)===S.id;c.classList.toggle('is-on',on);if(on)c.firstChild.setAttribute('aria-current','true');else c.firstChild.removeAttribute('aria-current')});
    $('none').hidden=!!hit.length;
    if(cur===2)$('ds').textContent=hit.length+' '+word(hit.length,'группа','группы','групп');
    var g=group(),known=S.l&&S.l!=='x';
    all('.kc [data-level]').forEach(function(b){var on=S.l===b.dataset.level;b.closest('.kc').classList.toggle('is-on',on);b.textContent=on?'Выбрано':'Выбрать'});
    all('.lv [data-l]').forEach(function(b){b.classList.toggle('is-on',b.dataset.l===S.l)});
    // Выбор виден под карточками и в нижней панели телефона
    var a=known?'Курс '+name(S.l):'';
    $('mine').hidden=!known;$('mine').querySelector('b').textContent=a+',';$('mine').querySelector('span').textContent=g?g.d+', '+g.t:'группа не выбрана';
    var b1=document.querySelector('.bar__1');b1.hidden=!known;document.querySelector('.bar__0').hidden=!!known;
    b1.querySelector('b').textContent=a;b1.querySelector('span').textContent=g?g.d+', '+g.t.split('–')[0]:'Группа не выбрана';
    all('[data-next]').forEach(function(x){x.textContent=g?'Записаться':'Выбрать группу'});
  }
  function setLevel(l){if(S.l!==l){S.l=l;S.id=S.d=S.p=S.g=''}save();if(l!=='x')showKind(l);draw()}
  days.forEach(function(b){b.onclick=function(){S.d=b.dataset.v;save();draw();$('db').scrollTop=0}});
  chips.forEach(function(b){b.onclick=function(){var k=b.dataset.k;S[k]=S[k]===b.dataset.v?'':b.dataset.v;save();draw();$('db').scrollTop=0}});
  $('list').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.id=b.value;save();draw();step(3)});

  // Окно
  var dlg=$('dlg'),mode='',course='',cur=0;
  function step(n){
    var text=mode==='text',flow=!text&&!course,ex=/^Экзамен/.test(course),g=!course&&group(),known=S.l&&S.l!=='x';
    if(n===2&&!known)n=1;cur=n;
    [1,2,3,4].forEach(function(i){$('p'+i).hidden=i!==n});
    $('pr').hidden=!flow||n===4;$('pr').setAttribute('aria-label','Шаг '+n+' из 3');
    [].forEach.call($('pr').children,function(x,i){x.className=i<n?'on':''});
    $('bk').hidden=!flow||n===1||n===4;$('df').hidden=n!==2;
    $('dh').textContent=n===4?'Заявка принята':n===1?'Выберите курс':n===2?name(S.l):text?'Напишите нам':ex?course:'Запись на курс';
    $('ds').textContent=n!==3||text?'':ex?'Дату уточнит администратор':course?course:known?name(S.l)+' · '+(g?g.d+', '+g.t:'группу подберем'):'Уровень и группу подберем';
    if(n===3){
      var kid=!text&&/YCT/.test(course||(S.l?name(S.l):''));
      $('ms').hidden=!text;$('tw').hidden=text||ex;$('er').hidden=true;
      $('nml').textContent=kid?'Имя родителя':'Ваше имя';$('go').textContent=text?'Отправить':'Записаться';
    }
    if(n===4)$('okt').textContent='Администратор свяжется с вами по номеру '+$('ph').value.trim()+'.';
    draw();
    if(!dlg.open){dlg.showModal();document.documentElement.style.overflow='hidden'}
    $('db').scrollTop=0;$('dh').focus({preventScroll:true});
    var on=n===2&&$('list').querySelector('.is-on:not([hidden])');if(on)on.scrollIntoView({block:'center'});
  }
  function start(m,c,t,n){mode=m;course=c||'';$('txt').value=t||'';step(n)}
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-level],[data-pick],[data-next],[data-enrol],[data-course],[data-text]');if(!a||!dlg.showModal)return;e.preventDefault();
    var d=a.dataset;
    if('level' in d){setLevel(d.level);start('course','','',2)}
    else if('pick' in d)start('course','','',2);
    else if('next' in d)start('course','','',group()?3:2);
    else if('enrol' in d)start('course','','',3);
    else if(d.course)start('course',d.course,'',3);
    else start('text','',d.text,3);
  });
  all('.lv [data-l]').forEach(function(b){b.onclick=function(){setLevel(b.dataset.l);step(b.dataset.l==='x'?3:2)}});
  $('nx').onclick=function(){S.id='';save();step(3)};
  $('bk').onclick=function(){step(cur===3&&S.l&&S.l!=='x'?2:1)};
  $('ph').addEventListener('focus',function(){if(!this.value)this.value='+998 '});
  function phone(){var x=$('ph'),d=x.value.replace(/\D/g,'').replace(/^(998)+(?=998)/,'');if(d.length===9)d='998'+d;
    x.value=d==='998'?'':/^998\d{9}$/.test(d)?d.replace(/(\d{3})(\d\d)(\d{3})(\d\d)(\d\d)/,'+$1 $2 $3 $4 $5'):x.value}
  $('ph').addEventListener('blur',phone);
  $('p3').addEventListener('submit',function(e){
    e.preventDefault();
    phone();var n=$('nm').value.trim(),p=$('ph').value.replace(/\D/g,''),bad=!n?'nm':(p.slice(0,3)==='998'?p.length===12:p.length>=11)?'':'ph';
    ['nm','ph'].forEach(function(i){$(i).setAttribute('aria-invalid',i===bad)});
    $('er').hidden=!bad;$('er').textContent=bad==='nm'?'Укажите имя':'Укажите номер телефона полностью';
    if(bad)$(bad).focus();else step(4);
  });
  dlg.querySelector('.dlg__x').onclick=$('okb').onclick=function(){dlg.close()};
  dlg.addEventListener('close',function(){document.documentElement.style.overflow=''});
  dlg.addEventListener('click',function(e){if(e.target===dlg){var r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dlg.close()}});

  // Справка свернута на телефоне и раскрыта на широком экране
  var wide=matchMedia('(min-width:700px)');
  function folds(){all('.fold').forEach(function(x){x.open=wide.matches;x.firstElementChild.tabIndex=wide.matches?-1:0})}
  wide.addEventListener('change',folds);folds();

  // Нижняя панель на телефоне появляется после первого экрана
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){$('bar').hidden=e[0].isIntersecting}).observe(document.querySelector('.slider'));
  draw();

  // Слайдер первого экрана: 7 секунд на слайд, пауза при наведении и фокусе
  (function(){
    var box=document.querySelector('.slider'),s=box.querySelector('.slides'),n=s.children.length,b=box.querySelectorAll('.sbar button'),a=box.querySelectorAll('.sarr button');
    var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stop=calm,hover=false,foc=false,touch=false,T=7000,t=0,last=0,cur=0;
    function mark(){b.forEach(function(x,i){x.querySelector('i').style.setProperty('--p',i<cur?1:i>cur?0:stop?1:t/T);if(i===cur)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
      [].forEach.call(s.children,function(x,i){x.inert=i!==cur})}
    function go(i){i=(i+n)%n;s.scrollTo({left:i*s.clientWidth,behavior:calm?'auto':'smooth'});t=0}
    s.addEventListener('scroll',function(){var i=Math.round(s.scrollLeft/s.clientWidth);if(i!==cur){cur=i;t=0;mark()}},{passive:true});
    b.forEach(function(x,i){x.onclick=function(){go(i)}});
    a[0].onclick=function(){go(cur-1)};a[1].onclick=function(){go(cur+1)};
    s.addEventListener('touchstart',function(){touch=true},{passive:true});
    ['touchend','touchcancel'].forEach(function(n){s.addEventListener(n,function(){touch=false;t=0},{passive:true})});
    s.addEventListener('keydown',function(e){if(e.target!==s)return;if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}});
    // Стоим, пока курсор, палец или фокус клавиатуры на баннере; ушли - листаем дальше
    box.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true});box.addEventListener('pointerleave',function(){hover=false});
    box.addEventListener('focusin',function(e){foc=e.target.matches(':focus-visible')});box.addEventListener('focusout',function(){foc=false});
    addEventListener('resize',function(){s.scrollTo({left:cur*s.clientWidth})});
    mark();
    requestAnimationFrame(function f(now){var d=Math.min(now-last,100);last=now;
      if(!stop&&!hover&&!foc&&!touch&&!document.hidden&&!document.querySelector('dialog[open]')&&scrollY<box.offsetHeight){t+=d;if(t>=T)go(cur+1);b[cur].querySelector('i').style.setProperty('--p',t/T)}
      requestAnimationFrame(f)});
  })();

  // Лента курсов: вкладки и стрелки
  (function(){
    var s=document.getElementById('kcs'),c=[].slice.call(s.children),tabs=[].slice.call(document.querySelectorAll('.tabs button')),b=document.querySelectorAll('.kcf button'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function upd(){b[0].disabled=s.scrollLeft<4;b[1].disabled=s.scrollLeft+s.clientWidth>s.scrollWidth-4;b[0].parentNode.hidden=b[0].disabled&&b[1].disabled}
    function go(d){var v=c.filter(function(x){return !x.hidden}),w=v[0].offsetWidth+(parseFloat(getComputedStyle(s).columnGap)||0);s.scrollBy({left:d*w*Math.max(1,Math.floor((s.clientWidth+20)/w)),behavior:calm?'auto':'smooth'})}
    b[0].onclick=function(){go(-1)};b[1].onclick=function(){go(1)};
    s.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
    s.addEventListener('keydown',function(e){if(e.target!==s)return;if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}if(e.key==='ArrowRight'){e.preventDefault();go(1)}});
    // Переключатель «Взрослым / Школьникам»: касание, свайп по нему или выбор курса в другом месте
    function show(k){tabs.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f===k)});c.forEach(function(x){x.hidden=x.dataset.k!==k});
      [].forEach.call(document.querySelectorAll('[data-h]'),function(x){x.hidden=x.dataset.h!==k});s.scrollTo({left:0,behavior:'auto'});upd()}
    var sw=document.querySelector('.tabs'),x0=null;
    tabs.forEach(function(t){t.onclick=function(){show(t.dataset.f)}});
    sw.addEventListener('pointerdown',function(e){x0=e.clientX});
    addEventListener('pointerup',function(e){if(x0===null)return;var d=e.clientX-x0;x0=null;if(Math.abs(d)>24)setTimeout(function(){show(d>0?'kid':'ad')})});
    addEventListener('pointercancel',function(){x0=null});
    showKind=function(l){show(/^yct/.test(l)?'kid':'ad')};
    if(S.l&&S.l!=='x')showKind(S.l);
    upd();
  })();

  // Прототип: у остальных страниц показываем всплывающее оповещение
  (function(){
    var t=document.getElementById('toast'),timer;
    document.addEventListener('click',function(e){
      var a=e.target.closest('[data-soon]');if(!a)return;e.preventDefault();
      var lang=a.closest('.lng__l');if(lang)document.getElementById('lng').click();
      t.querySelector('b').textContent=lang?'Языковая версия в разработке':'Страница в разработке';
      t.hidden=true;void t.offsetWidth;t.hidden=false;clearTimeout(timer);timer=setTimeout(function(){t.hidden=true},3500);
    });
    t.addEventListener('click',function(){t.hidden=true});
  })();
})();
