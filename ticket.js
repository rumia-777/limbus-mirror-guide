// The presentation preference is independent of the user's running log.
const skinKey='mirror.manual.skin',shell=document.documentElement;
function setSkin(value){
 shell.dataset.skin=value;
 $('meta[name=theme-color]').content=value==='ticket'?'#0a1530':'#111318';
}
let preferred='ticket';
try{if(localStorage.getItem(skinKey)==='classic')preferred='classic'}catch{}
setSkin(preferred);
function switchSkin(){
 const next=shell.dataset.skin==='ticket'?'classic':'ticket';
 setSkin(next);header();
 const name=next==='ticket'?'西西弗之镜 · 特别车票':'经典黑金';
 try{localStorage.setItem(skinKey,next);toast('主题已切换为「'+name+'」')}
 catch{toast('主题已切换，本次更改仅在此窗口生效')}
}
function skinControl(){
 const ticket=shell.dataset.skin==='ticket';
 return B('skin',I('ticket',20),'skinControl',ticket?'切换主题 · 经典黑金':'切换主题 · 西西弗之镜特别车票');
}
function ticketEnd(){
 return '<span class="engraving ticketOnly" aria-hidden="true"></span><span class="stub ticketOnly" aria-hidden="true"><i></i><b>SISYPHE</b><s></s></span>'
}
function ticketRun(){
 const done=Object.keys(mem.route).length;
 return '<div class="trip ticketOnly" aria-label="西西弗之镜路线票"><div class="tripBody"><div class="tripSeries">MIRROR OF SISYPHE</div><div class="tripName">西西弗之镜</div><div class="tripMarks">'+Array.from({length:15},(_,i)=>'<i class="'+(mem.route[i+1]?'stamped':'')+'" title="第 '+(i+1)+' 层'+(mem.route[i+1]?'已记录':'未记录')+'"></i>').join('')+'</div></div><div class="tripCount"><small>已记录楼层</small><strong>'+num(done)+'<span> / 15</span></strong></div>'+ticketEnd()+'</div>'
}
// Draw a custom perspective city as one reusable, offline vector background.
function inkGraphic(name,w,h,markup){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+markup+'</svg>';
 shell.style.setProperty('--'+name,'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
}
function skyline(){
 const defs='<defs><linearGradient id="day" x2="0%" y2="100%"><stop stop-color="#d2e7ff"/><stop offset=".37" stop-color="#719ffe"/><stop offset="1" stop-color="#295fae" stop-opacity="0"/></linearGradient></defs>';
 let shapes='';
 function block(x,y,a,b,rise,alpha=1,dy=8){
  shapes+='<g opacity="'+alpha+'" transform="translate('+x+' '+y+')">';
  for(const sign of [-1,1]){
   const w=sign<0?a:b,dh=+((w*rise).toFixed(2));
   const edge=w*sign;
   shapes+='<path fill="'+(sign<0?'#092867':'#081947')+'" d="M0 0l'+edge+' '+dh+'v260H0Z"/>';
   let path='';
   for(let j=0;j<w;j+=6){
    const ww=Math.min(4.7,w-j);
    for(let i=1;i<239-y;i+=dy){
     if(i>dy*4&&(i*13+j*7+x+Math.floor(i*j/17))%37<8)continue;
     path+='M'+sign*j+' '+(i+j*rise).toFixed(1)+'l'+sign*ww+' '+(ww*rise).toFixed(1)+'v'+(dy*.66).toFixed(1)+'l'+(-sign*ww)+' '+(-ww*rise).toFixed(1)+'Z'
    }
   }
   shapes+='<path d="'+path+'" fill="url(#day)" opacity="'+(sign<0 ? .97 : .62)+'"/>';
  }
  shapes+='</g>'
 }
 block(22,143,29,36,.4,.5);block(121,112,41,35,.35,.58);
 block(209,86,39,40,.42,.5);block(307,116,29,31,.46,.55);block(420,89,34,47,.46,.5);block(512,95,52,44,.46,.7);
 block(72,135,32,42,.38,.8,7);block(145,143,42,43,.35,.85,7);block(243,47,57,69,.46,.95,7);
 block(338,82,48,46,.51,.94);block(438,26,61,61,.45,1,7);block(508,125,52,55,.45,.9);block(389,130,45,50,.46,.85,7);
 block(294,161,56,45,.35,.8,7);block(188,161,40,41,.43,1);
 inkGraphic('skyline',544,244,defs+shapes);
}
skyline();
inkGraphic('iris',52,38,'<g stroke="#e1f4ff" fill="none" stroke-width="2.3"><path d="M2 19Q26 -7 50 19Q26 45 2 19ZM5 7L11 13M26 1V6M47 7L41 13M6 30L11 25M26 37V32M46 30L41 25"/><circle cx="26" cy="19" r="8.5"/></g>');
