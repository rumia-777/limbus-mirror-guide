'use strict';
const assert = require('node:assert/strict');
const { run, save } = require('./helpers.cjs');

run(async ({ p, click, shot, ev, sz, badURLs }) => {
 const eq=assert.deepEqual,results=()=>ev(()=>queryResults().map(x=>x.id)),seteq=(a,b)=>eq(a.slice().sort((a,b)=>a-b),b.slice().sort((a,b)=>a-b)),expected=async ids=>{seteq(await results(),ids);eq(await p.locator('#list .tile').count(),ids.length)};
 const team=async n=>{const i=await p.evaluate(n=>D.teams.findIndex(t=>t.name===n),n);assert(i>=0,n);await p.locator('#teamList [data-a="lineTeam:'+i+'"]').click()};
 const find=s=>p.locator('#search').fill(s), findTeam=s=>p.locator('#findTeam').fill(s), choose=(k,v)=>p.locator('#catalog select[data-k='+k+']').selectOption(v);
 const ok={},dual=[9214,9256,9282,9283,9828,9255,9762,9764,9825],direct=[1025,1402,1302,1519,1516,1113],both=[...direct,1124,1130,1121],spider=[9273,9305,9226,9283];
 await click('line');await click('lineQuick:烧震');await click('lineMatch:all');await shot('line-modal');
 await team('黎明事务所');await shot('line-dawn');assert.match(await p.locator('#lineApply').innerText(),/2 个卡包/);
 await click('lineApply');await expected([1302,1402]);await click('floor:4');await expected([1402]);await click('floor:5');await expected([1402,1302]);await click('floor:15');await expected([]);await click('floor:0');
 await click('line');await click('lineReset');await p.keyboard.press('Escape');await expected([1302,1402]);
 await click('tab:g');await expected([9282]);await shot('line-candle');assert.match(await p.locator('#detail').innerText(),/待命/);
 await click('unstyle:烧伤');await expected([9282]);await click('line');await click('linePrimary');await click('lineApply');await expected([]);
 await click('line');await click('lineReset');await findTeam('lmsws');await team('黎明事务所');await click('lineApply');await expected([9282,9293]);
 await click('line');await findTeam('纠缠');await team('蜘蛛巢');await click('lineApply');await expected([...spider,9282,9293]);
 await click('unteam:0');await expected(spider);await click('see:g:9273');await shot('line-spider');assert.match(await p.locator('#detail').innerText(),/不复活/);
 await click('tab:p');await expected([1024,1025,1026,1027,1527]);await click('floor:15');await expected([1527]);await click('floor:0');
 await choose('fx','护盾');await expected([1026]);await click('reset');
 ok.dawn=true;ok.spiders=true;
 await click('line');await click('lineQuick:烧震');await click('lineApply');ok.packsAny=(await results()).length;assert(ok.packsAny>both.length);
 await choose('lineMode','pack');await expected(both);await choose('lineMode','all');await expected(direct);await shot('line-packs');await choose('lineMode','pack');
 await click('tab:g');await expected(dual);eq(await p.locator('[data-k=lineMode]').inputValue(),'all');await shot('line-result');
 eq(await p.locator('#list .caution').filter({hasText:'随机联动'}).count(),4);
 await click('line');await click('lineSteady');await click('lineApply');await expected(dual.slice(0,5));
 await click('line');await click('lineStyle:震颤');await click('lineStyle:烧伤');await click('lineStyle:斩击');await click('lineApply');assert((await results()).includes(9825));assert(!(await results()).includes(9262));
 await click('reset');
 for(let q of ['烧震','震烧队','烧伤+震颤','烧伤 震颤','烧伤＋震颤']){await find(q);await expected(dual)}
 await click('line');await click('lineSteady');await click('lineApply');await expected(dual.slice(0,5));await click('unline');
 for(let [q,ids] of [['黎明 蜡烛',[9282]],['黎明 烧震',[9282]],['烧伤 + 震颤 黎明事务所',[9282]],['黎明事务所',[9282,9293]],['蜘蛛巢 纠缠',[9273]],['蜘蛛巢',spider]]){await find(q);await expected(ids)}
 await click('reset');await click('tab:p');await click('reset');await click('line');await team('S公司');await click('lineApply');const old=await results();
 await click('line');await click('lineMaterial');await click('lineApply');await expected([...old,1104,1116,1128]);
 await click('see:p:1104');await shot('line-material');assert.match(await p.locator('.pathNotice').innerText(),/成品需要集齐/);await p.locator('.pathNotice button').first().click();assert.match(await p.locator('#detail').innerText(),/合成品详情/);
 await click('tab:f');const material=await results();assert(material.length);eq(await ev(()=>queryResults().every(g=>g.recipes.length&&g.squads.includes(lineup.teams[0]))),true);await click('reset');
 await click('line');await click('lineGroup:人格');eq(await p.locator('#teamList button').count(),24);await click('lineGroup:机制');eq(await p.locator('#teamList button').count(),19);await team('友方阵亡');await click('lineApply');await click('tab:g');assert((await results()).includes(9273));await click('reset');
 ok.packsAll=direct;ok.packsCovered=both;ok.dual=dual;ok.afterRandomFilter=dual.slice(0,5);ok.material=material;

 const stats=await ev(()=>{
  const same=(a,b,label)=>{if(a.slice().sort().join(',')!==b.slice().sort().join(','))throw Error(label)};
  let cases=0;
  const compare=(page,filter,want)=>{
   tab=page;
   same(queryResults(filter).map(x=>x.id),want.map(x=>x.id),page+' '+JSON.stringify(filter));
   cases++;
  };
  for(let i=0;i<teams.length;i++){
   const t=teams[i],q={...lineupDefaults(),teams:[i]},matches=g=>t.ids.includes(g.id);
   compare('g',q,D.gifts.filter(matches));compare('p',q,D.packs.filter(p=>p.gifts.some(id=>t.ids.includes(id))));compare('f',q,F.filter(matches));
  }
  for(let a=0;a<keyword.length;a++)for(let b=a+1;b<keyword.length;b++)for(const mode of ['any','all','pack']){
   const styles=[keyword[a],keyword[b]],q={...lineupDefaults(),styles,mode};
   const matches=g=>mode==='any'?styles.some(k=>g.styles.includes(k)):styles.every(k=>g.styles.includes(k));
   compare('g',q,D.gifts.filter(matches));compare('f',q,F.filter(matches));
   compare('p',q,D.packs.filter(p=>mode==='pack'?styles.every(k=>p.gifts.some(id=>G[id].styles.includes(k))):p.gifts.some(id=>matches(G[id]))));
  }
  start('g');return {cases,teams:teams.length,tagged:new Set(teams.flatMap(t=>t.ids)).size,extra:Object.keys(D.extra).length};
 });ok.crossCheck=stats;eq(stats.teams,79);eq(stats.extra,69);
 ok.sizing=[];
 for(const w of [320,389,404,421,473,484,720,854,1024,1200,1364]){
  await sz(w,w>=850?841:780);
  const bad=await ev(()=>{
   let err=[];const check=(t,arr)=>{for(let sel of arr){const el=$(sel);if(el&&el.scrollWidth>el.clientWidth+2)err.push([t,sel,el.scrollWidth,el.clientWidth])}};
   lineup={...lineupDefaults(),teams:[0,1],styles:['烧伤','震颤'],mode:'all',steady:true,materials:true};
   for(let t of ['p','g','f']){
    start(t);
    check(t,['body','#toolbar','.lineNow','.searchline','#count','#list','#scroll','#catalog']);
    editLine();check(t,['dialog','.lineHeading','.lineScroll','.lineActions','#teamList','#groupNav','#affs','#combine','.lineBottom']);
    const btn=$('#lineApply button').getBoundingClientRect();if(btn.top<0||btn.bottom>innerHeight+1)err.push([t,'submit']);
    $dialog.close();
   }
   lineup=lineupDefaults();start('g');return err;
  });
  if(bad.length)ok.sizing.push([w,bad]);
 }
 await sz(484,780);await click('line');await click('lineQuick:烧震');await click('lineMatch:all');await shot('line-modal-sm');await click('lineApply');await expected(dual);await shot('line-catalog-sm');
 await click('see:g:9282');await shot('line-sm');await click('close');await click('unline');await click('line');await findTeam('蜘蛛巢');await team('蜘蛛巢');await click('lineApply');await expected(spider);
 ok.external=badURLs;save('lineup-results', ok);eq(ok.sizing,[]);
}).catch(error => { console.error(error); process.exitCode = 1; });
