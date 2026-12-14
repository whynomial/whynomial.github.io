(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const grid=$('#pixels'),example=Array.from(grid.dataset.example,Number);
  const pens=[...document.querySelectorAll('[data-pen]')];
  const views=[...document.querySelectorAll('.views input')];
  const colors=['#142b3c','#ffb657','#6be2d3','#ff7c96'];
  const names=['empty','copper','teal','both layers'];
  let bits=location.hash==='#blank'?Array(256).fill(0):example.slice();
  let active=1, drag=null,focus=0;
  const history=[];
  const cells=bits.map((_,i)=>{
    const el=document.createElement('button');
    el.tabIndex=i===focus?0:-1;
    el.dataset.cell=i;
    grid.append(el);
    return el;
  });
  const mask=()=>views.reduce((v,box)=>v|(box.checked?Number(box.value):0),0);
  function draw(){
    const visible=mask();
    cells.forEach((cell,i)=>{
      const n=bits[i]&visible;
      cell.style.backgroundColor=colors[n];
      cell.setAttribute('aria-label','Row '+(1+(i>>4))+' column '+(i%16+1)+', '+names[n]);
    });
    pens.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pen===active));
    $('#undo').disabled=!history.length;
    $('#clear').disabled=!bits.some(Boolean);
    $('#save').disabled=!bits.some(n=>n&visible);
    $('.status').textContent=visible===0?'Show a layer to draw or save.':!bits.some(n=>n&visible)?'The visible grid is blank.':'';
  }
  function remember(){
    history.push({bits:bits.slice(),visible:mask(),active});
    if(history.length>100)history.shift();
  }
  function layers(v){views.forEach(b=>b.checked=!!(+b.value&v));}
  function choose(n){active=n;layers(mask()|n);draw();}
  pens.forEach(b=>b.onclick=()=>choose(+b.dataset.pen));
  views.forEach(b=>b.onchange=()=>{
    if(mask()&&!(mask()&active))active=mask();
    draw();
  });
  function moveFocus(i){
    cells[focus].tabIndex=-1;
    focus=i;cells[i].tabIndex=0;cells[i].focus({preventScroll:true});
  }
  const cellAt=e=>{
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');
    return el&&grid.contains(el)?+el.dataset.cell:-1;
  };
  function begin(i){
    if(i<0||!mask())return false;
    moveFocus(i);
    remember();
    drag={from:i,erase:!!(bits[i]&active)};
    paint(i);
    return true;
  }
  function paint(i){
    if(i<0||!drag)return;
    const x=drag.from%16,y=drag.from>>4;
    const dx=i%16-x,dy=(i>>4)-y;
    const steps=Math.max(1,Math.abs(dx),Math.abs(dy));
    for(let j=0;j<=steps;j++){
      const k=Math.round(y+dy*j/steps)*16+Math.round(x+dx*j/steps);
      if(drag.erase)bits[k]&=~active;
      else bits[k]|=active;
    }
    drag.from=i;draw();
  }
  grid.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0&&begin(cellAt(e))){
      grid.setPointerCapture(e.pointerId);e.preventDefault();
    }
  };
  grid.onpointermove=e=>{if(drag&&e.isPrimary)paint(cellAt(e));};
  grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=e=>{if(e.isPrimary)drag=null;};
  grid.onclick=e=>{if(e.detail===0&&e.target.hasAttribute('data-cell')){begin(+e.target.dataset.cell);drag=null;}};
  grid.onkeydown=e=>{
    const next=focus+({ArrowDown:16,ArrowUp:-16,ArrowRight:1,ArrowLeft:-1}[e.key]);
    if(!Number.isInteger(next))return;
    e.preventDefault();
    if(cells[next]&&Math.abs(next%16-focus%16)<=1)moveFocus(next);
  };
  $('#clear').onclick=()=>{remember();bits.fill(0);layers(3);draw();};
  $('#sample').onclick=()=>{remember();bits=example.slice();layers(3);draw();};
  $('#undo').onclick=()=>{
    const old=history.pop();if(!old)return;
    bits=old.bits;active=old.active;layers(old.visible);draw();
  };
  $('#save').onclick=()=>{
    const visible=mask();
    const rects=bits.map((b,i)=>b&visible?'<rect x="'+(i%16)+'" y="'+(i>>4)+'" width="1" height="1" fill="'+colors[b&visible]+'"/>':'').join('');
    const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="800" height="800" shape-rendering="crispEdges"><title>Whynomial · Chip Art Studio</title><rect width="16" height="16" fill="'+colors[0]+'"/>'+rects+'</svg>';
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([art],{type:'image/svg+xml'}));
    a.download='whynomial-chip-art.svg';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  };
  draw();
})();
