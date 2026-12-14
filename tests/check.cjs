'use strict';
const assert = require('node:assert/strict');
const { run, save, fixture } = require('./helpers.cjs');

run(async ({ p, click, shot, ev, sz, badURLs }) => {
 const ok={};
 const favicon=await ev(async()=>{
   const img=new Image();
   img.src=document.querySelector('link[rel="icon"]').href;
   await img.decode();
   return [img.naturalWidth,img.naturalHeight];
 });
 assert.deepEqual(favicon,[256,256]);
 ok.favicon=favicon;const eq=(a,b)=>assert.deepEqual(a,b);
 const count=()=>p.locator('.tile').count(), first=()=>p.locator('.tile').first().getAttribute('data-id');
 const find=s=>p.locator('#search').fill(s);
 const choose=(k,v)=>p.locator('#catalog select[data-k='+k+']').selectOption(v);
 const busy=()=>p.locator('#detail').innerText();
 eq(await count(),127);
 const vals=await ev(async()=>{
  const pics=Object.keys(photos).concat([...srcs.keys()]);
  for(let i=0;i<pics.length;i+=25) await Promise.all(pics.slice(i,i+25).map(async k=>{const img=new Image();img.src=src(k);await img.decode();if(img.naturalWidth<=1)throw Error(k)}));
  let rows=0,rec=0,levels=0;
  for(let g of D.gifts){
   selected=['g',g.id]; const text=giftDetail(g);
   if(!text.includes('饰品详情')&&!text.includes('合成品详情'))throw Error(g.name);
   if(text.includes('undefined')||text.includes('>null<'))throw Error('invalid gift '+g.name);
   levels+=g.levels.length;for(let r of g.recipes){if(r.some(id=>!G[id]))throw Error(g.id);rec++}
  }
  for(let p of D.packs){const text=packDetail(p);if(/undefined|>null</.test(text))throw Error('invalid pack '+p.name);rows+=p.gifts.length}
  for(let c of D.rules){if(!ruleDetail(c).includes('本层'))throw Error(c.floor)}
  return {art:pics.length,rows,levels,rec}
 });ok.full=vals;eq(vals.rec,89);eq(vals.levels,705);
 let floors=[];for(let n=1;n<=15;n++){await click('floor:'+n);floors.push(await count())}
 eq(floors,[13,16,28,45,51,51,51,51,51,51,29,29,29,29,29]);ok.floors=floors;
 await click('toggle:limit');eq(await ev(()=>queryResults().every(x=>x.gifts.length>0)),true);
 await click('see:p:1529');assert.match(await busy(),/粉红花瓣纷飞的异想体卵/);
 await click('jump:c:15');assert.match(await busy(),/理智枯竭II/);await click('back');
 await click('reset');await click('floor:2');await click('toggle:last');eq(await ev(()=>queryResults().every(x=>x.floors.at(-1)===2)),true);
 await find('鸡包');eq(await first(),'1101');assert.match(await busy(),/探戈/);
 await click('route:2:1101');eq(await ev(()=>mem.route[2]),1101);
 await click('pick:1101');await click('reset');await click('see:p:1105');await click('pick:1105');await click('see:p:1114');await click('pick:1114');await click('vs');eq(await p.locator('.versus section').count(),3);
 await shot('vs');await click('vsreset');eq(await ev(()=>choices.length),0);
 await find('dyj');eq(await first(),'1101');await find('凤老爹');eq(await first(),'1101');await find('针线');eq(await first(),'1101');await click('jump:g:9705');assert.match(await busy(),/锐利的针与线/);await click('back');await click('reset');
 await choose('fx','拼点威力');await click('line');await click('lineStyle:泛用');await click('linePrimary');await click('lineApply');eq(await ev(()=>queryResults().every(p=>p.gifts.some(id=>G[id].keyword==='泛用'&&G[id].levels.join('').includes('拼点威力')))),true);await click('reset');
 ok.packs=true;await click('tab:g');eq(await count(),486);await click('lv:9001:2');assert.match(await busy(),/地狱蝶之梦\+\+/);await click('fav:9001');await click('toggle:fav');eq(await count(),1);await click('reset');
 await choose('filter','可强化');eq(await count(),111);
 await choose('filter','可观测');eq(await count(),333);
 await choose('filter','人数限制');eq(await count(),52);
 await choose('filter','包内限定');eq(await count(),212);
 await choose('filter','极限隐藏战');eq(await count(),4);
 await choose('filter','通关入手');eq(await count(),15);
 await click('reset');await find('破碎的眼镜');eq(await first(),'9423');await click('jump:p:1012');assert.match(await busy(),/无改变者/);
 await click('back');await click('jump:g:9424');await click('compare:9424');assert.match(await p.locator('dialog').innerText(),/最终威力/);await click('lv:9119:2');assert.match(await p.locator('dialog').innerText(),/破碎的眼镜/);await click('dismiss');
 await click('own:9119');await click('own:9423');
 await click('tab:f');eq(await count(),61);await choose('filter','材料齐全');eq(await count(),1);
 await click('make:9424');await click('made:9424');eq(await ev(()=>mem.own),[9424]);await click('reset');
 await find('血雾');eq(await first(),'9090');
 await p.locator('#detail select[data-k=gate]').selectOption('4');assert.match(await busy(),/人数不足/);await shot('blood');
 await p.locator('#detail select[data-k=variant]').selectOption('1');eq(await p.locator('#detail .mat').count(),4);await click('compare:9090');eq(await p.locator('.compare section').count(),5);
 await p.locator('dialog select[data-k=gate]').selectOption('5');assert.match(await p.locator('dialog').innerText(),/人数达标/);await click('dismiss');
 await find('亡命之徒');await p.locator('#detail select[data-k=gate]').selectOption('6');assert.match(await busy(),/达到 5 人档/);
 await find('月之记忆');eq(await p.locator('#detail select[data-k=variant] option').count(),22);await p.locator('#detail select[data-k=variant]').selectOption('20');eq(await p.locator('#detail .mat').count(),5);
 await click('tab:c');await click('see:c:15');eq(await p.locator('.rule').count(),6);await click('tofloor:15');eq(await count(),29);ok.fusion=true;
 await p.reload();await p.waitForSelector('.pc');
 eq(await ev(()=>[mem.route[2],mem.own,mem.fav,mem.levels[9001],mem.gates[gateKey(G[9090])]]),[1101,[9424],[9001],2,5]);
 await click('tab:r');await shot('run');await click('new');await click('clear');eq(await ev(()=>[mem.route,mem.own,mem.fav,mem.levels,mem.gates]),[{},[],[9001],{},{}]);
 ok.storage=true;
 await click('shot');await p.locator('#file').setInputFiles(fixture('g1055'));
 await p.waitForSelector('[data-a="result:g:9704"]',{timeout:12000});await shot('result');
 await click('result:g:9704');assert.match(await busy(),/脏污的针与线/);
 await ev(async()=>{
  const bytes=await (await new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>{const c=document.createElement('canvas');c.width=135;c.height=245;c.getContext('2d').drawImage(img,0,0,135,245);c.toBlob(resolve)};img.onerror=reject;img.src=src(P[1101].pic)})).arrayBuffer();
  let tr=new DataTransfer;tr.items.add(new File([bytes],'clip.png',{type:'image/png'}));document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:tr,bubbles:true}))
 });
 await p.waitForSelector('[data-a="result:p:1101"]');await click('result:p:1101');assert.match(await busy(),/探戈/);ok.match=true;
 const sizing=[];
 for(let w of [320,375,406,484,640,720,760,850,854,920,1024,1100,1200,1280,1364,1540,1920]){
   await sz(w,768);
   const bad=await ev(()=>{
    let err=[];
    for(let t of ['p','g','f','c','r']){
     if(filters[t])filters[t]=makeFilters();floor=0;start(t);
     let els=['body','header','#catalog','#count','#scroll','#list','#toolbar'];
     for(let name of els){const el=$(name);if(el.scrollWidth>el.clientWidth+2)err.push([t,name,el.scrollWidth,el.clientWidth])}
     see('g',9083);
     if($('#detail').scrollWidth>$('#detail').clientWidth+2)err.push([t,'detail']);
    }
    return err
   });
   if(bad.length)sizing.push([w,bad])
 }
 ok.sizing=sizing;await sz(484,780);await click('tab:p');await click('see:p:1002');await click('jump:g:9403');await click('back');await click('close');eq(await p.locator('#catalog').isVisible(),true);
 await click('tab:f');await find('血雾');await click('see:g:9090');await shot('sm-blood');await click('compare:9090');await p.keyboard.press('Escape');eq(await p.locator('dialog').isVisible(),false);
 await sz(320,720);await click('help');
 const help=p.locator('dialog .help');
 await help.locator('summary').click();
 const credits=await help.innerText();
 for(const part of ['仅适用于「西西弗之镜」赛季','由 AI（OpenAI Codex）编写','感谢零协会','都市零协会汉化组',
    'Copyright (c) 2024 to now Localize Limbus Company','https://github.com/LocalizeLimbusCompany/LocalizeLimbusCompany/releases/tag/2026121201',
    'CC BY-NC-SA 4.0','https://creativecommons.org/licenses/by-nc-sa/4.0/','MIT License','Copyright (c) 2026 rumia-777',
    'THE SOFTWARE IS PROVIDED "AS IS"']) assert(credits.includes(part),part);
 eq(await help.evaluate(el=>el.scrollWidth<=el.clientWidth+2),true);
 await p.keyboard.press('Escape');ok.credits=true;
 ok.external=badURLs;save('results', ok);eq(sizing,[]);
}).catch(error => { console.error(error); process.exitCode = 1; });
