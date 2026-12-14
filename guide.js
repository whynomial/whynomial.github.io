(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const visited=new Set(), inputs=[0,0];
  try{
    const saved=JSON.parse(localStorage.getItem('whynomial.first-silicon.v1')||'{}');
    const a=saved?.['0-0']?.answer;
    if(Array.isArray(a)&&a.length===2&&a[0]==='XOR'&&a[1]==='AND'){
      $('progress').textContent='✓ You solved Pip. Open My saved chips to download your Verilog again.';
      $('build').textContent='Revisit Pip →';
    }
  }catch{/* The board works without storage. */}
  const cases=Array.from({length:4},(_,i)=>{
    const row=document.querySelector('.logbook tbody').insertRow();
    [i>>1,i&1,'–','–','–'].forEach(v=>row.insertCell().textContent=v);
    return row;
  });
  function run(){
    const [a,b]=inputs, sum=a^b,carry=a&b;
    const index=a*2+b;
    visited.add(index);
    ['a','b'].forEach((id,i)=>{
      $(id).setAttribute('aria-pressed',!!inputs[i]);
      $(id).querySelector('b').textContent=inputs[i];
      $('route-'+id).setAttribute('aria-pressed',!!inputs[i]);
      $('route-'+id).textContent=id.toUpperCase()+' · '+inputs[i];
    });
    const signals={a,b,sum,carry};
    for(const id of ['sum','carry']){
      $(id).textContent=signals[id];$(id).classList.toggle('on',!!signals[id]);
    }
    document.querySelectorAll('[data-signal]').forEach(el=>el.classList.toggle('high',!!signals[el.dataset.signal]));
    $('display').textContent=a+' + '+b+' = '+(carry*2+sum);
    $('route-result').textContent='Twos · '+carry+'   Ones · '+sum;
    cases.forEach((r,i)=>r.classList.toggle('current',i===index));
    [carry,sum,a+b].forEach((v,i)=>cases[index].cells[i+2].textContent=v);
    $('visited').textContent=visited.size===4?'✓ All four cases tried. What does 10 mean in binary?':visited.size+' of 4 cases tried. Flip a switch to explore.';
  }
  ['a','b'].forEach((id,i)=>$(id).onclick=$('route-'+id).onclick=()=>{inputs[i]^=1;run();});
  run();
})();
