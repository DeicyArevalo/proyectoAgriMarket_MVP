document.addEventListener('DOMContentLoaded',()=>{
  const screens=[...document.querySelectorAll('.screen')];
  const sideLinks=[...document.querySelectorAll('.side-link[data-screen]')];
  const mobileLinks=[...document.querySelectorAll('.mobile-nav button[data-screen]')];
  const targetLinks=[...document.querySelectorAll('[data-screen-target]')];
  function showScreen(id){
    const target=document.getElementById(id); if(!target)return;
    screens.forEach(screen=>screen.classList.toggle('active',screen===target));
    sideLinks.forEach(link=>link.classList.toggle('active',link.dataset.screen===id));
    mobileLinks.forEach(link=>link.classList.toggle('active',link.dataset.screen===id));
    window.scrollTo({top:0,behavior:'smooth'});
  }
  sideLinks.forEach(link=>link.addEventListener('click',()=>showScreen(link.dataset.screen)));
  mobileLinks.forEach(link=>link.addEventListener('click',()=>showScreen(link.dataset.screen)));
  targetLinks.forEach(link=>link.addEventListener('click',()=>showScreen(link.dataset.screenTarget)));
  const hash=window.location.hash.replace('#',''); if(hash&&document.getElementById(hash))showScreen(hash);
});
