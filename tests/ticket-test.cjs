'use strict';
const assert = require('node:assert/strict');
const { run, save } = require('./helpers.cjs');

run(async ({ p, click, shot, ev, sz, badURLs }) => {
 const eq=assert.deepEqual,skin=()=>ev(()=>document.documentElement.dataset.skin),input=s=>p.locator('#search').fill(s);
 const ok={};eq(await skin(),'ticket');
 await shot('ticket-native');await click('line');
 eq(await p.locator('#quick button').allTextContents(),['烧震','血充','血呼','沉震','烧血','呼破']);
 await click('lineQuick:血充');eq(await ev(()=>draft.styles),['流血','充能']);
 await click('lineQuick:呼破');eq(await ev(()=>draft.styles),['呼吸法','破裂']);
 await click('lineMatch:all');await shot('ticket-combo');await click('lineApply');
 eq(await ev(()=>lineup.styles),['呼吸法','破裂']);await click('tab:g');
 const ids=()=>ev(()=>queryResults().map(g=>g.id).sort());
 const gifts=await ids();assert(gifts.length>0);
 await click('reset');
 for(const [a,b] of [['呼破','破呼'],['血充','充血']]){
  await input(a);const expected=await ids();if(a==='呼破')eq(expected,gifts);assert(expected.length);await input(b);eq(await ids(),expected);ok[a]=expected.length
 }
 await click('reset');await click('tab:p');
 const types=p.locator('select[data-k=type]');assert.match(await types.innerText(),/轨道线/);assert.doesNotMatch(await types.innerText(),/铁路/);
 await types.selectOption('轨道线');eq(await ids(),[1108,1109,1110,1111,1112,1118]);await shot('ticket-rail');ok.rail=await ids();
 assert.match(await p.locator('#detail .serial').innerText(),/轨道线/);
 await click('reset');await input('铁路');const old=await ids();assert(ok.rail.every(id=>old.includes(id)));await click('reset');
 await click('floor:2');await click('see:p:1101');await click('route:2:1101');await click('fav:1101');
 await click('line');await click('lineQuick:血充');await click('lineApply');
 const data=()=>ev(()=>JSON.stringify({lineup,mem,selected,tab,floor,filters})),before=await data();
 await click('skin');eq(await skin(),'classic');eq(await data(),before);
 await p.reload();await p.waitForSelector('.pc');eq(await skin(),'classic');eq(await ev(()=>mem.route[2]),1101);
 await shot('ticket-classic');await click('skin');await p.reload();await p.waitForSelector('.pc');eq(await skin(),'ticket');
 await click('tab:r');eq(await p.locator('.tripMarks .stamped').count(),1);eq(await p.locator('.tripMarks i:nth-child(2).stamped').count(),1);await shot('ticket-record');await click('remove:2');eq(await p.locator('.tripMarks .stamped').count(),0);
 ok.preserved=true;
 const widths=[320,360,375,390,404,420,472,473,484,570,720,721,751,810,850,851,901,980,981,1024,1130,1131,1199,1200,1280,1281,1364,1600,1920],errs=[];
 for(const w of widths){
  await sz(w,810);
  const bad=await ev(()=>{
   let errors=[];
   for(const variant of ['ticket','classic']){
    setSkin(variant);header();
    const check=sel=>{const el=$(sel);if(el&&el.clientWidth&&el.scrollWidth>el.clientWidth+2)errors.push([variant,sel,el.scrollWidth,el.clientWidth])};
    for(const sel of ['header','#nav','#util','.brand'])check(sel);
    const u=$('#util').getBoundingClientRect(),h=$('header').getBoundingClientRect(),n=$('#nav').getBoundingClientRect();
    if(u.top<0||u.bottom>h.bottom+1||u.right>innerWidth||n.bottom>h.bottom+1||n.y<0||u.bottom>n.y&&u.left<n.right-1)errors.push([variant,'fit',u.x,u.y,u.width,n.right,n.y,n.bottom]);
    if(variant==='classic')continue;
    for(const sel of ['.trip','.tripBody','.tripCount','.trip .stub','#list','#scroll'])check(sel);
    const count=$('.tripCount').getBoundingClientRect(),stub=$('.trip .stub').getBoundingClientRect();
    if(count.right>stub.left-2||$('.tripMarks').getBoundingClientRect().right>count.left-2)errors.push([variant,'stub overlap']);
   }
   setSkin('ticket');header();
   return errors
  });
  if(bad.length)errs.push([w,bad]);
 }
 ok.widths=widths.length;ok.issues=errs;ok.external=badURLs;save('ticket-results', ok);eq(errs,[]);
}, { webview: true }).catch(error => { console.error(error); process.exitCode = 1; });
