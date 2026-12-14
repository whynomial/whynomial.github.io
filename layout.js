// A 36 µm square macro on a 1 nm grid. GDS and LEF share the same boundary.
window.ChipMask = (() => {
  const cell='whynomial_art', side=36000;
  function gds(pixels) {
    const bytes=[];
    const short=n=>[n>>8&255,n&255];
    const int=n=>[...short(n>>16),...short(n)];
    // GDSII uses a biased base-16 exponent and seven big-endian mantissa bytes.
    function real(x){
      let e=64;
      while(x<1/16){x*=16;e--;}
      while(x>=1){x/=16;e++;}
      const result=[e];
      for(let i=0;i<7;i++){x*=256;result.push(Math.floor(x));x-=Math.floor(x);}
      return result;
    }
    function record(kind,type=0,data=[]){
      if(data.length%2)data.push(0);
      bytes.push(...short(data.length+4),kind,type,...data);
    }
    const string=(type,s)=>record(type,6,Array.from(s,c=>c.charCodeAt(0)));
    function box(layer,datatype,x,y,size){
      record(8);record(13,2,short(layer));record(14,2,short(datatype));
      record(16,3,[x,y,x+size,y,x+size,y+size,x,y+size,x,y].flatMap(int));
      record(17);
    }
    const d=new Date();
    const time=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()].flatMap(short);
    record(0,2,short(600));record(1,2,time.concat(time));string(2,'WHYNOMIAL');
    record(3,5,real(.001).concat(real(1e-9)));
    record(5,2,time.concat(time));string(6,cell);
    box(235,4,0,0,side);
    pixels.forEach((lit,i)=>{
      if(lit)box(71,20,2300+i%16*2000,2300+(15-(i>>4))*2000,1400);
    });
    record(7);record(4);
    return new Uint8Array(bytes);
  }
  // Reserve the whole met4 area, including the gaps used by this artwork.
  function lef(){
    const um=side/1000;
    return `VERSION 5.8 ;
BUSBITCHARS "[]" ;
DIVIDERCHAR "/" ;
MACRO ${cell}
  CLASS BLOCK ;
  ORIGIN 0 0 ;
  FOREIGN ${cell} 0 0 ;
  SIZE ${um} BY ${um} ;
  OBS
    LAYER met4 ;
      RECT 0 0 ${um} ${um} ;
  END
END ${cell}
END LIBRARY
`;
  }
  return {cell,gds,lef};
})();
