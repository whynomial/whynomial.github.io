(() => {
  const $=s=>document.querySelector(s);
  const stations=[...document.querySelectorAll('.station')];
  const totals=()=>{
    const count=(key,value)=>stations.filter(s=>s.querySelector(key).value===value).length;
    $('#totals').textContent=count('.finish','Alone')+' of 5 activities completed independently. '+count('.explain','Explained')+' of 5 follow-up questions explained independently.';
  };
  document.querySelectorAll('.station select').forEach(el=>el.onchange=totals);
  totals();
  $('#results').onclick=()=>{
    const text=stations.map(s=>[
      s.querySelector('h2').textContent,
      'Completion · '+s.querySelector('.finish').value,
      'Follow-up · '+s.querySelector('.explain').value,
      'Observation · '+(s.querySelector('textarea').value.trim()||'No note')
    ].join('\n')).join('\n\n');
    const url=URL.createObjectURL(new Blob(['Whynomial · First play\n\n'+text+'\n\n'+$('#totals').textContent],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.download='whynomial-playtest.txt';a.href=url;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);
  };
  $('#print').onclick=()=>window.print();
  window.addEventListener('beforeprint',()=>{
    stations.forEach(s=>s.querySelector('.paper').textContent=s.querySelector('textarea').value);
  });
})();
