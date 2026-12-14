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
  const designs=[
    ['Butterfly',example],
    ['Microchip',pattern((x,y)=>{
      const a=Math.abs(x-7.5),b=Math.abs(y-7.5);
      if(a<=4.5&&b<=4.5)return Math.max(a,b)===4.5?1:x===5&&y===5?3:a<2&&b<2?2:0;
      return a<7&&b<7&&(a>4.5?b<4&&y%2:b>4.5&&a<4&&x%2)?2:0;
    })],
    ['Heart',pattern((x,y)=>{
      const w=[0,0,3,5,6,6,6,6,5,4,3,2,1,0,0,0][y];
      const a=Math.abs(x-7.5);
      if(y===2)return a>1&&a<5?1:0;
      if(y===3)return a>1&&a<6?1:0;
      if(a>=w)return 0;
      return x===4&&y<=6?3:(a>w-1||y===4)?1:2;
    })],
    ['Orbit',pattern((x,y)=>{
      const a=x-7.5,b=y-7.5;
      const ring=Math.abs(Math.hypot((a-b)/10,(a+b)/4.4)-1)<.17;
      return (ring?1:0)|(Math.hypot(a,b)<3.7||(x===3&&y===2)||(x===12&&y===13)?2:0);
    })]
  ];
  function pattern(pixel){return Array.from({length:256},(_,i)=>pixel(i%16,i>>4));}
  function miniature(values,metal=false){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','-1 -1 18 18');svg.setAttribute('aria-hidden','true');
    values.forEach((n,i)=>{
      if(!n)return;
      const node=document.createElementNS(svg.namespaceURI,'rect');
      const inset=metal?.15:.02;
      node.setAttribute('x',i%16+inset);node.setAttribute('y',(i>>4)+inset);
      node.setAttribute('width',1-2*inset);node.setAttribute('height',1-2*inset);
      node.setAttribute('fill',metal?'#ffcf81':colors[n]);svg.append(node);
    });
    return svg;
  }
  designs.forEach(([name,data])=>{
    const b=document.createElement('button');
    b.append(miniature(data),name);
    b.onclick=()=>{
      remember();bits=data.slice();layers(3);draw();
      moveFocus(0);grid.scrollIntoView({block:'center'});
      $('.status').textContent=name+' loaded. Choose Undo to restore your previous design.';
    };
    $('#examples').append(b);
  });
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
    $('#gds').disabled=$('#lef').disabled=$('#save').disabled;
    const pixels=bits.map(n=>n&visible);
    const count=pixels.filter(Boolean).length;
    $('#count').textContent=count===0?'Show or draw a pixel first.':count+(count===1?' metal square':' metal squares');
    $('#outline').replaceChildren(miniature(pixels,true));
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
    save('whynomial-chip-art.svg',art,'image/svg+xml');
  };
  function save(name,data,type){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type}));
    a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  }
  $('#gds').onclick=()=>save(ChipMask.cell+'.gds',ChipMask.gds(bits.map(n=>n&mask())),'application/octet-stream');
  $('#lef').onclick=()=>save(ChipMask.cell+'.lef',ChipMask.lef(),'text/plain');
  draw();
})();
