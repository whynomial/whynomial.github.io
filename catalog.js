(() => {
  const bar=document.querySelector('.filterbar');
  const buttons=[...bar.querySelectorAll('button')];
  const games=[...document.querySelectorAll('.game')];
  function show(){
    const key=location.hash.slice(1);
    const active=buttons.find(b=>b.dataset.set===key)||buttons[0];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
    games.forEach(card=>{card.hidden=active!==buttons[0] && (key==='cleverchips' ? card.dataset.group==='first-silicon' : card.dataset.group!==key);});
    document.querySelector('#result').textContent=games.filter(g=>!g.hidden).length+' games';
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.set;}));
  window.addEventListener('hashchange',show);
  show();
  bar.hidden=false;
})();
