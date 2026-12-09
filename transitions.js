/* Page-to-page transition (teal curtain with logo). Load in <head>. */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var KEY='ps_tr',doc=document.documentElement;
  var st=document.createElement('style');
  st.textContent='#ps-curtain{position:fixed;left:0;right:0;top:0;bottom:0;z-index:99999;pointer-events:none;display:grid;place-items:center;background:linear-gradient(160deg,#0e9c8c,#087a6e);transform:translateY(101%);border-radius:50% 50% 0 0/12% 12% 0 0;will-change:transform}'
   +'#ps-curtain img{width:104px;height:104px;border-radius:50%;opacity:0;transform:scale(.55);box-shadow:0 14px 0 rgba(11,59,56,.3)}'
   +'#ps-curtain.cover{pointer-events:all;animation:psIn .5s cubic-bezier(.7,0,.2,1) forwards}'
   +'#ps-curtain.cover img,#ps-curtain.hold img{opacity:1;transform:scale(1);transition:opacity .3s .12s,transform .5s .12s cubic-bezier(.2,1.5,.4,1)}'
   +'#ps-curtain.hold{transform:translateY(0);border-radius:0}'
   +'#ps-curtain.reveal{animation:psOut .65s cubic-bezier(.7,0,.2,1) forwards}'
   +'@keyframes psIn{from{transform:translateY(101%)}to{transform:translateY(0);border-radius:0}}'
   +'@keyframes psOut{from{transform:translateY(0);border-radius:0}to{transform:translateY(-101%);border-radius:0 0 50% 50%/0 0 12% 12%}}'
   +'@keyframes psFade{from{opacity:0}}html.ps-fade body{animation:psFade .5s ease both}';
  (document.head||doc).appendChild(st);
  var c=document.createElement('div');c.id='ps-curtain';c.innerHTML='<img src="logo.png" alt="">';
  var arrived=false;try{arrived=sessionStorage.getItem(KEY)==='1'}catch(e){}
  if(reduce){return}
  if(arrived){c.className='hold';doc.appendChild(c)}else{doc.classList.add('ps-fade')}
  function reveal(){
    if(!arrived)return;arrived=false;try{sessionStorage.removeItem(KEY)}catch(e){}
    requestAnimationFrame(function(){requestAnimationFrame(function(){c.className='reveal';
      setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c)},800)})})
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reveal);else reveal();
  window.addEventListener('pageshow',function(e){if(e.persisted){try{sessionStorage.removeItem(KEY)}catch(x){}if(c.parentNode)c.parentNode.removeChild(c);c.className=''}});
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    if(a.target&&a.target!=='_self')return;if(a.hasAttribute('download'))return;
    var u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin!==location.origin&&location.protocol!=='file:')return;
    if(location.protocol==='file:'&&u.protocol!=='file:')return;
    if(u.pathname===location.pathname&&u.search===location.search)return;   // same page / #anchor
    e.preventDefault();
    try{sessionStorage.setItem(KEY,'1')}catch(x){}
    c.className='cover';document.documentElement.appendChild(c);
    var go=false,f=function(){if(go)return;go=true;location.href=u.href};
    c.addEventListener('animationend',f,{once:true});setTimeout(f,650);
  });
})();
