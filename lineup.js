// The game's keyword stays intact. Extra affinities and team links are independent evidence.
const lineupDefaults=()=>({styles:[],teams:[],mode:'any',primary:false,steady:false,materials:false});
let lineup=lineupDefaults(),draft,group='阵营';
const groups=['阵营','人格','机制'],groupLabel={阵营:'阵营 / 组织',人格:'指定人格',机制:'特殊机制'};
const presets={'烧震':['烧伤','震颤'],'血充':['流血','充能'],'血呼':['流血','呼吸法'],'沉震':['沉沦','震颤'],'烧血':['烧伤','流血'],'呼破':['呼吸法','破裂']};
const abbreviations={'烧':'烧伤','血':'流血','震':'震颤','破':'破裂','沉':'沉沦','呼':'呼吸法','充':'充能','斩':'斩击','刺':'突刺','打':'打击'};
const highlightGifts=[9282,9273,9305,9214,9828,9256];
const teams=D.teams;
const teamName=i=>teams[i].name;
const forTeam=g=>g.squads.map(i=>[teamName(i),teams[i].aliases,teams[i].py]);
const hasLine=(l=lineup)=>!!(l.styles.length||l.teams.length);
const appliedLine=(l=lineup)=>hasLine(l)||l.primary||l.steady;
const modeNames={any:'任一流派',all:'同件兼顾',pack:'同包覆盖'};
const pickMode=(l,page)=>page!=='p'&&l.mode==='pack'?(l.primary?'any':'all'):l.mode;
const barModes=(l=lineup)=>(tab==='p'?['any','all','pack']:['any','all']).filter(k=>k!=='all'||!l.primary);
// Only these *extra* affinities depend on a random roll. 9825 also weakens physical resistances independently.
const randomAffinities={9255:['烧伤','流血'],9262:['斩击','突刺','打击'],9762:keyword.slice(0,7),9764:keyword.slice(0,7),9825:['烧伤','流血','震颤','沉沦']};
const isRoll=(g,s)=>!!randomAffinities[g.id]?.includes(s);
const linkedTags=(g,l)=>l.primary?[g.keyword]:l.steady?g.styles.filter(s=>!isRoll(g,s)):g.styles;
const linkHint=(g,styles)=>styles.some(s=>isRoll(g,s))?'随机联动':[9214,9283].includes(g.id)&&styles.includes('烧伤')?'需灼热':'';
const teamShortcuts=['黎明事务所','蜘蛛巢'];
function setupLineup(g){
 g.styles=unique([g.keyword,...(D.extra[g.id]||[])]);
 g.squads=teams.flatMap((t,i)=>t.ids.includes(g.id)?[i]:[]);
}
function queryStyle(q){
 const word=q.trim().normalize('NFKC').replace(/穿刺/g,'突刺').replace(/队$/,'');
 if(word.length===2&&Array.from(word).every(k=>abbreviations[k]))return unique(Array.from(word,k=>abbreviations[k]));
 const list=word.split(/\s*\+\s*|\s+/);
 return list.length>1&&list.every(k=>keyword.includes(k))?unique(list):[];
}
function queryParts(q){
 const paired=queryStyle(q);
 if(paired.length)return {both:paired,words:[]};
 const both=[],words=[];
 for(const word of q.trim().normalize('NFKC').replace(/\s*\+\s*/g,'+').split(/\s+/)){
  const ks=queryStyle(word);
  if(ks.length)both.push(...ks);
  else if(norm(word))words.push(norm(word))
 }
 return {both:unique(both),words}
}
function testGift(g,f,l,searchStyles=[]){
 if(f.fx&&!traits[f.fx].test(g.levels.join('\n')))return false;
 if(l.teams.length&&!l.teams.some(i=>g.squads.includes(i)))return false;
 const tags=linkedTags(g,l);
 if(!searchStyles.every(k=>tags.includes(k)))return false;
 if(!l.styles.length)return true;
 return (pickMode(l,tab)==='any'?l.styles.some(k=>tags.includes(k)):l.styles.every(k=>tags.includes(k)))
}
// In a pack, checking all selected effects on one item differs from pooling the items.
function packHits(p,f,l,both=[]){
 const byPack=l.mode==='pack'&&l.styles.length>1;
 const local=byPack?{...l,mode:'any'}:l;
 const items=[],products=new Map(),hitStyles=new Set();
 const collect=g=>{for(const k of local.styles)if(linkedTags(g,local).includes(k))hitStyles.add(k)};
 for(const id of p.gifts){
  const g=G[id];
  if(testGift(g,f,local,both)){items.push(id);collect(g)}
  if(l.materials&&hasLine(l))for(const x of g.into){
   if(!testGift(x,f,local,both))continue;
   if(!products.has(x.id))products.set(x.id,[]);
   products.get(x.id).push(id);collect(x)
  }
 }
 const materials=unique([...products.values()].flat());
 const pass=!!(items.length||materials.length)&&(!byPack||hitStyles.size===l.styles.length);
 return {items,products,materials,pass,hitStyles}
}
function orderPack(p){
 const mode=filters.p,{both,words}=queryParts(mode.q),active=hasLine()||mode.fx||both.length;
 const h=active?packHits(p,mode,lineup,both):{items:[],products:new Map(),materials:[]};
 const textMatch=id=>words.length&&words.every(w=>G[id].text.includes(w));
 const prioritize=ids=>ids.slice().sort((a,b)=>Number(textMatch(b))-Number(textMatch(a))||Number(highlightGifts.includes(b))-Number(highlightGifts.includes(a)));
 const match=active?prioritize(h.items):p.gifts.filter(textMatch);
 const ordered=unique([...match,...h.materials,...p.gifts]);
 return {...h,match,ordered,active}
}
function matNotice(h){
 if(!h.products.size)return '';
 return '<div class="pathNotice"><b>可用本包材料合成</b><small>成品需要集齐配方材料</small>'+[...h.products].map(([id,ids])=>B('jump:g:'+id,html(ids.map(i=>G[i].name).join('、'))+' → <strong>'+html(G[id].name)+'</strong>'+I('next',13),'pathjump')).join('')+'</div>'
}
function lineBadge(g,detail=false){
 const flow=g.styles.slice(1), ids=g.squads.filter(i=>lineup.teams.includes(i));
 const names=(detail?unique([...ids,...g.squads]):ids.length?ids:g.squads.filter(i=>teams[i].group==='阵营').slice(0,1)).map(teamName);
 const warning=linkHint(g,flow);
 const values=[...(warning?[chip(warning,'caution')]:[]),...flow.map(s=>'<span class="auxTag" style="--hue:'+(color[s]||'#cdbaa9')+'">+'+s+'</span>'),...names.map(s=>'<span class="teamTag">'+html(s)+'</span>')];
 return values.length?'<span class="lineBadges">'+values.join('')+'</span>':''
}
function lineInfo(g){
 if(!g.squads.length&&!D.notes[g.id])return '';
 const sorted=unique([...g.squads.filter(i=>lineup.teams.includes(i)),...g.squads]);
 const parts=unique(sorted.map(i=>teams[i].notes[g.id]).filter(Boolean));
 if(D.notes[g.id])parts.splice(sorted.some(i=>lineup.teams.includes(i))?1:0,0,D.notes[g.id]);
 const summary=unique(parts);
 const body=s=>'<p>'+html(s)+'</p>';
 return '<div class="lineInfo">'+lineBadge(g,true)+summary.slice(0,1).map(body).join('')+(summary.length>1?'<details><summary>其他关联说明 · '+(summary.length-1)+'</summary>'+summary.slice(1).map(body).join('')+'</details>':'')+'</div>'
}
function effectiveTags(g){
 const styles=unique([...lineup.styles,...queryParts(current()?.q||'').both]);
 const i=g.squads.find(j=>lineup.teams.includes(j));
 const extra=linkedTags(g,lineup).slice(1).filter(n=>styles.includes(n));
 const warning=linkHint(g,extra);
 return (i!=null?chip(teamName(i),'team'):'')+extra.map(s=>chip('+'+s,'dual')).join('')+(warning?chip(warning,'caution'):'')
}
function brief(g){
 const i=g.squads.find(n=>lineup.teams.includes(n));
 if(i!=null)return teams[i].notes[g.id];
 if(D.notes[g.id]&&linkedTags(g,lineup).slice(1).some(s=>lineup.styles.includes(s)||queryParts(current()?.q||'').both.includes(s)))return D.notes[g.id];
 return g.levels[0]
}
function toggleValue(arr,v){return arr.includes(v)?arr.filter(i=>i!==v):[...arr,v]}
function modeHelp(l){
 const m=pickMode(l,tab);
 if(l.primary&&l.styles.length<2)return '每件饰品只有一个游戏主分类，不计额外联动。';
 if(l.styles.length<2)return l.steady?'忽略由随机结果提供的额外流派，保留原主分类。':'可多选流派，默认包含效果里明确联动的其他体系。';
 if(m==='pack')return '同包覆盖全部所选流派，允许分布在不同饰品上。';
 if(m==='all')return '同一件饰品须关联全部所选流派，具体触发仍看效果。';
 return '关联任意一个所选流派即可。'
}
function entryButton(){
 return B('line',I('tune',16)+'流派与队伍'+(hasLine()?'<b>'+(lineup.styles.length+lineup.teams.length)+'</b>':''),'lineBtn'+(appliedLine()?' set':''))
}
function activeLine(){
 if(!appliedLine())return '';
 const tags=[...lineup.styles.map(s=>B('unstyle:'+s,html(s)+I('cross',11),'removeTag','移除 '+s)),...lineup.teams.map(i=>B('unteam:'+i,html(teamName(i))+I('cross',11),'removeTag team','移除 '+teamName(i)))];
 const mode=lineup.styles.length>1&&barModes().length>1?menu('lineMode','匹配方式',barModes().map(k=>[k,modeNames[k]]),pickMode(lineup,tab)):'';
 return '<div class="lineNow">'+mode+'<div class="activeTags">'+tags.join('')+'</div>'+(lineup.primary?'<small>仅主类</small>':lineup.steady?'<small>排除随机联动</small>':'')+(lineup.materials&&tab==='p'?'<small>含合成</small>':'')+B('unline','清除','subtle','移除流派与队伍筛选')+'</div>'
}
function lineChoice(act,label,on,extra='',title=''){
 return '<button type="button" class="lineOpt '+(on?'chosen ':'')+extra+'" data-a="'+html(act)+'" aria-pressed="'+!!on+'" title="'+html(title)+'">'+(on?I('tick',13):'')+label+'</button>'
}
function editLine(){
 draft=structuredClone(lineup);
 group=draft.teams.length?teams[draft.teams[0]].group:'阵营';
 modal('流派与队伍',`<div class="lineScroll">
 <div class="lineHeading"><b>流派多选</b><span id="sourceSwitch"></span></div>
 <div id="affs" class="opts"></div>
 <div id="quick" class="opts"></div>
 <div id="combine"></div>
 <div class="teamHeader"><div id="groupNav"></div><label class="teamSearch">${I('search',15)}<input id="findTeam" placeholder="搜索队伍、人格或饰品" type="search" autocomplete="off" aria-label="查找队伍"></label></div>
 <div class="teamList" id="teamList"></div>
 <p class="teamNote">数字为全图鉴关联件数。队伍可多选，匹配任一即可。与流派、效果一起筛时，须由同一件饰品满足。</p>
 </div><div class="lineBottom"><div id="picked"></div><div class="lineActions">${B('lineReset','清空选择','plain')}<span id="matSwitch"></span><span class="spacer"></span><span id="lineApply"></span></div></div>`,'lineDialog','line');
 updateLine();
}
function showTeams(){
 const key=norm($('#findTeam').value);
 $('#groupNav').innerHTML=groups.map(k=>B('lineGroup:'+k,groupLabel[k]+(draft.teams.some(i=>teams[i].group===k)?'<i></i>':''),!key&&group===k?'chosen':'')).join('');
 const indexes=teams.map((_,i)=>i).filter(i=>{
  const t=teams[i];
  return key?norm([t.name,...t.aliases,t.py,...t.ids.map(id=>G[id].name)].join(' ')).includes(key):t.group===group
 });
 const rank=t=>teamShortcuts.indexOf(t.name)<0?100:teamShortcuts.indexOf(t.name);
 indexes.sort((i,j)=>rank(teams[i])-rank(teams[j]));
 $('#teamList').innerHTML=indexes.map(i=>{
  const t=teams[i];
  return lineChoice('lineTeam:'+i,html(t.name)+'<small>'+t.ids.length+'</small>',draft.teams.includes(i),'teamOpt',t.ids.map(id=>G[id].name).join('、'))
 }).join('')||'<p class="muted">没有这个标签。试试搜饰品名或队伍简称。</p>';
}
function updateLine(){
 const l=draft;
 $('#sourceSwitch').innerHTML=lineChoice('lineSteady','排除随机联动',l.steady,'miniSwitch','忽略随机产生的额外流派，保留游戏主分类')+lineChoice('linePrimary','仅游戏主分类',l.primary,'miniSwitch','仅按游戏原本的一项分类筛选');
 $('#affs').innerHTML=keyword.map(s=>lineChoice('lineStyle:'+s,'<i style="background:'+(color[s]||'#cdb79c')+'"></i>'+s,l.styles.includes(s),'styleOpt')).join('');
 $('#quick').innerHTML='<span>快捷搭配</span>'+Object.entries(presets).map(([k,a])=>lineChoice('lineQuick:'+k,k,l.styles.length===a.length&&a.every(n=>l.styles.includes(n)),'preset',a.join(' + '))).join('');
 $('#combine').innerHTML=(l.styles.length>1&&barModes(l).length>1?'<div class="modeBtns">'+barModes(l).map(k=>lineChoice('lineMatch:'+k,modeNames[k],pickMode(l,tab)===k)).join('')+'</div>':'')+'<small>'+modeHelp(l)+'</small>';
 showTeams();
 $('#picked').innerHTML=l.teams.length?l.teams.map(i=>B('lineTeam:'+i,html(teamName(i))+I('cross',11),'removeTag team')).join(''):'';
 $('#matSwitch').innerHTML=tab==='p'?lineChoice('lineMaterial','含合成材料',l.materials,'miniSwitch','追溯能用于合成所选体系饰品的卡包材料'):'';
 const n=queryResults(l).length;
 $('#lineApply').innerHTML=B('lineApply','查看 '+n+(tab==='p'?' 个卡包':tab==='f'?' 件成品':' 件饰品'),'mainbtn');
}
function lineAction(act,k){
 if(act==='line'){editLine();return}
 if(act==='unline'){lineup=lineupDefaults();start();return}
 if(act==='unstyle'||act==='unteam'){
  if(act==='unstyle')lineup.styles=toggleValue(lineup.styles,k);
  else lineup.teams=toggleValue(lineup.teams,+k);
  if(!hasLine())lineup=lineupDefaults();
  start();return
 }
 if(act==='lineApply'){
  lineup=appliedLine(draft)?draft:lineupDefaults();
  $dialog.close();start();return
 }
 if(act==='lineReset'){draft=lineupDefaults();$('#findTeam').value='';group='阵营'}
 if(act==='lineGroup'){group=k;$('#findTeam').value='';$('#teamList').scrollTop=0}
 if(act==='lineStyle')draft.styles=toggleValue(draft.styles,k);
 if(act==='lineTeam')draft.teams=toggleValue(draft.teams,+k);
 if(act==='lineMatch')draft.mode=k;
 if(act==='linePrimary'){draft.primary=!draft.primary;draft.steady=false;if(draft.primary&&draft.mode==='all')draft.mode='any'}
 if(act==='lineSteady'){draft.steady=!draft.steady;draft.primary=false}
 if(act==='lineMaterial')draft.materials=!draft.materials;
 if(act==='lineQuick'){draft.styles=[...presets[k]];draft.primary=false}
 if(draft.styles.length<2||draft.primary&&tab!=='p')draft.mode='any';
 updateLine();
}
