'use strict';
const $=s=>document.querySelector(s);
const icons={
 ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6ZM16 5v2m0 4v2m0 4v2M6 12q4-5 8 0-4 5-8 0ZM10 11v2',
 tune:'M3 5h6m4 0h8M3 12h11m4 0h3M3 19h3m4 0h11 M9 3h4v4H9zM14 10h4v4h-4zM6 17h4v4H6z',
 p:'M6 6h12v15H6z M3 17 1 4l12-2 M21 17l2-13-5-1 M12 10l3 3.5-3 3.5-3-3.5z',
 g:'M7 4h10l5 6-10 11L2 10z M2 10h20M7 10l5-6 5 6-5 11z',
 f:'M10 2 5 5v6l5 3 5-3V5z M5 11l-4 3v5l5 3 5-3v-5 M15 11l6 3v5l-5 3-5-3 M5 5l5 3 5-3 M10 8v6',
 c:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6z M12 7v6 M12 16v.3',
 r:'M6 4h13v17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h1v14h13M3 19q0-2 3-2 M10 8h5M10 12h4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0z M15 15l6 6',
 shot:'M3 8V3h5 M16 3h5v5M21 16v5h-5M8 21H3v-5 M7 15l4-4 2 2 2-2 2 2 M16 8h.1',
 fav:'M12 2.5l3 6 6.6 1-4.8 4.7 1.1 6.6-5.9-3.1-5.9 3.1 1.1-6.6-4.8-4.7 6.6-1z',
 pin:'M14 2l8 8-3 1-5 5-1 5L3 11l5-1 5-5z M8 16l-6 6',
 compact:'M3 4h18v16H3zM14 4v16M6 12h5M9 10l2 2-2 2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6M12 7v.5',
 cross:'M5 5l14 14M5 19 19 5',tick:'M4 13l5 5L20 6',
 next:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 plus:'M12 5v14M5 12h14', reset:'M3 9a9 9 0 1 1 1 9M3 3v6h6',
 down:'M6 9l6 6 6-6',warn:'M12 3 1.8 21h20.4z M12 9v5m0 3v.2',
 sword:'M5 5l3 1 12 12-2 2L6 8z M16 19l3-3 M5 19l5-5m4-4 4-4 2-1-1 3-3 4 M5 16l3 3',
 floor:'M12 2 2 8l10 6 10-6zM2 12l10 6 10-6M2 16l10 6 10-6',
 bag:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 compare:'M2 5h8v14H2z M14 5h8v14h-8z M5 9h2M17 9h2M5 13h2M17 13h2',
 check:'M20 12a8 8 0 1 1-4-7 M8 11l4 4 9-10',
};
function I(name,size=17,fill=false){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="${icons[name]}"/></svg>`}
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function B(act,body,cls='',tip=''){return `<button data-a="${html(act)}" class="${cls}" ${tip?'title="'+html(tip)+'" aria-label="'+html(tip)+'"':''}>${body}</button>`}
const unique=a=>[...new Set(a)], byid=arr=>Object.fromEntries(arr.map(x=>[x.id,x]));
const P=byid(D.packs),G=byid(D.gifts),F=D.gifts.filter(g=>g.recipes.length), C=Object.fromEntries(D.rules.map(x=>[x.floor,x]));
const navs={p:'主题卡包',g:'饰品图鉴',f:'合成对照',c:'满制约',r:'本局记录'}, keyword=['烧伤','流血','震颤','破裂','沉沦','呼吸法','充能','斩击','突刺','打击','泛用'];
const names={1002:'黑檀 胸针包 无归者',1004:'工厂包 定制包',1007:'教典包',1016:'宅邸包 庄园包',1012:'眼镜包',1022:'四大家族',1026:'环指包',1027:'食指包',1101:'鸡包 地狱鸡包 鸡腿包 炸鸡 鸡酱 针线',1102:'海边 螃蟹包',1103:'圣诞包',1104:'剑契包 黑云包',1105:'时杀包',1106:'列车包 火车包 W列车',1107:'紫罗兰 正午包',1108:'一号线',1109:'二号线',1110:'三号线',1111:'四号线',1112:'四号线',1113:'圣诞复刻',1114:'句点包 齿轮教团',1115:'体检包 LCE',1116:'剑契复刻',1117:'清扫包 清道夫',1118:'五号线',1119:'魔法少女',1120:'时杀复刻',1121:'养成包 惜春包',1123:'列车包复刻 W列车 火车包',1124:'琥珀包',1125:'体检包复刻 LCE',1127:'清道夫复刻',1130:'惜春复刻',1501:'N社 N包',1502:'绿林包',1503:'三号线终点站',1505:'螃蟹包 海边包',1506:'狂猎包',1510:'图书馆包',1516:'断头鱼',1517:'中指大哥',1519:'雷横',1525:'六号线',1526:'六号线',1527:'六号线',1528:'二号线',3001:'隐藏鸡包 小凤',9083:'月记 月忆',9090:'血雾',9701:'鸡腿 鸡肉',9703:'鸡酱',9704:'针线 脏针线',9705:'针线 锐利针线',9423:'破眼镜',9432:'八音盒',9756:'火种'};
Object.assign(names,{9282:'黎明蜡烛 翼型蜡烛 菲辛 蜡翼',9273:'蜘蛛巢纠缠 红网 蛛巢纠缠 刃秀 送死 赤红蛛网',9214:'灼热锤',9305:'蜘蛛巢刀架'});
const special={9207:'「循环的信念与承诺」事件中，首次转动轮盘中奖后，选择「说想要轮盘」。',9256:'极限 11–15 层隐藏战 · 瓦伦希娜',9257:'极限 11–15 层隐藏战 · 里恩',9258:'极限 11–15 层隐藏战 · 马蒂亚斯',9259:'极限 11–15 层隐藏战 · 卡利斯托',9800:'特殊事件「奇妙的机器」投币有机会获得。',9241:'在「琥珀色的黄昏」的相关事件中，合计持有至少 5 件「紫罗兰的正午」与「憎恶与绝望」专属饰品并展示。',9296:'在「黎明后贯穿而来之楔」的绝望骑士事件中交出「泪锋之剑」。',9294:'在绝望骑士事件中接受加护并通过傲慢判定。',9295:'获得「空洞的自尊」后，让受诅咒的人格存活并获胜 6 次。'};
function norm(s){return String(s).normalize('NFKC').toLowerCase().replace(/穿刺/g,'突刺').replace(/\s|[·，。‐—－:：‘’!！'“”\-()【】「」\[\].·\/]/g,'')}
function index(x,words){x.key=norm([x.id,x.name,x.en||x.nameEn,x.py,names[x.id]||''].join(' '));x.text=x.key+' '+norm(words.flat(Infinity).join(' '))}
const K='mirror.manual.8.1';
let mem={fav:[],own:[],route:{},gates:{},levels:{}},saves=true;
try{const raw=JSON.parse(localStorage.getItem(K)||'null');if(raw)Object.assign(mem,raw)}catch{saves=false}
const own=id=>mem.own.includes(+id),fav=id=>mem.fav.includes(+id);
const num=n=>String(n).padStart(2,'0');
const srcs=new Map();
function src(pic){
 if(!srcs.has(pic)){
  const bytes=Uint8Array.from(atob(photos[pic]),c=>c.charCodeAt(0));
  srcs.set(pic,URL.createObjectURL(new Blob([bytes],{type:'image/webp'})));
  delete photos[pic];
 }
 return srcs.get(pic)
}
function art(x,cls='',lazy=false){return `<span class="art ${cls}"><img alt="${html(x.name)}" ${lazy?'loading="lazy"':''} src="${src(x.pic)}">${x.overlay?`<img class="overlay" alt="" src="${src(x.overlay)}">`:''}</span>`}
function family(p){return p.hidden?'隐藏':p.id<1100?'主线':p.id<1200?/号线/.test(p.name)?'轨道线':'活动':p.id<1300?'物理':p.id<1400?'罪孽':p.id<1500?'体系':'极限'}
function range(ns){if(!ns.length)return '—';const a=[[ns[0]]];for(const n of ns.slice(1)){let last=a.at(-1);if(last.at(-1)===n-1)last.push(n);else a.push([n])}return a.map(r=>r.length>1?r[0]+'–'+r.at(-1):r[0]).join('、')}
/*TICKET*/
/*LINEUP*/
for(const p of D.packs){p.floors=[...p.hard,...p.extreme];p.type=family(p)}
for(const g of D.gifts){
 setupLineup(g);
 g.from=D.packs.filter(p=>p.gifts.includes(g.id));
 g.into=F.filter(x=>x.recipes.some(r=>r.includes(g.id)));
 g.prev=D.gifts.filter(x=>x.convertsTo.includes(g.id));
 index(g,[g.styles,forTeam(g),g.affinity,g.levels,g.from.map(p=>[p.name,names[p.id]]),special[g.id],D.hints[g.id],g.recipes.flat().map(id=>G[id].name)]);
}
for(const p of D.packs){
 p.ids=unique(p.gifts.concat(p.specialChoices||[]));
 index(p,[p.type,p.type==='轨道线'?'铁路':'',p.aliases,D.tips[p.id],p.bosses,p.bossNamesEn,p.bossWaves,p.desc,p.ids.map(id=>[G[id].text,G[id].into.map(g=>g.name)])])
}
const traits={'拼点威力':/拼点威力/,'最终威力':/最终威力/,'基础威力':/基础威力/,'硬币威力':/硬币威力/,'攻击等级':/攻击等级/,'速度变化':/迅捷|束缚|速度值[+−-]/,'回复体力':/恢复[^。\n]{0,45}体力|体力[^。\n]{0,18}恢复/,'回复理智':/恢复[^。\n]{0,25}理智|理智[^。\n]{0,16}恢复/,'护盾':/护盾/,'顺位限定':/顺位人格专属/};
let choices=[];
const makeFilters=()=>({q:'',fx:'',type:'',tier:'',filter:'',fav:false,limit:false,last:false,mode:'full',sort:''});
let filters={p:makeFilters(),g:makeFilters(),f:makeFilters()},tab='p',floor=0,ruleFloor=11,selected=null,backStack=[],variants={},small=false,pinned=false,compact=false;
const web=window.chrome?.webview, media=matchMedia('(max-width: 850px)');
const current=()=>filters[tab], $scroll=$('#scroll'), $detail=$('#detail'), $dialog=$('#dialog');
const stage=(n)=>n>10?'极限':n>5?'平行叠加':'困难';
let toastId;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('up');clearTimeout(toastId);toastId=setTimeout(()=>t.classList.remove('up'),2400)}
function save(){try{localStorage.setItem(K,JSON.stringify(mem));saves=true}catch{saves=false;toast('无法保存到本机，本次记录仅在当前窗口有效')}}
function header(){
 $('#nav').innerHTML=Object.entries(navs).map(([k,v])=>B('tab:'+k,I(k,18)+v,tab===k?'active':'')).join('');
 $('#util').innerHTML=B('shot',I('shot',18)+'<span>截图找图</span>','shot','截取单张卡面或一个图标，按 Ctrl+V 查找')+
 (web?B('pin',I('pin',17,pinned)+'<span>'+(pinned?'已置顶':'置顶')+'</span>',pinned?'on':'','窗口置顶')+B('compact',I('compact',19),compact?'on':'','切换窄窗'):'')+
 skinControl()+B('help',I('info',19),'','使用说明与数据来源');
}
if(web)web.addEventListener('message',e=>{pinned=e.data.pinned;compact=e.data.compact;header()});
function menu(key,all,opts,cur=current()?.[key]||''){
 return `<label class="select"><select data-k="${key}" aria-label="${all}">${[[ '',all],...opts.map(o=>Array.isArray(o)?o:[o,o])].map(([v,t])=>`<option ${String(v)===String(cur)?'selected':''} value="${html(v)}">${html(t)}</option>`).join('')}</select>${I('down',14)}</label>`
}
function floorButtons(){
 return `<div id="floors">${B('floor:0','全部',floor===0?'on':'')}${Array.from({length:15},(_,i)=>{const n=i+1;return B('floor:'+n,n,(n>10?'red ':'')+(n===floor?'on ':'')+(mem.route[n]?'marked':''),stage(n)+' · 第 '+n+' 层'+(mem.route[n]?' · 已记 '+P[mem.route[n]].name:''))}).join('')}</div>`
}
function toolbar(){
 const q=current(), p=tab==='p';
 const hint={p:'搜索卡包、关底敌人、限定饰品或效果',g:'搜饰品、队伍、效果或组合，如「烧震」',f:'搜索成品、材料、触发条件或效果'};
 $('#toolbar').innerHTML=q?`<div class="searchline"><label class="search">${I('search',18)}<input autocomplete="off" id="search" type="search" placeholder="${hint[tab]}" value="${html(q.q)}" aria-label="搜索"><kbd>/</kbd></label>${entryButton()}
 ${tab==='f'?'':menu('fx','全部效果',Object.keys(traits))}${p?menu('type','全部主题',['主线','活动','轨道线','物理','罪孽','体系','极限','隐藏']):menu('tier','全部品级',['1','2','3','4','5','EX'].map(v=>[v,roman(v)+' 级']))}
 ${p?'':menu('filter',tab==='g'?'全部来源':'全部配方',tab==='g'?['包内限定','可强化','可观测','开局可选','合成品','合成材料','人数限制','极限隐藏战','通关入手','专属事件','已持有','往期联动']:['材料齐全','只差一件','人数限制','多种配方','人数不足'])}
 </div>${activeLine()}${p?floorButtons():''}`:'';
}
function toggle(key,label){const on=current()[key];return B('toggle:'+key,(key==='fav'?I('fav',14,on):'<i>'+(on?I('tick',11):'')+'</i>')+label,'toggle '+(on?'on':''))}
function meta(n){
 const q=current();
 $('#count').innerHTML=q?`<span class="totals"><b>${n}</b> ${tab==='p'?'个卡包':tab==='g'?'件饰品':'件成品'}</span>${tab==='p'?toggle('limit','含限定')+(floor?toggle('last','本层末次'):''):''}${toggle('fav','收藏')}<span class="spacer"></span>${tab==='p'&&choices.length?B('vs',I('compare',15)+'比选 '+choices.length,'vsButton'):''}${B('reset',I('reset',14)+'重置','subtle','清除当前筛选')}${menu('sort',tab==='p'?'楼层顺序':tab==='f'?'材料优先':'图鉴顺序',tab==='p'?['限定数优先','最晚楼层','编号顺序']:['高品级优先','低品级优先','编号顺序'])}`:'';
}
const roman=t=>['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][t]||t;
const qty=g=>g.tier==='EX'?6:+g.tier;
const tier=g=>`<span class="t t${qty(g)}">${roman(g.tier)}</span>`;
const color={'烧伤':'#f7975e','流血':'#f17b78','震颤':'#f6c365','破裂':'#7bd8ab','沉沦':'#88bfff','呼吸法':'#90dddf','充能':'#b4a0fa','泛用':'#c0c2c5'};
const tag=g=>`<span class="keyword" style="color:${color[g.keyword]||'#cdbaa9'}">${g.keyword}</span>`;
function gateKey(g){const h=D.gates[g.id];return h?[h.scope,h.tag,h.rule].join('|'):''}
function low(g){let h=D.gates[g.id],n=mem.gates[gateKey(g)];return h&&n!=null&&+n<h.min}
function need(r){return r.filter(id=>!own(id)).length}
function best(g){return g.recipes.reduce((k,a,i)=>need(a)<need(g.recipes[k])?i:k,0)}
function recipe(g){return g.recipes[variants[g.id]??best(g)]}
function queryResults(l=lineup){
 const f=current(),pack=tab==='p',{both,words}=queryParts(f.q),score=new Map();
 const active=hasLine(l)||both.length, styles=unique([...l.styles,...both]);
 const rate=g=>{
  const count=styles.filter(s=>linkedTags(g,l).includes(s)).length;
  const random=styles.some(k=>isRoll(g,k));
  const weight=l.teams.length&&highlightGifts.includes(g.id)?5:g.id===9283&&styles.includes('烧伤')?-2:0;
  return (random?-5:0)+weight+count*10+(styles.includes(g.keyword)?1:0)
 };
 const a=(pack?D.packs:tab==='f'?F:D.gifts).filter(x=>{
  if(f.fav&&!fav(x.id)||!words.every(w=>x.text.includes(w)))return false;
  if(pack){
   if(floor&&!x.floors.includes(floor)||floor&&f.last&&x.floors.at(-1)!==floor||f.type&&x.type!==f.type||f.limit&&!x.gifts.length)return false;
   if(!active&&!f.fx)return true;
   const h=packHits(x,f,l,both);
   if(active&&h.pass)score.set(x.id,h.items.length?Math.max(...h.items.map(id=>rate(G[id])))+h.hitStyles.size*2+h.items.length*.1:-1);
   return h.pass
  }
  if(!testGift(x,f,l,both)||f.tier&&String(x.tier)!==f.tier)return false;
  if(active)score.set(x.id,rate(x));
  if(!f.filter)return true;
  switch(f.filter){
   case '包内限定':return x.from.length;
   case '极限隐藏战':return [9256,9257,9258,9259].includes(x.id);
   case '通关入手':return x.from.some(p=>p.clearGifts.includes(x.id));
   case '专属事件':return x.from.some(p=>p.eventGifts.includes(x.id));
   case '可强化':return x.levels.length>1;
   case '可观测':return x.observable;
   case '开局可选':return x.start;
   case '合成品':return x.recipes.length;
   case '合成材料':return x.into.length;
   case '人数限制':return D.gates[x.id];
   case '已持有':return own(x.id);
   case '往期联动':return x.unrecordable;
   case '材料齐全':return need(x.recipes[best(x)])===0;
   case '只差一件':return need(x.recipes[best(x)])===1;
   case '多种配方':return x.recipes.length>1;
   case '人数不足':return low(x);
  }
 });
 const rank=x=>words.reduce((n,w)=>n+(norm(x.name)===w?10:x.id===9273&&w==='纠缠'||x.id===9282&&w==='蜡烛'?7:x.key.includes(w)?5:pack&&x.gifts.some(i=>G[i].key.includes(w))?3:0),0);
 const order=x=>pack?((floor?x.floors.at(-1):x.floors[0])*1e5+(x.hidden?90000:x.gifts.length?0:10000)+x.id):tab==='f'?(mem.own.length?need(x.recipes[best(x)])*1e5:0)+(x.id===9424?0:x.id):x.id;
 a.sort((x,y)=>(words.length?rank(y)-rank(x):0)||(!f.sort&&active&&(tab!=='f'||!mem.own.length)?score.get(y.id)-score.get(x.id):0)||(
 f.sort==='编号顺序'?x.id-y.id:f.sort==='限定数优先'?y.gifts.length-x.gifts.length:f.sort==='最晚楼层'?x.floors.at(-1)-y.floors.at(-1):
 f.sort==='高品级优先'?qty(y)-qty(x):f.sort==='低品级优先'?qty(x)-qty(y):0)||order(x)-order(y));
 return a;
}
function star(x){return B('fav:'+x.id,I('fav',16,fav(x.id)),'star '+(fav(x.id)?'lit':''),(fav(x.id)?'取消收藏':'收藏')+x.name)}
function tiny(id,hit=false){return `<span class="tiny ${own(id)?'owned':''} ${hit===true?'target':''}" title="${html(G[id].name)}">${art(G[id])}</span>`}
function packTile(p){
 const h=orderPack(p);
 const icons=h.ordered.slice(0,4).map(i=>tiny(i,h.match.includes(i)||h.materials.includes(i))).join('')+(p.gifts.length>4?'<em>+'+(p.gifts.length-4)+'</em>':'');
 const note=h.active&&(h.match.length||h.materials.length)?'<span class="hitLabel">'+(h.match.length?html(G[h.match[0]].name)+(h.match.length>1?' 等 '+h.match.length+' 件':''):'合成材料')+'</span>':'';
 return `<article class="pc tile" data-id="${p.id}">${B('see:p:'+p.id,
 art(p,'face',true)+`<span class="flag ${p.floors[0]>10?'danger':''}">${p.hidden?'隐藏 · ':''}${range(p.floors)} F</span>
 <span class="shade"></span><span class="pname">${html(p.name)}</span>${note}<span class="picons">${icons||'<small>无专属饰品</small>'}</span>`,'open',p.name+' · '+range(p.floors)+' 层')}${star(p)}</article>`
}
function giftTile(g){
 return `<article class="gc tile" data-id="${g.id}">${B('see:g:'+g.id,`${art(g,'gpic',true)}
 <span class="glabel"><b>${html(g.name)}</b><span>${tier(g)}${tag(g)}${effectiveTags(g)}${g.levels.length>1?'<small>强化 '+ '+'.repeat(g.levels.length-1)+'</small>':''}</span></span>
 <span class="excerpt">${html(brief(g))}</span>`,'open')}${star(g)}${B('own:'+g.id,I(own(g.id)?'tick':'plus',15),'own '+(own(g.id)?'yes':''),(own(g.id)?'取消持有':'标为持有')+g.name)}</article>`
}
function fusionTile(g){
 const r=g.recipes[best(g)],k=need(r),gate=D.gates[g.id];
 return `<article class="fc tile" data-id="${g.id}">${B('see:g:'+g.id,`<span class="fhead">${art(g,'gpic')}<span><b>${html(g.name)}</b><span>${tier(g)}${tag(g)}${effectiveTags(g)}${gate?`<small class="${low(g)?'bad':''}">${gate.tag===g.keyword?"":html(gate.tag)} ≥ ${gate.min} 人</small>`:''}</span></span></span><span class="fmat">${r.map(tiny).join('')}<em class="${k?'':'ok'}">${k?'缺 '+k+' 件':'材料齐全'}</em></span><span class="excerpt">${html(D.hints[g.id])}</span>`,'open')}${star(g)}</article>`
}
function title(name,tail=''){return `<div class="sect"><h3>${name}</h3>${tail}</div>`}
function chip(s,cls=''){return `<span class="chip ${cls}">${html(s)}</span>`}
function tip(s,type=''){return s?`<div class="tip ${type}">${I(type==='warn'?'warn':'info',16)}<div>${html(s)}</div></div>`:''}
function highlight(s){
 return html(s).replace(/(\[[^\]\n]{1,76}\]|[+\-]?\d+(?:\.\d+)?%?|拼点威力|基础威力|最终威力|硬币威力|攻击等级提升|攻击等级降低|烧伤|流血|震颤|破裂|沉沦|呼吸法|充能)/g,
 (m)=>m.startsWith('[')?'<strong>'+m+'</strong>':color[m]?'<span style="color:'+color[m]+'">'+m+'</span>':'<mark>'+m+'</mark>').replace(/\n\n+/g,'<i class="gap"></i>').replace(/\n/g,'<br>')
}
function effect(t){return '<div class="effect">'+highlight(t)+'</div>'}
function bar(label,x){
 return `<div class="bar">${backStack.length?B('back',I('back',17)+'返回','subtle'):''}<span>${label}</span><span class="spacer"></span>${x&&x.id?star(x):''}${B('close',I('cross',18),'x narrow','关闭详情')}</div>`
}
function rowGift(id,label='',desc=true){
 const g=G[id];
 return B('jump:g:'+id,`${art(g,'mini')}<span class="grow"><span class="rowtitle"><b>${html(g.levelNames[mem.levels[id]||0])}</b>${tier(g)}${tag(g)}${effectiveTags(g)}${label?chip(label,'gold'):''}${own(id)?chip('已持有','green'):''}</span>${desc?effect(g.levels[mem.levels[id]||0]):''}</span>${I('next',15)}`,'rowgift')
}
function rowPack(p,id=0){
 const how=p.eventGifts.includes(id)?'事件':p.clearGifts.includes(id)?'通关':p.hidden?'隐藏':'';
 return B('jump:p:'+p.id,`${art(p,'micro')}<b>${html(p.name)}</b>${how?chip(how):''}<span class="spacer"></span><strong>${range(p.floors)} F</strong>${I('next',15)}`,'rowpack')
}
function shelf(x){return `<div class="subrows">${x.join('')}</div>`}
function packDetail(p){
 const can=floor&&p.floors.includes(floor),used=Object.keys(mem.route).filter(i=>mem.route[i]===p.id);
 const info=[p.hard.length?'困难 '+range(p.hard)+' 层':'',p.extreme.length?'极限 '+range(p.extreme)+' 层':'',p.normal.length?'普通 '+range(p.normal)+' 层':''].filter(Boolean);
 const fids=unique(p.gifts.flatMap(id=>G[id].into.map(x=>x.id)));
 const h=orderPack(p),{match,ordered}=h;
 const bosses=p.bosses.filter(Boolean).join('、');
 const details=(p.bossWaves||[]).map((w,j)=>w.length?'<p>'+(p.bossWaves.length>1?'候选 '+(j+1)+' · ':'')+w.map(wave=>html(unique(wave).join('、'))).join(' → ')+'</p>':'').join('');
 const set=can?B('route:'+floor+':'+p.id,mem.route[floor]===p.id?I('tick')+floor+' 层已选 · 撤销':I('plus',15)+'记入第 '+floor+' 层','mainbtn'):B('choose:'+p.id,I('r',15)+'记入本局','mainbtn');
 return bar('卡包详情',p)+`
 <div class="hero ticketFace" style="--hero:url('${src(p.pic)}')">${ticketEnd()}${B('zoom:p:'+p.id,art(p),'cover','放大卡面')}
 <div class="grow"><div class="serial">PACK &nbsp; ${p.id} <span> / </span> ${p.type}</div>
 <h2>${html(p.name)}</h2><div class="en">${html(p.nameEn)}</div>
 <div class="rangeline">${info.map((s,i)=>chip(s,s.startsWith('普通')?'':s.startsWith('极限')?'red':'gold')).join('')}</div>
 </div></div>
 <div class="pad">
 <div class="controls">${set}${B('pick:'+p.id,I('compare',15)+(choices.includes(p.id)?'移出比选':'加入比选'),'plain')}${choices.length?B('vs','比选 '+choices.length+' 包',tab==='p'?'subtle narrow':'subtle'):''}${can&&floor===p.floors.at(-1)?chip('本层最后机会','red'):used.length?chip('已记 '+used.join('、')+' 层','green'):''}${can&&floor>10?B('jump:c:'+floor,I('c',15)+'制约 '+C[floor].total,'subtle'):''}</div>
 <div class="notes">${bosses?`<p><b>${I('sword',15)}关底敌人预览</b> ${html(bosses)}</p>`:''}
 <p>${html(p.desc)}</p>${p.unlock?'<p class="unlock">解锁条件　'+html(p.unlock)+'</p>':''}
 ${details&&(p.bossCount>1||p.bossWaves.some(w=>w.length>1))?'<details><summary>各波首发敌人</summary>'+details+'</details>':''}</div>
 ${D.tips[p.id]?tip(D.tips[p.id]):''}${p.roulette?'<details class="roulette"><summary>轮盘事件 · 概率与选择</summary><p>遇到「循环的信念与承诺」时，至少持有 50 经费可转。首次转动有 80% 概率成功，失败扣 50。成功后选「说想要轮盘」得饰品，或停手得 200 经费。</p>'+rowGift(9207,'',false)+'</details>':''}
 ${matNotice(h)}
 ${title('限定饰品 <em>'+p.gifts.length+'</em>',h.active&&match.length?'<em>匹配 '+match.length+' 件</em>':p.gifts.length?'<small>点击查看强化及合成</small>':'')}
 ${p.gifts.length?shelf(ordered.map(id=>rowGift(id,p.hidden?'通关备选':p.clearGifts.includes(id)?'通关':p.eventGifts.includes(id)?'事件':p.normalExcluded.includes(id)?'困难':h.materials.includes(id)&&!match.includes(id)?'合成材料':match.includes(id)?'命中':'',true))):'<p class="muted">该包没有单列专属饰品。仍可遇到通用饰品和事件。</p>'}
 ${p.hidden?title('其余通关备选')+shelf(p.specialChoices.filter(id=>!p.gifts.includes(id)).map(id=>rowGift(id,'',false))):''}
 ${fids.length?title('这些材料可参与合成')+shelf(fids.map(id=>rowGift(id,'',false))):''}
 <p class="fine">楼层表示可能出现的范围。专属池还受解锁、路线和奖励选项影响，不保证入手。</p></div>`
}
function gateHTML(g){
 const h=D.gates[g.id];if(!h)return '';
 const n=mem.gates[gateKey(g)],count=h.tiers?.filter(v=>v<=n).at(-1);
 return `<div class="gate ${low(g)?'fail':n!=null?'pass':''}"><div class="rowtitle">${I('c',16)}<b>${html(h.tag)} · ${h.scope==='field'?'参战':'编队'} ≥ ${h.min} 人</b>${menu('gate','人数自查',Array.from({length:13},(_,i)=>[i+'',i+' 人']),n??'')}</div>
 <p>${html(h.rule)}</p>${n!=null?'<b>'+(low(g)?(g.recipes.length?'人数不足，合成后无法激活':'人数不足，当前无法激活'):(count?'达到 '+count+' 人档':'人数达标')+'，仍需满足效果条件')+'</b>':''}</div>`
}
function levels(g){
 const k=mem.levels[g.id]||0;
 return `<div class="steps">${g.levels.map((t,i)=>B('lv:'+g.id+':'+i,(i?'+'.repeat(i):'原始')+(i?' · '+g.upgradeCosts[i-1]:''),i===k?'on':'',g.levelNames[i]+(i?' · 基础强化费 '+g.upgradeCosts[i-1]:''))).join('')}</div>`
}
function materialName(id){
 const g=G[id],hosts=g.from.filter(x=>!x.hidden),sources=hosts.length?hosts:g.from;
 const when=sources.length?Math.max(...sources.flatMap(p=>p.floors)):0;
 const text=sources.length?html(sources[0].name)+(sources.length>1?' 等 '+sources.length+' 包':'')+' · 最晚 '+when+' F':g.recipes.length?'可继续查看配方':'';
 return '<span class="material-name"><b>'+html(g.levelNames[mem.levels[id]||0])+'</b>'+(text?'<small>'+text+'</small>':'')+'</span>';
}
function pairing(g){
 const idx=variants[g.id]??best(g),r=recipe(g),n=need(r),variantsCount=g.recipes.length;
 return `<div class="pair">${title('合成材料',`<span class="${n?'muted':'ok'}">${n?'还缺 '+n+' 件':'材料已齐'}</span>`)}
 ${variantsCount>1?`<div class="choices">${menu('variant','自动匹配',g.recipes.map((r,i)=>[String(i),'配方 '+(i+1)+' / '+variantsCount+'　'+r.map(id=>G[id].name).join(' + ')]),variants[g.id]===undefined?'':String(idx))}</div>`:''}
 ${g.mixed?'<p class="muted">七枚罪孽残片任选两件，再加齐三件物理记忆。可切换查看 21 种组合。</p>':''}
 ${r.map(id=>`<div class="mat">${B('jump:g:'+id,art(G[id],'mini')+materialName(id)+I('next',14),'matjump')}${B('own:'+id,own(id)?I('tick',14)+'持有':I('plus',14)+'记入','hold '+(own(id)?'yes':''))}</div>`).join('')}
 ${B('compare:'+g.id,I('compare')+'对照材料与成品效果','mainbtn full')}
 ${!n&&!own(g.id)?B('make:'+g.id,I('check')+'本局记为已合成','plain full'):''}</div>`
}
function giftDetail(g){
 const k=mem.levels[g.id]||0,hint=D.hints[g.id],tr=unique(g.terms[k]||[]),has=g.recipes.length>0;
 const add=own(g.id);
 const how=[g.observable?'可观测':'',g.start?'开局可选':'',g.hardOnly?'普通获取受限':'',g.noSale?'不可出售':'',g.unrecordable?'往期联动':'',g.piece?'残影':''].filter(Boolean);
 return bar(has?'合成品详情':'饰品详情',g)+`<div class="ghero ticketFace">${ticketEnd()}${B('zoom:g:'+g.id,art(g),'gzoom','放大饰品')}<div class="grow"><div class="serial">E.G.O GIFT　${g.id}</div><h2>${html(g.levelNames[k])}</h2><div class="en">${html(g.en)}</div><div class="rangeline">${tier(g)}${tag(g)}${chip(g.affinity)}${B('own:'+g.id,I(add?'tick':'plus',14)+(add?'已持有':'记为持有'),'hold '+(add?'yes':''))}</div></div></div>
 <div class="pad">
 ${lineInfo(g)}${hint?tip(hint,'warn'):''}${gateHTML(g)}
 ${has?pairing(g):''}
 ${title(has?'合成后效果':'饰品效果',g.levels.length>1?levels(g):'<small>不可强化</small>')}
 ${effect(g.levels[k])}
 ${tr.length?'<details class="defs"><summary>术语释义 · '+html(tr.slice(0,4).join('、'))+(tr.length>4?' 等':'')+'</summary>'+tr.map(t=>'<p><b>'+html(t)+'</b>　'+html(D.terms[t])+'</p>').join('')+'</details>':''}
 ${title('获取与用途')}<div class="how">${how.map(x=>chip(x)).join('')}${chip('基础价格 '+g.price)}</div>
 ${special[g.id]?tip(special[g.id]):''}${g.unrecordable?tip('往期联动资料，当前常规路线不提供该来源。'):''}
 ${g.prev.length?'<p class="cap">由以下饰品转化</p>'+shelf(g.prev.map(x=>rowGift(x.id,'',false))):''}
 ${g.convertsTo.length?'<p class="cap">满足条件后转化为</p>'+shelf(g.convertsTo.map(id=>rowGift(id,'',false))):''}
 ${g.from.length?'<p class="cap">来源卡包 · 困难及极限层数</p>'+shelf(g.from.map(p=>rowPack(p,g.id))):''}
 ${!g.from.length&&!has&&!special[g.id]&&!g.unrecordable&&!g.prev.length?'<p class="muted">未列入主题包专属池。具体途径请以游戏内事件及奖励为准。</p>':''}
 ${P[3001].specialChoices.includes(g.id)&&g.id!==9242?'<p class="cap">隐藏包通关备选</p>'+rowPack(P[3001]):''}
 ${g.into.length?title('可作为合成材料')+shelf(g.into.map(x=>rowGift(x.id,'',false))):''}
 ${g.sameAs.length?title('同类条目')+shelf(g.sameAs.map(id=>rowGift(id,'',false))):''}
 <p class="fine">${g.levels.length>1?'强化按钮显示该阶段的基础经费，未计商店折扣及制约。':''}持有标记需手动维护。</p></div>`
}
function compare(g){
 const r=recipe(g);
 modal('合成前后对照',`<div class="compareTop">${tip(D.hints[g.id],'warn')}</div><div class="compare">
 <div><h3>合成前 · 消耗 ${r.length} 件</h3>${r.map(id=>compareItem(G[id])).join('')}</div>
 <div><h3>合成后 · ${html(g.name)}</h3>${gateHTML(g)}${compareItem(g)}</div></div>`,'wide','compare',g.id)
}
function compareItem(g){
 return `<section><div class="rowtitle">${art(g,'mini')}${tier(g)}<b>${html(g.name)}</b>${g.levels.length>1?levels(g):''}</div>${effect(g.levels[mem.levels[g.id]||0])}</section>`
}
function versus(){
 if(!choices.length){$dialog.close();return}
 const columns=choices.map(id=>{
  const p=P[id];
  return `<section><div class="rowtitle">${art(p,'micro')}<div class="grow"><h3>${html(p.name)}</h3><em>${range(p.floors)} F</em></div>${B('pick:'+id,I('cross',15),'x','移出比选')}</div>
  <p class="cap">${html(p.bosses.join('、'))}</p><p>${html(p.desc)}</p>
  ${D.tips[id]?tip(D.tips[id]):''}
  ${title('限定饰品 <em>'+p.gifts.length+'</em>')}
  ${p.gifts.length?shelf(orderPack(p).ordered.map(i=>rowGift(i,p.eventGifts.includes(i)?'事件':p.clearGifts.includes(i)?'通关':p.hidden?'备选':'',true))):'<p class="muted">无专属饰品</p>'}</section>`
 });
 modal('卡包比选 · '+choices.length+' / 3','<div class="versus" style="--n:'+columns.length+'">'+columns.join('')+'</div>'+B('vsreset','清空比选','plain full'),'wide','vs')
}
function constraintList(){
 return `<div class="guide"><div class="guideHead express ticketFace">${ticketEnd()}<div><div class="serial">EXTREME　/　11 – 15 F</div><h2>满制约路线</h2></div><div class="score">60 <small>点</small></div></div>
 <p>前 5 层全选困难，不使用租借人格。通过第 5、10 层后继续深入。第 11 层起，每层选择全部 6 项制约。</p>
 ${D.rules.map(c=>`<article class="tile rt" data-id="${c.floor}">${B('see:c:'+c.floor,`<span class="rtNum">${c.floor}<small> F</small></span><span class="grow"><b>累计 ${c.total} 点</b>　<em>本层 +${c.score}</em><p>${html(c.tip)}</p></span>${I('next',16)}`,'open')}</article>`).join('')}
 ${tip('第 11 层起无法观测主题卡包。极限隐藏战另行触发，隐藏战饰品不属于特定主题包。')}
 ${title('隐藏战奖励')}${shelf([9257,9259,9256,9258].map(id=>rowGift(id,special[id].split(' · ')[1],false)))}</div>`
}
function ruleDetail(c){
 return bar('满制约 · 本层新增')+`<div class="pad"><div class="guideHead"><h2>第 ${c.floor} 层</h2>${chip('累计 '+c.total+' / 60','red')}</div>${tip(c.tip,'warn')}${B('tofloor:'+c.floor,I('p')+'查这一层的卡包','mainbtn full')}
 ${title('本层 6 项制约','<em>+'+c.score+' 点</em>')}${shelf(c.items.map(it=>`<div class="rule"><b>${html(it.name)}</b><em>+${it.score}</em>${effect(it.desc)}</div>`))}
 <p class="fine">此处逐层列出新增项。高阶制约的覆盖规则见对应说明。</p></div>`
}
function runList(){
 const numDone=Object.keys(mem.route).length;
 return `<div class="guide run">${ticketRun()}<div class="guideHead"><div><div class="serial classicOnly">RUN LOG　/　${numDone} OF 15</div><h2>本局记录</h2></div>${B('new',I('reset',14)+'新一局','plain')}</div>
 <p>点击空位查该层的卡包，在详情里记入路线。持有标记用于核对合成材料，记录会保存在本机。</p>
 <div class="route">${Array.from({length:15},(_,i)=>{const n=i+1,p=P[mem.route[n]];return `<div class="slot ${p?'taken':''}">${B(p?'see:p:'+p.id:'tofloor:'+n,'<em>'+num(n)+' F</em>'+(p?html(p.name):I('plus',14)), 'slotBtn')}${p?B('remove:'+n,I('cross',13),'del','删除第 '+n+' 层记录'):''}</div>`}).join('')}</div>
 ${title('本局持有 <em>'+mem.own.length+'</em>',B('ready',I('f',15)+'看能合什么','subtle'))}
 ${mem.own.length?shelf(mem.own.slice().reverse().map(id=>rowGift(id,'',false))):tip('在饰品图鉴点右下角的 ＋ 记录已获得的材料。')}
 ${title('我的收藏 <em>'+mem.fav.length+'</em>')}
 ${mem.fav.length?shelf(mem.fav.map(id=>P[id]?rowPack(P[id]):rowGift(id,'',false))):tip('点卡面或饰品旁的星标收藏。新一局会保留收藏。')}</div>`
}
function details(reset=true){
 const [kind,id]=selected||[],x=kind==='p'?P[id]:kind==='g'?G[id]:C[id];
 const pos=reset?0:$detail.scrollTop;
 $detail.innerHTML=!x?'<div class="blank">'+I('p',42)+'<h3>选择条目查看详情</h3></div>':kind==='p'?packDetail(x):kind==='c'?ruleDetail(x):giftDetail(x);
 $detail.scrollTop=pos;
 document.querySelectorAll('.tile.active').forEach(el=>el.classList.remove('active'));
 document.querySelector('.tile[data-id="'+id+'"]')?.classList.add('active');
 document.body.classList.toggle('showDetail',!!(small&&x))
}
function draw(fresh=false){
 const oldTop=$scroll.scrollTop;let markup,def;
 if(filters[tab]){
  const arr=queryResults();meta(arr.length);
  const type=tab==='p'?'p':'g';
  if(arr.length)def=[type,arr[0].id];
  markup=arr.map(tab==='p'?packTile:tab==='g'?giftTile:fusionTile).join('')||`<div class="blank">${I('search',34)}<h3>没有符合条件的条目</h3><p>试试减少筛选条件，或改用关键词。</p>${tab!=='g'&&current().q?B('findgift','在全部饰品中搜索','mainbtn'):''}${B('reset','清空筛选','plain')}</div>`
 }else{
  $('#count').innerHTML='';
  markup=tab==='c'?constraintList():runList();
  def=tab==='c'?['c',ruleFloor]:mem.own.length?['g',mem.own.at(-1)]:mem.fav.length?[P[mem.fav.at(-1)]?'p':'g',mem.fav.at(-1)]:['c',11];
 }
 $('#list').className='list-'+tab;$('#list').innerHTML=markup;
 if(fresh){backStack=[];selected=def;small=false}
 $scroll.scrollTop=fresh?0:oldTop;
 details(fresh)
}
function start(t=tab){tab=t;header();toolbar();draw(true)}
function see(kind,id,jump=false){
 if(jump&&selected&&selected[1]!==id){backStack.push([selected,$detail.scrollTop]);if(backStack.length>30)backStack.shift()}
 if(!jump)backStack=[];
 selected=[kind,+id];if(kind==='c')ruleFloor=+id;small=true;details()
}
function back(){
 if(backStack.length){let [prev,pos]=backStack.pop();selected=prev;details();$detail.scrollTop=pos}
 else{small=false;document.body.classList.remove('showDetail')}
}
function modal(title,text,cls='',mode='',id=''){
 const pos=$dialog.open?$dialog.scrollTop:0;
 $dialog.className=cls;$dialog.dataset.mode=mode;$dialog.dataset.id=id;
 $dialog.innerHTML='<div class="dialogHead"><h3>'+html(title)+'</h3>'+B('dismiss',I('cross',19),'x','关闭')+'</div><div class="dialogBody">'+text+'</div>';
 if(!$dialog.open)$dialog.showModal();
 $dialog.scrollTop=pos;
}
function help(){
 const credit=D.translation;
 modal('镜牢手册 · 西西弗之镜',`<div class="help"><b>本版仅适用于「西西弗之镜」赛季（MD8）。</b><p>换季后卡包楼层、饰品效果、合成条件和制约规则可能变化。手册不会自动更新。</p>
 <b>找卡包与查效果</b><p>默认走 15 层困难路线，包括平行叠加和极限。普通难度的层数单列在卡包详情。126 张常规卡包、1 张隐藏包、486 件饰品。未纳入已结束的「善意的巡礼」卡包，饰品图鉴保留其 9 件往期藏品。</p>
 <p>按 / 或 Ctrl+F 搜索，支持拼音、简称和空格分词。点击楼层后「本层末次」只显示最后可选层在此的包。不同包可能共享专属池。卡包页按流派和效果筛的是同一件限定饰品。可将最多三包加入比选，在顶部点「比选」看关底与收益。按 Esc 返回。</p>
 <b>流派与队伍</b><p>可多选流派、阵营、人格和机制，在卡包、饰品、合成页共用。任一流派取并集，同件兼顾只看同时关联所选流派的单件饰品，卡包页还可按同包覆盖，允许不同饰品分别满足。勾选「含合成材料」后会追溯合成品的直接材料。勾选「排除随机联动」会忽略由随机结果带来的额外流派。「仅游戏主分类」只看原分类。仍要核对人数、人格和触发条件。搜索「烧震」或「烧伤+震颤」直查同件兼顾。</p>
 <b>外观</b><p>点击右上角的车票图标，可在「西西弗之镜 · 特别车票」和「经典黑金」间切换。偏好保存在本机。「本局记录」里的票面按已记的楼层点亮。</p>
 <b>截图找图</b><p>按 Win+Shift+S 框选单个图标或完整卡面，回到手册按 Ctrl+V。只在本地计算近似候选，结果请看图核对。截图不保存。</p>
 <b>合成与本局记录</b><p>合成对照收录 68 条固定配方和 1 组混合配方。手动填写符合要求的人数，只核对人数门槛。顺位、速度、技能、队伍与敌方状态仍要逐条看。提示是依据文本整理的建议。材料对照可切换强化等级。</p>
 <p>在详情中记入本层，或用 ＋ 记录持有。新一局重置持有、人数、强化与路线，保留星标。桌面版和浏览器版分别保存在本机。${saves?'':'当前环境不支持保存。'}</p>
 <b>数据与版本</b><p>离线快照 2026-12-14　·　Steam Build 27283367<br>卡面、饰品图标与数值来自游戏客户端及 MD8 静态表，原作权利归 Project Moon。楼层与 LimbusCompany.tools、Eldritch Tools 交叉核对。手册不连接游戏，不读取存档。活动、随机奖励和触发效果以游戏为准。</p>
 <section style="overflow-wrap:anywhere;user-select:text">
 <b>制作与致谢</b><p>手册的程序代码由 AI（OpenAI Codex）编写。堂吉诃德应用图标为 AI 生成的同人插画。</p>
 <p>卡包、饰品、效果与术语的中文译文采用${html(credit.credit)}的零协会汉化 ${html(D.version)} 版。感谢零协会全体译者、校对和维护者长期为中文玩家提供汉化！</p>
 <p>手册${html(credit.changes)}队伍标签、合成建议和路线提示由手册另行整理。本手册由玩家独立制作，免费提供，不代表零协会或 Project Moon 的认可。资料按原样提供，不提供担保。</p>
 <b>汉化来源与许可</b><p>${html(credit.copyright)}<br>${html(credit.source)}</p>
 <p>以下内容采用 ${html(credit.license)} 许可。<br>${html(credit.scope)}<br>分享译文或改编时请保留署名、来源、许可和修改说明，注明新改动，限非商业使用，改编后按相同许可共享。<br>${html(credit.url)}</p>
 <details><summary>程序代码 · MIT 许可全文</summary><p style="white-space:pre-wrap">${html(/*MIT*/)}</p></details>
 </section></div>`)
}
function goFloor(n){floor=+n;filters.p=makeFilters();start('p')}
function assign(n,id){
 if(mem.route[n]===id)delete mem.route[n];else mem.route[n]=id;
 save();$dialog.close();toolbar();draw();toast(mem.route[n]?'第 '+n+' 层 · '+P[id].name:'已移除第 '+n+' 层记录')
}
function flip(key,id){mem[key]=mem[key].includes(id)?mem[key].filter(i=>i!==id):[...mem[key],id];save();draw()}
function refreshView(){
 const isCompare=$dialog.open&&$dialog.dataset.mode==='compare';
 if(tab==='f')draw();else details(false);
 if(isCompare)compare(G[$dialog.dataset.id])
}
function useSelect(e){
 let k=e.target.dataset.k;if(!k)return;
 const v=e.target.value;
 if(k==='lineMode'){if(v)lineup.mode=v;start();return}
 if(k==='gate'){
  const key=gateKey(G[selected[1]]);
  if(v==='')delete mem.gates[key];else mem.gates[key]=+v;
  save();refreshView()
 }else if(k==='variant'){
  if(!v)delete variants[selected[1]];else variants[selected[1]]=+v;
  details(false)
 }else{current()[k]=v;draw(true)}
}
function shot(){
 modal('截图找图',`<div id="drop">${I('shot',44)}<h3>粘贴或拖入一张截图</h3><p>用 Win + Shift + S 框选完整卡面或单个饰品图标<br>回到这里按 Ctrl + V</p>${B('file','选择本地图片','mainbtn')}<p class="fine">仅在本机比较相似度，不保存或上传截图。</p></div>`,'','shot')
}
let req=0,bank;
async function photoBank(){
 return Promise.all([...D.packs,...D.gifts].map(async x=>{
  let url=src(x.pic);
  if(x.overlay){
   const [base,front]=await Promise.all([url,src(x.overlay)].map(async u=>{let im=new Image();im.src=u;await im.decode();return im}));
   let canvas=document.createElement('canvas');canvas.width=190;canvas.height=345;let ctx=canvas.getContext('2d');ctx.drawImage(base,0,0,190,345);ctx.drawImage(front,0,42,190,210);
   url=URL.createObjectURL(await new Promise(r=>canvas.toBlob(r)))
  }
  return {kind:P[x.id]?'p':'g',id:x.id,src:url}
 }))
}
async function match(file){
 if(!file)return;
 const t=++req;
 if(!/^image\/(png|jpe?g|webp|bmp)$/i.test(file.type)||file.size>16*1024*1024){toast('请选择 16 MB 以内的 PNG、JPG、BMP 或 WebP 图片');return}
 modal('截图找图','<div class="blank">正在比对本地图鉴…</div>','','shot');
 try{
  const results=await window.matchCrop(file,await(bank??=photoBank()));
  if(req!==t||!$dialog.open||$dialog.dataset.mode!=='shot')return;
  const thumb=URL.createObjectURL(file);
  modal('按图片相似度排列',`<div class="queryPic"><img id="thumb" src="${thumb}" alt="查询截图"><div><p>点选最相似的卡包或饰品。相似度仅供参考。</p>${B('file','换一张图','plain')}</div></div>
  ${shelf(results.map(({kind,id,score})=>{let x=(kind==='p'?P:G)[id];return B('result:'+kind+':'+id,art(x,kind==='p'?'micro':'mini')+'<b>'+html(x.name)+'</b><span class="spacer"></span><em>'+score+'%</em>'+I('next',15),'rowpack')}))}`,'','shot');
  const thumbImg=$('#thumb');thumbImg.onload=thumbImg.onerror=()=>URL.revokeObjectURL(thumb)
 }catch{if(req===t&&$dialog.open&&$dialog.dataset.mode==='shot'){shot();toast('图片无法匹配，请重新截取单个图标或卡面')}}
}
document.addEventListener('change',e=>{if(e.target.id==='file'){match(e.target.files[0]);e.target.value=''}else useSelect(e)});
document.addEventListener('paste',e=>{const f=Array.from(e.clipboardData.files).find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();match(f)}});
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{e.preventDefault();match(e.dataTransfer.files[0])});
document.addEventListener('input',e=>{if(e.target.id==='findTeam'){showTeams();$('#teamList').scrollTop=0;return}if(e.target.id==='search'&&!e.isComposing){current().q=e.target.value;draw(true)}});
document.addEventListener('compositionend',e=>{if(e.target.id==='search'){current().q=e.target.value;draw(true)}});
document.addEventListener('keydown',e=>{
 if($dialog.open)return;
 if(e.key==='Escape'){
  if(document.activeElement.id==='search'&&current().q){current().q='';$('#search').value='';draw(true);e.preventDefault()}
  else back()
 }
 if((e.key==='/'&&!['INPUT','SELECT'].includes(e.target.tagName))||(e.key.toLowerCase()==='f'&&e.ctrlKey)){
  e.preventDefault();if(!current())start('p');small=false;document.body.classList.remove('showDetail');$('#search').select()
 }
});
$dialog.addEventListener('click',e=>{if(e.target===$dialog){const r=$dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$dialog.close()}});
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-a]');if(!btn)return;
 const [act,k,m]=btn.dataset.a.split(':'),id=+k;
 if(act.startsWith('line')||['unline','unstyle','unteam'].includes(act)){lineAction(act,k);return}
 switch(act){
  case 'tab':start(k);break;
  case 'shot':shot();break;
  case 'file':$('#file').click();break;
  case 'result':$dialog.close();lineup=lineupDefaults();filters[k]=makeFilters();filters[k].q=String(m);if(k==='p')floor=0;start(k);see(k,+m);break;
  case 'pin':case 'compact':web?.postMessage(act);break;
  case 'help':help();break;
  case 'skin':switchSkin();break;
  case 'close':small=false;document.body.classList.remove('showDetail');break;
  case 'dismiss':$dialog.close();break;
  case 'back':back();break;
  case 'floor':floor=floor===id?0:id;if(!floor)current().last=false;start();break;
  case 'tofloor':goFloor(id);break;
  case 'toggle':current()[k]=!current()[k];draw(true);break;
  case 'reset':lineup=lineupDefaults();filters[tab]=makeFilters();if(tab==='p')floor=0;start();break;
  case 'see':case 'jump':if($dialog.open)$dialog.close();see(k,+m,act==='jump');break;
  case 'findgift':filters.g={...makeFilters(),q:current().q};start('g');break;
  case 'pick':{
   if(choices.includes(id))choices=choices.filter(i=>i!==id);
   else if(choices.length<3){choices.push(id);toast(choices.length===1?'已加入，继续选择其他卡包':'已加入 '+choices.length+' 个卡包，点击「比选」查看')}
   else{versus();break}
   draw();if($dialog.open)versus();break
  }
  case 'vs':versus();break;
  case 'vsreset':choices=[];$dialog.close();draw();break;
  case 'fav':case 'own':flip(act,id);break;
  case 'lv':mem.levels[id]=+m;save();refreshView();break;
  case 'choose':modal('记入本局 · '+P[id].name,'<div class="pad">'+P[id].floors.map(n=>B('route:'+n+':'+id,n+' 层　'+(mem.route[n]===id?'撤销':mem.route[n]?'替换「'+html(P[mem.route[n]].name)+'」':'记入'),'plain full')).join('')+'</div>');break;
  case 'route':if(mem.route[id]&&mem.route[id]!==+m&&!$dialog.open)modal('替换第 '+id+' 层记录',B('route:'+id+':'+m,'将「'+html(P[mem.route[id]].name)+'」替换为「'+html(P[m].name)+'」','mainbtn full'));else assign(id,+m);break;
  case 'remove':assign(id,mem.route[id]);break;
  case 'zoom':{const x=k==='p'?P[m]:G[m];modal(x.name,art(x,'zoomed'),'zoomDialog');break}
  case 'compare':compare(G[id]);break;
  case 'ready':filters.f=makeFilters();filters.f.filter='材料齐全';start('f');break;
  case 'make':modal('记录合成结果','<p>从本局持有中移除 '+recipe(G[id]).map(i=>html(G[i].name)).join('、')+'，加入「'+html(G[id].name)+'」。仅修改本地记录。</p>'+B('made:'+id,'确认记录','mainbtn full'));break;
  case 'made':{
   const r=recipe(G[id]);if(need(r))break;
   mem.own=unique([...mem.own.filter(i=>!r.includes(i)),id]);save();$dialog.close();draw();toast('本局持有已更新');break
  }
  case 'new':modal('开始新一局','<p>清空路线、持有饰品、强化选择和人数记录，保留所有收藏。</p>'+B('clear','确认开始','mainbtn full'));break;
  case 'clear':lineup=lineupDefaults();choices=[];mem={fav:mem.fav,own:[],route:{},gates:{},levels:{}};variants={};save();$dialog.close();filters={p:makeFilters(),g:makeFilters(),f:makeFilters()};floor=1;start('p');break;
 }
});
start();
