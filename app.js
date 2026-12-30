'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const sign=n=>n<0?'−'+(-n):'+'+n,fmt=n=>String(Number(n.toFixed(2))).replace('.',','), dist=n=>fmt(n)+' m',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(3,8);
const btn=(a,t,c='',rest='')=>`<button type="button" class="${c}" data-a="${a}" ${rest}>${t}</button>`;
const icon=(a,i,label,c='',sz=20)=>btn(a,ic(i,sz),'icon '+c,`title="${esc(label)}" aria-label="${esc(label)}"`);
const disabled=b=>b?'disabled':'';
const field=(label,content,cl='')=>`<label class="field ${cl}"><span>${label}</span>${content}</label>`;
const input=(key,label,v='',attr='')=>field(label,`<input name="${key}" value="${esc(v)}" maxlength="160" ${attr}>`);
const num=(k,label,v,min=0,max=9999,step=1,attr='required')=>field(label,`<input name="${k}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" value="${v}" ${attr}>`);
const area=(key,label,v='',rows=3)=>field(label,`<textarea rows="${rows}" name="${key}" maxlength="30000">${esc(v)}</textarea>`);
const check=(k,label,on=false,attr='')=>`<label class="check"><input type="checkbox" name="${k}" ${on?'checked':''} ${attr}><span>${label}</span></label>`;
const sel=(k,label,options,v=0)=>field(label,`<select name="${k}">${options.map((a,i)=>{let [val,t]=Array.isArray(a)?a:[i,a];return `<option value="${val}" ${val==v?'selected':''}>${esc(t)}</option>`}).join('')}</select>`);
const group=(html,n=2)=>`<div class="grid g${n}">${html}</div>`;
const hint=t=>`<p class="hint">${t}</p>`;
const head=(i,t,after='')=>`<div class="row heading">${ic(i,23,'gold')}<h2>${t}</h2><i class="rule"></i>${after}</div>`;
const panel=(html,cl='')=>`<section class="panel ${cl}">${html}</section>`;
const line=(t,after='',i='',a='',cl='')=>{let content=(i?ic(i,21,'gold'):'')+`<span class="grow">${t}</span>${after}`;return a?btn(a,content,'line '+cl):`<div class="line ${cl}">${content}</div>`};
const sub=t=>`<span class="sub">${t}</span>`;
const tag=t=>`<span class="tag">${t}</span>`;
let S=normalizeSheet(migrate2024(original())),D=derived(S),historyList=[],screen=0,bodyTab=0,search='',tabFilter=-1,lastFocus,formFn=null,timer,lockSave=false,stored='',persisted=false;
let G=null,mode='select',activePlayer=-1;
const dialog=$('#modal');
function validate(o){
 const expect=(value,model)=>{
 if(Array.isArray(model)){if(!Array.isArray(value))throw Error();return}
 if(typeof model==='object'){if(!value||typeof value!=='object'||Array.isArray(value))throw Error();for(let key of Object.keys(model))expect(value[key],model[key]);return}
 if(typeof value!==typeof model||typeof model==='number'&&!Number.isFinite(value))throw Error()
 };
 let base=original();expect(o,base);
 const arr=(x,n,lo,hi)=>Array.isArray(x)&&x.length===n&&x.every(k=>Number.isInteger(k)&&k>=lo&&k<=hi);
 if(o.slots.some((x,i)=>x>(maxSlots(normalizeSheet(o))[i]||0))||!o.saves.concat(o.fight.used).every(x=>typeof x==='boolean')||o.fight.vexUntil!==undefined&&!Number.isInteger(o.fight.vexUntil))throw Error();
 if(o.v!==1||!arr([o.level],1,1,20)||!arr([o.max],1,1,9999)||!arr([o.hp],1,0,o.max)||!arr([o.hd],1,0,o.level)||!arr(o.scores,6,1,30)||!(arr(o.slots,4,0,9)||arr(o.slots,9,0,9))||!arr(o.money,5,0,99999999)||!arr(o.skills,18,0,2)||!arr(o.adj,18,-99,99)||!arr(o.death,2,0,3)||!arr(o.ma,4,0,3)||o.saves.length!==6||o.fight.used.length!==3||!['2014','2024','table'].includes(o.ed))throw Error();
 for(let [list,ex] of [[o.items,base.items[0]],[o.spells,base.spells[0]],[o.notes,blankNote()],[o.extra,emptyPower()]]){
 let ids=new Set();
 for(let x of list){expect(x,ex);if(!/^[a-z0-9_-]{1,60}$/i.test(x.id)||ids.has(x.id))throw Error();ids.add(x.id)}
 }
 for(let w of o.items)if(!arr([w.q],1,0,99999)||w.charges<0||w.charges>w.limit||!arr([w.cat],1,0,6)||!arr([w.ability],1,0,5)||!arr([w.kind],1,0,3)||!arr([w.img],1,0,15)||!/^\d{1,2}d\d{1,3}$/.test(w.die))throw Error();
 for(let w of o.spells)if(!arr([w.level],1,0,9)||!arr([w.act],1,0,2)||!arr([w.img],1,0,8))throw Error();
 if(!o.name.trim()||![6,8,10,12].includes(lifeDie(o))||!arr([magicStat(o)],1,0,5)||!arr([o.attackLimit],1,1,6)||!(o.slotCaps===null||arr(o.slotCaps,9,0,9))||!(o.acOverride===null||arr([o.acOverride],1,0,99))||o.items.some(w=>['attOverride','dmgOverride'].some(k=>w[k]!=null&&!arr([w[k]],1,-99,99)))||o.notes.some(n=>!arr([n.type],1,0,3))||o.fight.log.concat(o.states,o.levelLog).some(t=>typeof t!=='string')||o.pending.some(n=>!Number.isFinite(n)))throw Error();
 return o
}
function warning(t){$('#alert').innerHTML=t?esc(t):''}
try{
 stored=localStorage.getItem(groupKey)||'';
 G=stored?validateGroup(JSON.parse(stored)):initialGroup(localStorage.getItem(legacyKey));
 if(!stored){stored=JSON.stringify(G);localStorage.setItem(groupKey,stored)}
 persisted=true
}catch(e){lockSave=true;G=G||{version:3,players:Array(4).fill(null),gm:Array(4).fill(null)};warning('Sauvegarde inaccessible. Aucun fichier existant n’a été écrasé. Recharge l’application après avoir vérifié le stockage.')}
function commitGroup(next){
 if(lockSave)return false;
 try{const raw=JSON.stringify(next);localStorage.setItem(groupKey,raw);G=next;stored=raw;persisted=true;warning('');return true}
 catch{persisted=false;warning('Mémoire locale indisponible. Tes dernières modifications ne sont pas sauvegardées. Exporte ta fiche.');return false}
}
function save(){
 if(mode!=='player'||activePlayer<0||lockSave)return false;
 const next=cloneSheet(G);next.players[activePlayer]=newRecord(S,G.players[activePlayer].id);
 return commitGroup(next)
}
window.addEventListener('storage',e=>{if(e.key===groupKey&&stored!==e.newValue){lockSave=true;warning('Grimoire a été modifié dans un autre onglet. Exporte si nécessaire puis recharge la page.')}})
function note(t){const el=$('#notice');el.inert=false;el.innerHTML=ic('check',19)+`<span>${esc(t)}</span>`+(historyList.length?btn('undo','Annuler','text'):'');el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>{el.classList.remove('show');el.inert=true},3500)}
function burst(big=false){
 if(!S.anim||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('#magic');box.className=big?'ascend':'';box.innerHTML=(big?`<div>${ic('spark',42)}<br>Niveau ${S.level}</div>`:'')+Array.from({length:42},(_,i)=>`<i style="--dx:${Math.cos(i*13)*Math.random()*48}vw;--dy:${Math.sin(i*13)*Math.random()*48}vh;animation-delay:${i*7}ms"></i>`).join('');
 clearTimeout(box.t);box.t=setTimeout(()=>box.innerHTML='',1900)
}
function update(label,fn,log=false,animate=false){
 if(mode!=='player'||lockSave)return;let before=JSON.stringify(S);fn();
 if(log&&S.fight.turn){S.fight.log.unshift('T'+S.fight.turn+' · '+label);S.fight.log.length=Math.min(40,S.fight.log.length)}
 historyList.unshift({label,before});if(historyList.length>25)historyList.pop();
 save();closeModal();render();note(label);if(animate)burst(animate==='level')
}
function undo(){if(mode!=='player'||lockSave)return;let x=historyList.shift();if(!x)return;S=JSON.parse(x.before);save();closeModal();render();note('Annulé · '+x.label)}
function closeModal(){if(dialog.open)dialog.close();formFn=null}
function modal(title,html,ok='',onSubmit=null,wide=false){
 $('#notice').classList.remove('show');$('#notice').inert=true;dialog.className=wide?'wide':'';
 if(!dialog.open)lastFocus=document.activeElement;
 dialog.innerHTML=`<form id="form"><div class="modalHead row"><h2 id="modalTitle">${title}</h2>${icon('close','x','Fermer')}</div><div class="modalBody">${html}<p class="error" role="alert"></p></div>${ok?`<div class="foot"><button class="primary" type="submit">${ok}</button></div>`:''}</form>`;
 formFn=onSubmit;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;dialog.querySelector('.modalHead button').focus({preventScroll:true})
}
dialog.addEventListener('submit',e=>{e.preventDefault();if(!formFn)return;let data=Object.fromEntries(new FormData(e.target));for(const item of e.target.elements)if(item.name){if(item.type==='number'||item.tagName==='SELECT'&&/^-?\d+$/.test(item.value))data[item.name]=item.value===''?'':Number(item.value);if(item.type==='checkbox')data[item.name]=item.checked}formFn(data)});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}});
function err(t){$('.error').textContent=t;$('.error').scrollIntoView({block:'nearest'})}
function confirmDo(t,body,act,fn){modal(t,body,act,()=>fn())}
function heading(t,subtitle,control=''){return `<div class="pageHead"><div><h1>${t}</h1>${subtitle?`<div class="muted">${subtitle}</div>`:''}</div>${control}</div>`}
const pages=['Personnage','Combat','Sorts','Inventaire','Journal'],navIcons=['user','swords','book','bag','scroll'];
function render(fresh=false){
 if(mode!=='player')return renderGroup(fresh);
 D=derived(S);document.body.classList.toggle('still',!S.anim);document.body.classList.toggle('hurt',S.hp<=S.max/4);
 $('#top').innerHTML=btn('groupHome',brand+'<span>Grimoire</span>','logo')+`<nav aria-label="Navigation principale">${pages.map((p,i)=>btn('go:'+i,ic(navIcons[i])+`<span>${p}</span>`+(i===1&&S.fight.turn?'<i></i>':''),screen===i?'active':'',screen===i?'aria-current="page"':'')).join('')}</nav><div class="row tools">${icon('groupHome','user','Changer de profil','',22)}${icon('history','history','Historique des actions','',22)}${icon('settings','gear','Réglages et sauvegarde','',23)}</div>`;
 let m=$('#main');m.innerHTML=[heroPage,fightPage,spellsPage,bagPage,journalPage][screen]();m.classList.toggle('fresh',fresh);m.classList.toggle('battle',screen===1);
 if(fresh){window.scrollTo(0,0);setTimeout(()=>m.classList.remove('fresh'),550)}
}
function go(i){closeModal();screen=i;tabFilter=-1;search='';render(true)}
function vitals(){
 return `<section class="panel vital"><div class="row">${ic('heart',24,'ruby')}<h2>Points de vie</h2><button class="hpNum" data-a="hp:adjust">${S.hp} <small>/ ${S.max}</small></button></div>
 <div class="row meter">${icon('hp:hit','minus','Subir des dégâts','square')}${btn('hp:adjust',`<i style="width:${100*S.hp/S.max}%"></i>`,'bar','aria-label="Ajuster les points de vie"')}${icon('hp:heal','plus','Recevoir des soins','square')}</div>
 <div class="spread meta">${btn('hp:temp',ic('shield',16)+'PV temporaires <b>'+S.temp+'</b>','text')}${btn('state',ic('flame',16)+esc(S.states.concat(S.status||[]).join(', ')||'Aucun état'),'text')}</div></section>`
}
function metrics(){return panel([['shield',D.ac,'Armure','armor'],['zap',sign(D.init),'Initiative','initiative'],['boot',dist(S.speed),'Vitesse','profile'],['crest',sign(D.p),'Maîtrise','proficiency']].map(([i,v,k,a])=>btn(a,ic(i,29,'gold')+`<strong>${v}</strong><span>${k}</span>`,'metric')).join(''),'metrics')}
function diamonds(idx=0){
 return `<span class="gems" aria-hidden="true">${Array.from({length:D.max[idx]},(_,i)=>`<i class="${i<S.slots[idx]?'full':''}"></i>`).join('')}</span>`
}
function focusWarning(){
 return (S.con?`<div class="statusbar">${ic('spark')}<div class="grow">Concentration · ${esc(S.con)}${S.pending.length?sub('Sauvegarde de Constitution · DD '+S.pending[0]):''}</div>${S.pending.length?btn('conTest','Sauvegarde','primary'):btn('break','Arrêter')}</div>`:'')+
 (!S.hp?panel(head('heart',S.death[1]>=3?'Décès':S.death[0]>=3?'Stabilisé':'Sauvegardes contre la mort')+
 group(['Succès','Échecs'].map((t,j)=>btn('death:'+j,t+' '+[1,2,3].map(n=>S.death[j]>=n?'●':'○').join(' '),'',disabled(S.death.some(v=>v>=3)))).join(''))+btn('deathRoll','Saisir le d20','block',disabled(S.death.some(v=>v>=3)))):'')
}
function resources(){
 return panel(head('spark','Ressources',icon('resources','sliders','Ajuster mes ressources','tiny'))+
 D.max.map((n,i)=>n?line('Sorts de niveau '+(i+1),diamonds(i)+`<b>${S.slots[i]}/${n}</b>`,'book','resources'):'').join('')+
 line('Dés de vie',`<b>${S.hd}/${S.level} <small>d${lifeDie(S)}</small></b>`,'cube','short')+
 line('Inspiration',`<i class="switch ${S.inspired?'on':''}" role="switch" aria-checked="${S.inspired}"></i>`,'star','inspire')+S.extra.map((x,i)=>line(esc(x.name),'<b>'+x.charges+'/'+x.limit+'</b>','flame','power:'+i)).join(''),'resource')
}
function heroPage(){
 return `<section class="hero ${G.players[activePlayer]?.id==='sahelseyin'?'':'hero-generic'}"><div class="glow"></div><div class="dust">${Array.from({length:26},(_,j)=>`<i style="left:${j*47%100}%;top:${12+j*23%85}%;animation-delay:-${j%9}s"></i>`).join('')}</div>
 <div class="portraitText"><div class="row level">${btn('level',`<i></i>Niveau ${D.l}${ic('level',18)}`,'lvl','title="Progression et montée de niveau"')}</div>
 <div class="row name"><h1>${esc(S.name)}</h1>${icon('profile','edit','Modifier la fiche','tiny',18)}</div>
 <p>${[S.species,S.role,S.sub].map(esc).join(' <em>·</em> ')}</p>
 <div class="row rests">${btn('short',ic('tent')+'Repos court')}${btn('long',ic('moon')+'Repos long')}</div></div></section>
 ${focusWarning()}<div class="overview">${vitals()}${metrics()}</div>
 <div class="cols"><div class="stack">
 ${panel(head('crest','Caractéristiques',icon('stats','edit','Modifier les caractéristiques','tiny',18))+
 `<div class="abilities">${stats.map((s,i)=>btn('stat:'+i,`<span>${short[i]}</span><b>${sign(D.mod[i])}</b><small>${S.scores[i]}</small>`,'ability',`aria-label="${s} ${S.scores[i]} · Test ${sign(D.mod[i])}"`)).join('')}</div>`,'attributes')}
 ${panel(`<div class="tabs">${['Compétences','Sauvegardes','Aptitudes'].map((a,i)=>btn('body:'+i,a,bodyTab===i?'selected':'')).join('')}</div>`+bodySection())}
 </div><div class="stack">
 ${resources()}
 ${panel(head('user','Identité',icon('profile','edit','Modifier l’identité','tiny',18))+
 line('Historique',esc(S.bg))+line('Alignement',esc(S.align))+line('Perception passive',D.passive,'','skill:12')+line('Bourse',esc(S.money[0])+' PO','coins','money')+btn('bio',ic('feather',18)+'Histoire et traits','block')+btn('shareMJ',ic('user',18)+'Exporter pour le MJ','block'))}
 ${panel(head('level','Progression')+line('Niveau '+S.level,S.level<20?btn('level','Monter de niveau','primary'):'Maximum')+line('Don du niveau 4',esc(S.feat||'À préciser'),'','settings'))}
 </div></div>`
}
function bodySection(){
 if(bodyTab===2)return featuresPanel();
 let save=bodyTab===1;
 return `<div class="skillRows">${(save?stats:skills).map((n,i)=>{let level=save?+S.saves[i]:S.skills[i];return btn((save?'sav:':'skill:')+i,`<i class="rank r${level}"></i><span>${n}</span>${save?'':`<small>${short[skillStat[i]]}</small>`}<b>${sign(save?D.sav[i]:D.bon[i])}</b>`,'skill')}).join('')}</div>`+
 `<div class="row legend"><i class="rank r1"></i>Maîtrise ${save?'':'<i class="rank r2"></i>Expertise'}${btn(save?'stats':'skills',ic('sliders',16)+'Ajuster','text')}</div>`
}
function featuresPanel(){
 let list=isRogue(S)?[['Attaque sournoise','Ajoute '+D.sneak+'d6 une fois par tour sur une touche admissible à distance ou avec finesse. Avantage, ou un allié en état d’agir au contact de la cible sans désavantage pour toi.'],['Ruse','Utilise ton action bonus pour te cacher, te désengager ou foncer.'],...(isArcane(S)?[['Main du mage','Ta main peut être invisible et contrôlée en action bonus. Elle peut manipuler les outils de voleur à distance.']]:[]),...(rogueDodge(S)?[['Esquive instinctive','En réaction à une attaque qui te touche, tu peux réduire de moitié les dégâts si tu vois l’attaquant.']]:[])]:[classGuide(S)];
 if(isRogue(S)&&S.steady)list.push(['Visée appliquée','Si tu n’as pas bougé, utilise ton action bonus pour avoir l’avantage à ta prochaine attaque du tour. Ta vitesse passe à zéro pour ce tour.']);
 if(S.master)list.push(['Bottes d’arme',S.ma.map((m,i)=>m?weaponKinds[i]+' · '+masteries[m]:'').filter(Boolean).join(' / ')]);
 if(isRogue(S)&&S.strike)list.push(['Frappe rusée','Échange des dés de sournoise contre un effet. DD '+D.dc+'.']);
 if(isRogue(S)&&S.level>=7)list.push(['Esquive totale','Contre un effet qui permet de diviser les dégâts par deux sur sauvegarde de Dextérité, un succès annule les dégâts et un échec les divise par deux.']);
 if(talent())list.push(['Talent fiable','Sur un test avec maîtrise, traite un d20 inférieur à 10 comme un 10.']);
 if(isArcane(S)&&D.l>=9)list.push(['Embuscade magique','Si tu es '+(S.ed==='2024'?'invisible':'caché de ta cible')+' au lancement, ta cible a le désavantage à ses sauvegardes contre le sort pendant ce tour.']);
 if(isArcane(S)&&D.l>=13)list.push(['Escroc polyvalent',S.ed==='2024'?'Ton croche-pied peut viser aussi une créature à 1,50 m de la Main du mage.':'La Main du mage peut distraire un ennemi à proximité. Vérifie le coût avec ton MJ.']);
 if(isRogue(S)&&D.l>=14&&S.ed==='2014')list.push(['Sens aveugle','Si tu entends, repère la position des créatures invisibles ou cachées dans un rayon de 3 m.']);
 if(isRogue(S)&&D.l>=15)list.push(['Esprit fuyant','Maîtrise des sauvegardes de Sagesse'+(S.ed==='2024'?' et de Charisme':'')+'.']);
 if(isArcane(S)&&D.l>=17)list.push(['Voleur de sorts','Réaction quand tu es visé par un sort ou pris dans sa zone. La cible tente une sauvegarde contre ton DD pour éviter le vol. Vérifie le niveau du sort avec ton MJ.']);
 if(isRogue(S)&&D.l>=18)list.push(['Insaisissable','Tant que tu peux agir, les attaques contre toi ne bénéficient pas de l’avantage.']);
 if(isRogue(S)&&D.l>=20)list.push(['Coup de chance',S.ed==='2024'?'Une fois par repos court ou long, remplace un test de d20 raté par un résultat de 20.':'Une fois par repos, transforme une attaque ratée en touche ou un test de caractéristique raté en résultat de 20 au dé.']);
 list.push(['Traits et langues',S.traits+' '+S.languages],['Don du niveau 4',S.feat||'À confirmer avec ton MJ.'],['Règles de la table',S.rules||'Aucune note supplémentaire.']);
 return list.map(([title,t])=>`<details><summary>${title}</summary><p>${esc(t)}</p></details>`).join('')+S.extra.map((x,i)=>line(esc(x.name)+sub(esc(x.desc)),tag(x.charges+'/'+x.limit),'spark','power:'+i)).join('')+S.levelLog.map(entry=>line(esc(entry))).join('')+btn('power:new',ic('plus')+'Ajouter une capacité','block')
}
function talent(){return isRogue(S)&&S.level>=(S.ed==='2024'?7:11)}

function editProfile(){
 let keys=['name','player','species','role','sub','bg','align','trait','languages','feat'];
 modal('Fiche de personnage',group(keys.map((k,i)=>input(k,['Nom','Joueur','Espèce','Classe','Sous-classe','Historique','Alignement','Personnalité','Langues et codes','Don(s)'][i],S[k],i===0?'required pattern=".*\\S.*"':'')).join(''))+group(num('speed','Vitesse en m',S.speed,0,120,0.1)+num('max','PV maximum',S.max,1))+
 area('traits','Traits et origines',S.traits)+area('bio','Histoire',S.bio,5),'Enregistrer',f=>update('Fiche mise à jour',()=>{if(normalized(S.role)!==normalized(f.role)||normalized(S.sub)!==normalized(f.sub)){const previous=maxSlots(S);S.slotCaps=Array.from({length:9},(_,i)=>previous[i]||0);S.slots=Array.from({length:9},(_,i)=>S.slots[i]||0);Object.assign(S,classDefaults(f.role));S.steady=normalized(f.role)==='roublard'&&S.level>=3;S.strike=normalized(f.role)==='roublard'&&S.level>=5;}Object.assign(S,f);S.hp=Math.min(S.hp,S.max)}),true)
}
function editStats(){
 modal('Caractéristiques',stats.map((s,i)=>`<div class="row even">${num('s'+i,s,S.scores[i],1,30)}${check('v'+i,'Sauvegarde maîtrisée',S.saves[i])}</div>`).join('')+hint('Les bonus sont recalculés. Les ajustements définis dans les réglages restent actifs. Vérifie les PV maximum si tu changes la Constitution.'),'Enregistrer',f=>update('Caractéristiques enregistrées',()=>{S.scores=stats.map((_,i)=>f['s'+i]);S.saves=stats.map((_,i)=>f['v'+i])}))
}
function editSkills(){
 modal('Compétences',hint('Ajuste la maîtrise puis ajoute le bonus ou malus de ta table. Représentation utilise −1 pour conserver la valeur de ta fiche.')+skills.map((n,i)=>`<div class="skillAdjust">${sel('rank'+i,n,['Sans maîtrise','Maîtrise','Expertise'],S.skills[i])}${num('a'+i,'Ajustement',S.adj[i],-99,99)}</div>`).join(''),'Enregistrer',f=>update('Compétences enregistrées',()=>{S.skills=skills.map((_,i)=>f['rank'+i]);S.adj=skills.map((_,i)=>f['a'+i])}))
}
function roll(title,bonus,minimum=false,dc=0,done=null){
 let desc=minimum?'Talent fiable actif sur ce test. Un résultat inférieur à 10 devient 10.':'Avec avantage ou désavantage, saisis le dé retenu.';
 modal(esc(title),hint(desc)+num('d','Résultat de ton d20', '',1,20)+`<div class="result" id="calc">d20 ${sign(bonus)}${dc?' · DD '+dc:''}</div>`,done?'Valider':'Terminer',f=>{if(done)done(f.d+bonus>=dc);else closeModal()});
 const elem=$('[name=d]');elem.addEventListener('input',()=>{let n=elem.valueAsNumber;if(minimum)n=Math.max(10,n);$('#calc').textContent=elem.checkValidity()?n+' '+sign(bonus)+' = '+(n+bonus)+(dc?(n+bonus>=dc?' · Réussite':' · Échec'):''):'d20 '+sign(bonus)});elem.focus()
}
function adjustRes(){
 modal('Mes ressources',group(D.max.map((m,i)=>m?num('slot'+i,'Sorts niv. '+(i+1)+' / '+m,S.slots[i],0,m):'').join('')+num('hd','Dés de vie / '+D.l,S.hd,0,D.l))+
 check('inspired','Inspiration disponible',S.inspired)+input('con','Concentration en cours',S.con)+btn('power:new',ic('plus')+'Ajouter une capacité à usages','block'),'Enregistrer',f=>update('Ressources ajustées',()=>{S.slots=D.max.map((m,i)=>m?f['slot'+i]:0);S.hd=f.hd;S.inspired=f.inspired;if(S.con!==f.con)S.pending=[];S.con=f.con}))
}
function emptyPower(){return {id:uid(),name:'',desc:'',limit:1,charges:1,renew:2}}
function power(id){
 const x=S.extra[id]||emptyPower();
 modal('Capacité',input('name','Nom',x.name,'required')+area('desc','Effet',x.desc)+group(num('charges','Restants',x.charges)+num('limit','Maximum',x.limit,1))+sel('renew','Récupération',['Manuelle','Repos court ou long','Repos long'],x.renew)+(S.extra[id]?group(btn('consumePower:'+id,'Utiliser une fois','',disabled(!x.charges))+btn('remove:extra:'+id,'Supprimer','danger')):''),'Enregistrer',f=>{if(f.charges>f.limit)return err('Vérifie le nombre d’utilisations.');update('Capacité enregistrée',()=>{Object.assign(x,f);if(!S.extra[id])S.extra.push(x)})})
}
function hpModal(mode){
 if(mode==='adjust')return modal('Points de vie',group(num('hp','PV actuels',S.hp,0,S.max)+num('max','Maximum',S.max,1))+num('temp','PV temporaires',S.temp)+group(btn('hp:hit','Dégâts','danger')+btn('hp:heal','Soins')),'Mettre à jour',f=>update('Points de vie ajustés',()=>{Object.assign(S,f);S.hp=Math.min(S.max,S.hp);if(S.hp)S.death=[0,0];else{S.con='';S.pending=[]}}));
 let hit=mode==='hit',temp=mode==='temp',label=hit?'Dégâts':temp?'PV temporaires':'Soins';
 modal(label,line('Vitalité',S.hp+' / '+S.max)+(hit&&S.temp?hint(S.temp+' PV temporaires seront déduits en priorité.'):'')+
 num('n',temp?'Nouveau total':'Montant',temp?S.temp:'',temp?0:1)+
 `<div class="row presets">${[1,5,10,15,20].map(n=>btn('amount:'+n,n)).join('')}</div>`+
 (hit&&rogueDodge(S)?check('halve','Esquive instinctive · demi-dégâts',false,disabled(S.fight.used[2]&&S.fight.turn))+hint(S.fight.turn&&S.fight.used[2]?'Réaction déjà utilisée.':'Uniquement si une attaque te touche et que tu vois l’attaquant. Utilise ta réaction.'):'')+
 (temp?hint('Les PV temporaires se remplacent, ils ne s’additionnent pas.'):'')+`<div class="result" id="project">${S.hp} / ${S.max} PV</div>`,hit?'Appliquer les dégâts':temp?'Enregistrer':'Appliquer les soins',f=>{
 const msg=label+' · '+(f.halve?Math.floor(f.n/2):f.n)+(f.halve?' (esquive)':'');
 update(msg,()=>changeHp(S,mode,f.n,f.halve),true);if(hit&&S.pending.length)conCheck()
 });
 const el=$('[name=n]');$('#form').addEventListener('input',()=>{let clone=JSON.parse(JSON.stringify(S));changeHp(clone,mode,Number(el.value)||0,$('[name=halve]')?.checked);$('#project').textContent=clone.hp+' / '+S.max+' PV'+(clone.temp?'  + '+clone.temp+' temp.':'')});el.focus()
}
function conCheck(){if(!S.pending.length)return;modal('Concentration · '+esc(S.con),line('Sauvegarde de Constitution',sign(D.sav[2]))+line('DD',S.pending[0])+hint('Lance ton dé à la table et indique le verdict.')+group(btn('conVerdict:yes','Réussite','primary')+btn('conVerdict:no','Échec','danger')))}

function changeDeath(ok){
 let j=ok?0:1;S.death[j]=Math.min(3,S.death[j]+1);if(S.death[j]===3)S.death[1-j]=0
}
function editState(){
 modal('États et effets',group(conditions.map((v,i)=>check('st'+i,v,S.states.includes(v))).join(''))+input('status','Autre effet ou durée',S.status)+hint('Les états sont des rappels. Leur effet dépend des circonstances de la partie.'),'Enregistrer',f=>update('États mis à jour',()=>{S.states=conditions.filter((v,i)=>f['st'+i]);S.status=f.status;if(S.states.some(x=>['Étourdi','Inconscient','Neutralisé','Paralysé','Pétrifié'].includes(x))){S.pending=[];S.con=''}},true))
}
function restModal(long){
 const allowed=S.hp>0,statement=S.fight.turn?hint('Le repos mettra fin au combat en cours.'):'';
 let inner=line('Points de vie',S.hp+' / '+S.max,'heart')+line('Dés de vie',S.hd+' / '+S.level+' d'+lifeDie(S),'cube')+statement;
 if(!allowed)return modal('Repos',inner+hint('Il te faut au moins 1 PV pour commencer le repos. Vérifie tes points de vie avec ton MJ.'));
 if(long)inner+=hint('Récupère tous tes PV et tes emplacements de sorts, ainsi que '+(S.restAll?'tous tes dés de vie.':'jusqu’à '+Math.floor(S.level/2)+' dés de vie.')+' Les PV temporaires et la concentration prennent fin. Les charges liées au repos sont restaurées.');
 else inner+=hint('Saisis chaque d'+lifeDie(S)+' lancé, séparé par un espace. Ton bonus de Constitution ('+sign(D.mod[2])+') s’applique à chaque dé. Laisse vide pour te reposer sans utiliser de dé.')+(S.hd?input('rolls','Résultats des d'+lifeDie(S),'', 'placeholder="Ex. 5 3"')+'<div class="result" id="restTotal"></div>':hint('Tous tes dés sont dépensés.'))+hint(S.pactShort?'Tes emplacements configurés se rechargent au repos court.':'Tes sorts ne se rechargent pas lors du repos court.');
 const rolls=v=>v?.trim()?v.trim().split(/[ ,+]+/).map(Number):[];
 modal(long?'Repos long':'Repos court',inner,'Terminer le repos',f=>{let r=rolls(f.rolls);if(r.length>S.hd||r.some(n=>!Number.isInteger(n)||n<1||n>lifeDie(S)))return err('Entre au maximum '+S.hd+' résultats de 1 à '+lifeDie(S)+'.');update(long?'Repos long terminé':'Repos court terminé',()=>rest(S,long,r),false,true)});
 $('[name=rolls]')?.addEventListener('input',e=>{let r=rolls(e.target.value);$('#restTotal').textContent=r.length+' d'+lifeDie(S)+' · '+Math.min(S.max,S.hp+r.reduce((sum,n)=>sum+Math.max(0,(n||0)+D.mod[2]),0))+' / '+S.max+' PV'})
}
function settings(){
 modal('Réglages',`<div class="label">Grimoire V3 · Groupe</div>`+
 line('Données locales'+sub(persisted&&!lockSave?'Sauvegarde automatique sur cet appareil':'Copie de secours recommandée'),ic('shield'),'', 'storage')+
 group(btn('export','Sauvegarder ma fiche')+btn('shareMJ','Envoyer au MJ'))+group(btn('import','Importer')+btn('mechanics','Règles du personnage'))+btn('install',ic('book')+'Installation et mode hors connexion','block')+
 head('sliders','Règles de jeu')+sel('ed','Édition', [['table','Ma table · édition à confirmer'],['2014','D&D 5e (2014)'],['2024','D&D 5e (2024)']],S.ed)+
 hint('Édition 2024 confirmée. Tes traits, sorts et ajustements personnels sont conservés. Les options restent personnalisables avec ton MJ.')+
 check('master','Bottes d’arme',S.master)+(isRogue(S)?check('steady','Visée appliquée',S.steady)+check('strike','Frappe rusée',S.strike):'')+check('restAll','Récupérer tous les dés au repos long',S.restAll)+
 group(weaponKinds.map((n,i)=>sel('ma'+i,n,masteries,S.ma[i])).join(''))+input('feat','Don du niveau 4',S.feat,'placeholder="À confirmer"')+
 area('rules','Notes et règles maison',S.rules)+
 head('crest','Ajustements')+group(num('initAdjust','Initiative',S.initAdjust,-99,99)+num('perf','Représentation',S.adj[15],-99,99)+num('defAdjust','Classe d’armure',S.defAdjust,-99,99)+num('spellAdjust','DD et attaque magique',S.spellAdjust,-99,99))+
 hint('Ces valeurs s’ajoutent aux bonus calculés. Mets 0 pour utiliser les valeurs de base. Les ajustements permettent de respecter les valeurs de ta fiche papier.')+check('anim','Animations immersives',S.anim),'Enregistrer',f=>update('Réglages enregistrés',()=>{
 for(let k of ['ed','master','steady','strike','restAll','feat','rules','initAdjust','defAdjust','spellAdjust','anim'])if(Object.hasOwn(f,k))S[k]=k==='ed'?String(f[k]):f[k];
 S.ma=weaponKinds.map((_,i)=>f['ma'+i]);S.adj[15]=f.perf
 }));
 $('[name=ed]').onchange=e=>{if(e.target.value==='table')return;for(let k of ['master','steady','strike','restAll'])if($('#form').elements[k])$('#form').elements[k].checked=e.target.value==='2024'}
}
function backup(){return downloadTransfer(false)}
function restore(){return importProfile('players',activePlayer)}
function mechanics(){
 const caps=maxSlots(S);
 modal('Règles du personnage',group(sel('hitDie','Dé de vie',[[6,'d6'],[8,'d8'],[10,'d10'],[12,'d12']],lifeDie(S))+sel('spellAbility','Caractéristique magique',stats,magicStat(S))+num('acOverride','CA exacte (facultatif)',S.acOverride??'',0,99,1,'')+num('attackLimit','Attaques par action (fiche)',S.attackLimit,1,6))+
 hint('La CA exacte remplace le calcul. Pour une classe autre que Filou arcanique, transcris les emplacements et capacités de la fiche papier.')+
 (isArcane(S)?check('autoSlots','Progression automatique Filou arcanique',S.slotCaps===null):'')+
 head('book','Emplacements maximum')+group(Array.from({length:9},(_,i)=>num('cap'+i,'Niveau '+(i+1),caps[i]||0,0,9)).join(''),3)+check('pactShort','Recharger ces emplacements au repos court',!!S.pactShort)+hint('Les emplacements actuels seront limités au nouveau maximum. Ajuste ensuite les emplacements restants dans Ressources.'),'Enregistrer',v=>update('Règles du personnage enregistrées',()=>{
 S.hitDie=v.hitDie;S.spellAbility=v.spellAbility;S.attackLimit=v.attackLimit;S.acOverride=v.acOverride===''?null:v.acOverride;S.pactShort=v.pactShort;
 S.slotCaps=v.autoSlots?null:Array.from({length:9},(_,i)=>v['cap'+i]);S.slots=maxSlots(S).map((n,i)=>Math.min(n,S.slots[i]||0))
 }))
}
function fightPage(){
 const f=S.fight,running=f.turn>0;
 const ctrl=running?`<div class="row">${btn('end','Terminer')}${btn('next','Tour suivant','primary')}</div>`:btn('start',ic('swords')+'Commencer','primary');
 let speed=D.speed,remaining=Math.max(0,speed-f.move);
 const actions=panel(head('swords',running?'Tour '+f.turn:'Mon tour')+
 group(titles.map((t,i)=>btn('act:'+i,ic(f.used[i]?'x':'check',17)+`<span>${t}${sub(f.used[i]?'Utilisée':'Disponible')}</span>`,'act '+(f.used[i]?'spent':''),disabled(!running))).join(''),3)+
 `<div class="line"><span class="grow">Déplacement${sub(fmt(remaining/1.5)+' cases disponibles')}</span>${icon('move:back','minus','Retirer une case','square')}<b>${dist(remaining)}</b>${icon('move:more','plus','Avancer d’une case','square')}</div><div class="track"><i style="width:${speed?100*remaining/speed:0}%"></i></div>`+
 (running&&S.attackLimit>1?line('Attaques de l’action',Math.min(S.attackLimit,f.attackCount||0)+' / '+S.attackLimit):'')+btn('movement','Ajuster le déplacement','text gold blocktxt')+(f.aim?hint('Visée appliquée : avantage sur ta prochaine attaque, vitesse 0.'):'')+
 (running&&f.vexUntil>=f.turn&&S.master?hint('Vex : avantage sur ta prochaine attaque contre la même cible, jusqu’à la fin de ton prochain tour après la touche.'):''));
 const sneak=isRogue(S)?panel(head('target','Attaque sournoise',tag(f.sneak?'Utilisée':D.sneak+'d6'))+
 `<div class="tactic-focus"><strong>+${D.sneak}d6</strong><span>Une fois par tour</span></div>`+
 hint('Arme de finesse ou à distance ; avantage, ou allié à 1,50 m de la cible capable d’agir et pas de désavantage. Même possible au tour d’un autre avec une réaction admissible.')+
 (running?btn('toggleSneak',f.sneak?'Rendre disponible':'Marquer utilisée','block'):'')+
 (S.strike?head('spark','Frappe rusée',tag('DD '+D.dc))+hint('Sur une sournoise réussie, retire les dés indiqués avant de les lancer. Choisis '+(D.l>=11?'jusqu’à deux effets différents':'un effet')+'.')+strikes.slice(1,D.l>=14?7:4).map((x,i)=>`<details class="tactic-detail"><summary>${esc(x.name)} <b>−${x.cost}d6</b></summary><p>${esc(x.desc(D,S))}</p></details>`).join(''):'')):'';
 const weapons=panel(head('target','Mes attaques',btn('go:3','Équiper','text gold'))+
 (D.weapons.map(w=>{const b=weapon(w,D),master=masteryFor(S,w);
 return btn('attack:'+w.id,art(w.img)+`<span class="grow"><b>${esc(w.name)}</b>${sub('Attaque '+sign(b.att)+(master?' · '+masteries[master]:'')+(w.usesArrows?' · '+(D.arrows?.q||0)+' flèches':''))}</span><span class="weapon-damage">${damageFormula(w,D)}<small>${esc(w.damage)}</small></span>`,'entry weapon-ref')}).join('')||hint('Équipe une arme dans ton inventaire.'))+btn('combatSpells',ic('book')+'Consulter mes sorts','block'));
 const combos=combatCombos(S,D);
 const tactics=(isRogue(S)||combos.length?panel(head('swords','Combinaisons')+ (combos.length?combos.map(c=>`<details class="combo"><summary>${art(c.img,c.spell)}<span class="grow"><b>${esc(c.title)}</b>${sub(esc(c.label))}</span>${ic('more',18)}</summary><div class="combo-body"><div class="combo-formula">${esc(c.formula)}</div><p>${esc(c.text)}</p><small>${esc(c.note)}</small></div></details>`).join(''):hint('Équipe tes armes ou ajoute tes sorts pour retrouver tes combinaisons.'))):'')+panel(head('spark','Capacités de '+esc(S.role))+hint(esc(classGuide(S)[1]))+S.extra.map((x,i)=>line(esc(x.name)+sub(esc(x.desc)),tag(x.charges+'/'+x.limit),'spark','power:'+i)).join('')+btn('power:new','Ajouter une capacité de la fiche','block'));
 const ruse=panel(head('zap','Actions et réactions')+
 [['dash','Foncer','Ajoute '+dist(S.speed)+' de déplacement'],['hide','Se cacher','Discrétion '+sign(D.bon[3])+' · DD 15 et conditions de dissimulation'],['out','Se désengager','Évite les attaques d’opportunité'],...(isRogue(S)&&S.steady?[['steady','Visée appliquée','Avantage si tu n’as pas bougé · vitesse 0']]:[])].map(([id,t,s])=>line(t+sub(s),tag(id==='steady'?'Bonus':isRogue(S)&&S.level>=2?'Action / bonus':'Action'),'','ruse:'+id)).join('')+
 (rogueDodge(S)?line('Esquive instinctive'+sub('Attaque visible · dégâts divisés par deux'),tag('Réaction'),'','dodge'):'')+(S.spells.filter(z=>z.act===2).map(z=>line(esc(z.name)+sub(esc(z.range)),tag('Réaction'),'','spell:'+z.id)).join('')));
 return heading('Combat',esc(S.name)+' · '+(S.ed==='2024'?'D&D 2024':S.ed==='2014'?'D&D 2014':'Règles maison')+(running?' · Tour '+f.turn:''),ctrl)+focusWarning()+`<div class="overview">${vitals()}${metrics()}</div><div class="cols"><div class="stack">${actions}${weapons}${sneak}</div><div class="stack">${tactics}${ruse}${panel(head('history','Dernières actions')+(f.log.length?f.log.slice(0,8).map(l=>line(esc(l))).join(''):hint('Le suivi des actions est facultatif.')))}</div></div>`
}
function startFight(){
 modal('Entrer en combat',line('Initiative',sign(D.init))+hint('Lance ton dé à la table. Le suivi des tours est facultatif : tes fiches restent consultables sans combat.'),'Commencer le tour 1',()=>update('Début du combat',()=>{S.fight=newFight();S.fight.turn=1},true))
}
function requireTurn(fn){if(!S.fight.turn)return startFight();fn()}
function useRuse(id){
 const f=S.fight,steady=id==='steady';
 const descriptions={dash:'Ajoute à ton déplacement la valeur de ta vitesse actuelle.',hide:'Test de Discrétion DD 15 si tu es fortement obscurci ou derrière un abri supérieur ou total, hors de la ligne de vue des ennemis. Le MJ confirme le résultat.',out:'Ton déplacement ne provoque pas d’attaque d’opportunité pour le reste du tour.',steady:'Avantage à ta prochaine attaque du tour. Nécessite de ne pas avoir bougé ; ta vitesse devient nulle jusqu’à la fin du tour.'};
 const opts=(steady?[1]:isRogue(S)&&S.level>=2?[1,0]:[0]).filter(n=>!f.used[n]),eligible=f.turn&&S.hp>0&&opts.length&&(!steady||(!f.move&&!f.fixed));
 const name={dash:'Foncer',hide:'Se cacher',out:'Se désengager',steady:'Visée appliquée'}[id];
 modal(name,hint(descriptions[id])+(id==='hide'?line('Discrétion',sign(D.bon[3])):'')+
 (eligible?sel('action','Utiliser',opts.map(n=>[n,titles[n]]),opts[0]):hint(f.turn?'Action indisponible pour le moment.':'Consultation libre · démarre le suivi pour consigner cette action.')),eligible?'Marquer utilisée':'',v=>update(name,()=>{f.used[v.action]=true;if(id==='dash'&&!f.fixed)f.extra+=S.speed;if(steady){f.aim=true;f.fixed=true}},true))
}
const strikes=[null,
 {name:'Poison',cost:1,desc:d=>'Nécessaire d’empoisonneur sur toi. Sauvegarde de Constitution DD '+d.dc+' ; échec : empoisonné pendant 1 minute. Nouveau jet à la fin de chaque tour de la cible.'},
 {name:'Croche-pied',cost:1,desc:d=>'Cible de taille G ou inférieure. Sauvegarde de Dextérité DD '+d.dc+' ; échec : à terre.'},
 {name:'Retrait',cost:1,desc:(d,s)=>'Après les dégâts, déplacement jusqu’à la moitié de ta vitesse actuelle ('+dist(d.speed/2)+') sans attaque d’opportunité.'},
 {name:'Hébétement',cost:2,desc:d=>'Sauvegarde de Constitution DD '+d.dc+' ; échec : au prochain tour, la cible peut seulement se déplacer, prendre une action ou une action bonus.'},
 {name:'Inconscience',cost:6,desc:d=>'Sauvegarde de Constitution DD '+d.dc+' ; échec : inconscient 1 minute, jusqu’à subir des dégâts ou réussir une nouvelle sauvegarde en fin de tour.'},
 {name:'Aveuglement',cost:3,desc:d=>'Sauvegarde de Dextérité DD '+d.dc+' ; échec : aveuglé jusqu’à la fin de son prochain tour.'}
];
function attack(id){
 const w=S.items.find(i=>i.id===id);if(!w)return;
 const f=S.fight,m=masteryFor(S,w),off=!!(f.turn&&!regularAttackAvailable(f,S)&&canAttack(w,f,m,S)),nick=off&&m===1;
 const b=weapon(w,D,off),can=isRogue(S)&&w.sneak&&!f.sneak,usable=f.turn&&S.hp>0&&canAttack(w,f,m,S)&&(!w.usesArrows||D.arrows?.q);
 const choices=strikes.map((x,i)=>[i,x?x.name+' · −'+x.cost+'d6':'Aucun effet']).filter(([i])=>i<4||S.level>=14);
 modal(esc(w.name),`<div class="row profileArt">${art(w.img)}<div class="grow">${esc(w.damage)}${sub(esc(w.desc))}</div></div>`+
 group(`<div class="tactic-stat"><small>Bonus d’attaque</small><strong>${sign(b.att)}</strong></div><div class="tactic-stat"><small>Dégâts normaux</small><strong>${damageFormula(w,D,{off})}</strong></div>`)+
 (isRogue(S)&&w.sneak?line('Avec sournoise',`<b class="violet">${damageFormula(w,D,{off,sneak:D.sneak})}</b>`):isRogue(S)?hint('Cette arme n’est pas compatible avec l’attaque sournoise.'):'')+
 line('Coup critique',damageFormula(w,D,{off,critical:true}))+ (m===1?hint('Nick : l’attaque supplémentaire d’une autre arme légère peut faire partie de ton action Attaquer. Une seule attaque supplémentaire par tour.'):'')+
 (m===2?hint('Vex : si tu touches et infliges des dégâts, avantage à ta prochaine attaque contre cette cible avant la fin de ton prochain tour.'):'')+
 (f.aim?hint('Visée appliquée : avantage sur ce jet.'):'')+
 (off?hint(nick?'Attaque supplémentaire Nick : action bonus conservée.':'Attaque supplémentaire : utilise ton action bonus.'):'')+
 (usable?head('history','Suivi facultatif')+sel('hit','Résultat à la table',['Touché','Manqué','Coup critique'])+
 (can?sel('sneak','Sournoise',['Non / désavantage','Avantage','Allié à proximité, sans désavantage'],f.aim?1:0):'')+
 (can&&S.strike?'<div id="strikeBlock">'+sel('strike','Frappe rusée',choices)+(S.level>=11?sel('strike2','Deuxième effet',choices):'')+'</div>':'')+
 (m===2?check('vexDamage','La cible a subi des dégâts',true):'')+
 (f.vexUntil>=f.turn&&f.turn?check('sameTarget','J’ai utilisé l’avantage Vex sur la même cible'):'')+
 '<div class="result" id="dmgRoll"></div>':hint(!f.turn?'Tu peux consulter ces valeurs sans commencer un combat.':'Attaque indisponible pour le suivi actuel. Les valeurs restent consultables.')),
 usable?'Consigner sans saisir de dé':'',v=>{
 const e=calc();
 if(e.sneak&&v.strike2&&v.strike===v.strike2)return err('Choisis deux effets distincts.');
 if(e.count<0)return err('Tu ne disposes pas d’assez de dés de sournoise.');
 update(w.name+' · '+(v.hit===1?'manqué':e.formula)+(e.sneak?' · sournoise':'')+(e.sneak?[v.strike,v.strike2].filter(Boolean).map(i=>' · '+strikes[i].name).join(''):''),()=>{
 if(off){if(!nick)f.used[1]=true;f.extraLightUsed=true;f.light=false}else{f.used[0]=true;f.attackCount=(f.attackCount||0)+1;if(w.light??[0,2].includes(w.kind)){f.light=true;f.firstWeapon=w.id}}
 f.aim=false;if(v.sameTarget)f.vexUntil=0;
 if(m===2&&v.hit!==1&&v.vexDamage)f.vexUntil=f.turn+1;
 if(w.usesArrows)qty(D.arrows,D.arrows.q-1);if(e.sneak)f.sneak=true
 },true)
 });
 if(!usable)return;
 const form=$('#form').elements;
 function calc(){
 const hit=+form.hit.value,sneak=hit!==1&&can&&+form.sneak?.value>0;
 const count=sneak?D.sneak-(strikes[form.strike?.value]?.cost||0)-(strikes[form.strike2?.value]?.cost||0):0;
 return {sneak,count,formula:damageFormula(w,D,{off,sneak:Math.max(0,count),critical:hit===2})}
 }
 function refresh(){const e=calc();if($('#strikeBlock'))$('#strikeBlock').hidden=!e.sneak;$('#dmgRoll').textContent=+form.hit.value===1?'Attaque manquée':e.count<0?'Pas assez de dés de sournoise':'Dés à lancer · '+e.formula}
 $('#form').oninput=refresh;refresh()
}
function spellsPage(){
 return heading('Grimoire',stats[magicStat(S)]+' · DD '+D.dd+' · Attaque magique '+sign(D.magic),btn('spellEdit:new',ic('plus')+'Ajouter','primary'))+focusWarning()+
 panel(head('gem','Emplacements',icon('resources','sliders','Ajuster les emplacements'))+D.max.map((m,i)=>m?line('Niveau '+(i+1),diamonds(i)+`<b>${S.slots[i]} / ${m}</b>`,'','resources'):'').join(''))+
 (S.ed==='2014'&&D.l<8&&['fog','fall'].every(id=>S.spells.some(x=>x.id===id))?hint('À vérifier avec le MJ pour 2014. Nappe de brouillard et Feuille morte sont toutes deux hors enchantement et illusion. À ce niveau, le filou arcanique n’a en principe qu’un choix libre. Tes deux sorts restent disponibles.'):'')+
 Array.from({length:10},(_,i)=>i).map(level=>{let list=S.spells.filter(x=>x.level===level);return list.length?`<section>${head(level?'book':'spark',level?'Niveau '+level:'Sorts mineurs',tag(level?list.length+(list.length===1?' sort':' sorts'):'À volonté'))}<div class="collection">${list.map(spellCard).join('')}</div></section>`:''}).join('')+(S.spells.length?'':hint('Ajoute un sort pour remplir ton grimoire.'))
}
function spellCard(z){return btn('spell:'+z.id,art(z.img,true)+`<span class="grow">${esc(z.name)}${sub(titles[z.act]+' · '+esc(z.range)+(z.conc?' · Concentration':''))}</span>`,'entry tile')}
function cast(id){
 let z=S.spells.find(x=>x.id===id),f=S.fight;
 const choices=D.max.map((n,i)=>[i+1,'Niveau '+(i+1)+' · '+S.slots[i]+(S.slots[i]===1?' disponible':' disponibles')]).filter(([n])=>n>=z.level&&S.slots[n-1]>0);
 let costs=[z.act];if(z.id==='hand'&&S.ed==='2024'&&isArcane(S))costs.push(1);
 if(f.turn)costs=costs.filter(i=>!f.used[i]);
 const msg=!S.hp?'Tu es à 0 PV.':z.level&&!choices.length?'Tu n’as plus d’emplacement compatible.':!costs.length?'Cette action a déjà été utilisée.':S.ed==='2024'&&f.turn&&z.level&&f.cast?'Un emplacement a déjà été dépensé pendant ton tour. Si tu réagis au tour de quelqu’un d’autre, indique-le ci-dessous.':'';
 const react=!!(f.turn&&z.act===2),block=msg&&!(react&&msg.startsWith('Un emplacement'));
 modal(esc(z.name),`<div class="row profileArt">${art(z.img,true)}<div>${z.level?'Niveau '+z.level:'Sort mineur'}${sub(titles[z.act]+' · '+esc(z.range))}${sub(esc(z.duration)+(z.conc?' · Concentration':''))}</div>${icon('spellEdit:'+id,'edit','Modifier le sort')}</div>`+line('Composantes',esc(z.components))+`<p class="pre">${esc(z.desc)}</p>`+
 (z.id==='mind'?line('Dégâts psychiques',(D.l>=17?4:D.l>=11?3:2)+'d6'):'')+line('DD des sorts',D.dd)+
 (z.level&&choices.length?sel('slot','Emplacement à dépenser',choices,choices[0][0]):'')+(costs.length>1?sel('cost','Incantation',costs.map(i=>[i,titles[i]])):'')+
 (z.conc&&S.con?hint('Remplacera ta concentration sur '+esc(S.con)+'.'):'')+(msg?hint(msg):'')+(react?check('outside','Réaction pendant un autre tour',true):''),block?'':'Lancer le sort',v=>{
 if(z.level&&f.turn&&f.cast&&S.ed==='2024'&&!v.outside)return err('Tu as déjà dépensé un emplacement ce tour.');
 update('Sort lancé · '+z.name,()=>{if(z.level)S.slots[v.slot-1]--;if(z.conc){S.con=z.name;S.pending=[]}if(f.turn){f.used[v.cost??costs[0]]=true;if(z.level&&!v.outside)f.cast=true;}},true,true)
 })
}
function spellEdit(id){
 let i=S.spells.findIndex(x=>x.id===id),z=S.spells[i]||spell(uid(),'',7,1,0,'','','','');
 modal('Fiche de sort',input('name','Nom du sort',z.name,'required')+group(sel('level','Niveau',['Mineur','1','2','3','4','5','6','7','8','9'],z.level)+sel('act','Temps',titles,z.act)+input('range','Portée',z.range)+input('duration','Durée',z.duration))+
 input('components','Composantes',z.components)+sel('img','Illustration',['Main','Lame','Papillon','Cœur','Masque','Brume','Plume','Livre','Cristal'],z.img)+check('conc','Concentration',z.conc)+area('desc','Effets et conditions',z.desc,5)+(i>=0?btn('remove:spells:'+i,'Supprimer le sort','danger block'):''),'Enregistrer',v=>update('Grimoire mis à jour',()=>{Object.assign(z,v);if(i<0)S.spells.push(z)}))
}

function filters(names){
 return `<div class="filterrow"><label class="search">${ic('search',20)}<input type="search" id="search" value="${esc(search)}" aria-label="Rechercher" placeholder="Rechercher…"></label><div class="tabs filters">${['Tout',...names].map((n,i)=>btn('filter:'+(i-1),n,i-1===tabFilter?'selected':'')).join('')}</div></div>`
}
function matchText(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function bagPage(){
 const objects=S.items.filter(x=>x.q),kg=objects.reduce((a,i)=>a+i.q*i.weight,0),missing=objects.filter(i=>!i.weighed).length;
 return heading('Inventaire','Équipement de '+esc(S.name),btn('itemEdit:new',ic('plus')+'Ajouter','primary'))+
 `<div class="summary">${btn('money',art(12)+`<span>${S.money[0]} PO${sub('Bourse')}</span>`,'tile')}
 ${btn('weight',ic('bag',28,'gold')+`<span>${missing===objects.length?'À préciser':fmt(kg)+' kg'}${sub(missing?'Poids · '+missing+' à peser':'Poids total')}</span>`,'tile')}
 ${btn('attune',ic('gem',28,'violet')+`<span>${objects.filter(x=>x.attuned).length} / 3${sub('Harmonisation')}</span>`,'tile')}</div>`+
 filters(['Équipés','Armes','Consommables','Autres'])+'<div id="results" class="collection">'+bagList()+'</div>'
}
function bagList(){
 return S.items.filter(i=>[true,i.worn,i.cat===0,i.cat===4,i.cat!==0&&i.cat!==4][tabFilter+1]&&matchText(i.name+' '+i.desc).includes(matchText(search))).map(i=>btn('item:'+i.id,
 art(i.img)+`<span class="grow">${esc(i.name)}${sub(cats[i.cat]+(i.worn?' · Équipé':'')+(i.attuned?' · Lié':'')+(i.limit?' · '+i.charges+'/'+i.limit:''))}</span>${tag('× '+i.q)}`,'entry tile')).join('')||hint('Aucun objet trouvé.')
}
function money(){
 modal('Ma bourse',`<div class="row profileArt">${art(12)}<div class="grow">${S.money[0]} pièces d’or${sub('Dans ta bourse')}</div></div>`+
 group(num('amt','Mouvement en PO',0,0,9999999)+sel('sense','Opération',['Recevoir','Dépenser']))+head('coins','Soldes')+group(['Or','Argent','Cuivre','Platine','Électrum'].map((m,i)=>num('m'+i,m,S.money[i],0,99999999)).join('')),'Valider',v=>{
 let total=v.m0+(v.sense?-v.amt:v.amt);if(total<0||total>99999999)return err('Vérifie le montant et tes pièces disponibles.');
 update('Bourse · '+total+' PO',()=>S.money=[total,v.m1,v.m2,v.m3,v.m4])
 })
}
function showItem(id){
 let i=S.items.find(x=>x.id===id),b=weapon(i,D);
 let atk=i.cat===0?line('Attaque',sign(b.att))+line('Dégâts',i.die+' '+sign(b.dmg)+' · '+esc(i.damage))+(S.master&&S.ma[i.kind]?line('Botte d’arme',masteries[S.ma[i.kind]]):''):'';
 modal(esc(i.name),`<div class="row profileArt">${art(i.img)}<div class="grow">${cats[i.cat]}${sub(i.weighed?fmt(i.weight)+' kg par unité':'Poids à préciser')}</div>${icon('itemEdit:'+id,'edit','Modifier l’objet')}</div>`+atk+
 (i.cat===1?line('Armure',i.base+' + Dex'): '')+(i.def?line('Bonus de CA',sign(i.def)):'')+
 (i.desc?`<p class="pre">${esc(i.desc)}</p>`:'')+`<div class="line"><span class="grow">Quantité</span>${icon('qty:'+id+':minus','minus','Retirer un exemplaire','square')}<b>${i.q}</b>${icon('qty:'+id+':plus','plus','Ajouter un exemplaire','square')}</div>`+
 (i.limit?line('Charges · '+i.charges+'/'+i.limit,btn('charge:'+id,'Utiliser une charge','',disabled(!i.charges||!i.q))):'')+
 (i.cat===4?btn('consume:'+id,ic('spark')+'Consommer','primary block',disabled(!i.q)):btn('equip:'+id,ic(i.worn?'minus':'plus')+(i.worn?'Retirer de l’équipement':'Équiper'),'block',disabled(!i.q)))+
 (i.cat===5||i.attuned?btn('bind:'+id,i.attuned?'Rompre le lien':'S’harmoniser','block',disabled(!i.q)):'')+
 (i.cat===0&&i.worn?btn('go:1',ic('swords')+'Combat','block'):'')+btn('itemEdit:'+id,'Modifier l’objet','text gold blocktxt'))
}
function equip(i,on){
 if(on&&i.cat===1)S.items.forEach(o=>{if(o.cat===1)o.worn=false});
 i.worn=on&&i.q>0
}
function qty(i,n){i.q=bound(n,0,99999);if(!i.q){i.worn=false;i.attuned=false}}
function editItem(id){
 const i=S.items.findIndex(x=>x.id===id),o=S.items[i]||item(uid(),'',8,3,1);
 modal(i<0?'Nouvel objet':'Modifier l’objet',
 input('name','Nom',o.name,'required')+group(sel('cat','Type',cats,o.cat)+num('q','Quantité',o.q,0,99999)+
 sel('img','Visuel',['Dague','Dague magique','Arc court','Hachette','Cuir','Carquois','Flèches','Outils','Sac','Corde','Cheval','Potion','Or','Livre','Anneau','Poison'],o.img)+num('weight','Poids unitaire (kg)',o.weighed?o.weight:'',0,99999,0.001,''))+
 `<div id="itemArt">${art(o.img)}</div>`+check('worn','Équipé',o.worn)+
 `<div id="weaponOpts">${group(sel('kind','Arme',weaponKinds,o.kind)+sel('ability','Caractéristique',stats,o.ability)+num('mag','Bonus magique',o.mag,-20,20)+input('die','Dés de dégâts',o.die,'pattern="[1-9][0-9]?d[1-9][0-9]{0,2}" required title="Exemple 1d6"'))}${input('damage','Type de dégâts',o.damage)}${check('light','Arme légère',o.light??[0,2].includes(o.kind))+(isRogue(S)?check('sneak','Compatible avec la sournoise',o.sneak):'')+group(num('attOverride','Bonus d’attaque exact (facultatif)',o.attOverride??'',-99,99,1,'')+num('dmgOverride','Bonus de dégâts exact (facultatif)',o.dmgOverride??'',-99,99,1,''))}${check('usesArrows','Consomme une flèche',o.usesArrows)}</div>
 <div id="armorOpts">${num('base','CA de base avant Dextérité',o.base,0,40)}</div>
 <div id="potionOpts">${check('heal','Rend des PV à la consommation',o.heal)}</div>`+
 num('def','Bonus de CA si équipé',o.def,-20,20)+
 `<details ${o.limit?'open':''}><summary>Charges et récupération</summary>${group(num('charges','Restantes',o.charges)+num('limit','Maximum',o.limit))}${sel('renew','Recharge',['Manuelle','Repos court ou long','Repos long'],o.renew)}</details>`+area('desc','Effets et notes',o.desc)+
 (i>=0&&id!=='arrows'?btn('remove:items:'+i,'Supprimer l’objet','danger block'):''),'Enregistrer',f=>{
 if(f.charges>f.limit)return err('Vérifie les charges disponibles.');
 update('Inventaire mis à jour',()=>{Object.assign(o,f,{weight:f.weight||0,weighed:f.weight!=='',attOverride:f.attOverride===''?null:f.attOverride,dmgOverride:f.dmgOverride===''?null:f.dmgOverride});if(i<0)S.items.push(o);qty(o,o.q);equip(o,o.worn)})
 });
 let cat=$('[name=cat]'),img=$('[name=img]');img.onchange=()=>$('#itemArt').innerHTML=art(+img.value);
 function show(){$('#weaponOpts').hidden=cat.value!=='0';$('#armorOpts').hidden=cat.value!=='1';$('#potionOpts').hidden=cat.value!=='4'}
 cat.onchange=()=>{show();if(i===-1){img.value=[0,4,6,8,11,14,10][+cat.value];img.onchange();if(cat.value==='4')$('[name=heal]').checked=true}};show()
}
function blankNote(type=0){return {id:uid(),title:'',body:'',detail:'',where:'',date:'',type,phase:0,stamp:Date.now()}}
const phases=['En cours','Terminée','En pause','Abandonnée'];
function journalPage(){
 return heading('Journal de campagne',S.notes.length?S.notes.length+' entrée'+(S.notes.length>1?'s':''):'Carnet de '+esc(S.name),btn('write:new',ic('plus')+'Nouvelle fiche','primary'))+filters(['Notes','Quêtes','PNJ','Lieux'])+'<div id="results" class="collection">'+noteList()+'</div>'
}
function noteList(){
 return [...S.notes].filter(n=>(tabFilter<0||n.type===tabFilter)&&matchText([n.title,n.body,n.where,n.detail,n.date].join(' ')).includes(matchText(search))).sort((a,b)=>b.stamp-a.stamp).map(n=>btn('read:'+n.id,
 `<span class="row meta">${ic(noteIcons[n.type],20,'gold')}${noteTypes[n.type]}${n.type===1?tag(phases[n.phase]):''}<span class="end">${esc(n.date)}</span></span><strong>${esc(n.title)}</strong><span class="preview">${esc(n.body||n.detail||n.where)}</span>`,'tile note')).join('')||
 `<div class="empty">${art(7,true)}<h2>${search?'Aucune fiche trouvée':'Une page blanche'}</h2><p>${search?'Essaie un autre mot.':'Consigne un indice, une rencontre ou les événements de la partie.'}</p>${btn('write:new',ic('feather')+'Écrire dans le journal')}</div>`
}
const moreLabels=[['Séance','Lieu'],['Récompense','Objectif ou prochaine étape'],['Relation','Lieu de rencontre'],['Région','Personnages liés']];
function readNote(id){
 let n=S.notes.find(x=>x.id===id);
 modal(esc(n.title),line(noteTypes[n.type],esc(n.date),noteIcons[n.type])+(n.type===1?line('Statut',phases[n.phase]):'')+(n.detail?line(moreLabels[n.type][0],esc(n.detail)):'')+(n.where?line(moreLabels[n.type][1],esc(n.where)):'')+`<p class="pre">${esc(n.body)}</p>`+btn('write:'+id,ic('edit')+'Modifier','primary block'))
}
function writeNote(id){
 let i=S.notes.findIndex(n=>n.id===id),o=S.notes[i]||blankNote(Math.max(0,tabFilter));
 if(i<0)o.date=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
 modal(i<0?'Nouvelle fiche':'Modifier la fiche',group(sel('type','Catégorie',noteTypes,o.type)+input('date','Date',o.date,'type="date"'))+input('title','Titre ou nom',o.title,'required')+
 '<div id="phase">'+sel('phase','Avancement',phases,o.phase)+'</div>'+group(input('detail','Détail',o.detail)+input('where','Lieu',o.where))+area('body','Notes',o.body,7)+(i>=0?btn('remove:notes:'+i,'Supprimer la fiche','danger block'):''),'Enregistrer',f=>{
 if(!f.title.trim())return err('Choisis un titre.');update('Fiche enregistrée',()=>{Object.assign(o,f,{stamp:Date.now()});if(i<0)S.notes.push(o);tabFilter=-1;search=''})
 },true);
 function labels(){let t=+$('[name=type]').value;$('#phase').hidden=t!==1;['detail','where'].forEach((k,i)=>$('[name='+k+']').previousElementSibling.textContent=moreLabels[t][i])}labels();$('[name=type]').onchange=labels
}

function levelUp(){
 if(!isArcane(S)||S.slotCaps!==null)return manualLevel();
 const l=D.l+1,history=S.levelLog.map(x=>line(esc(x))).join('');
 if(l>20)return modal('Niveau 20',hint('Niveau maximum atteint.')+history);
 const ex=skills.map((s,i)=>[i,s]).filter(([i])=>S.skills[i]===1);
 const add=spellsAllowed[l]-spellsAllowed[l-1],newSlots=slotTable(l);
 const asi=[8,10,12,16,19].includes(l);
 const info=`<div class="result">Niveau ${l} · ${features(l,S.ed,S.strike)}</div>`+line('Maîtrise',sign(prof(l)),'crest')+line('Attaque sournoise',Math.ceil(l/2)+'d6','swords')+line('Emplacements',newSlots.filter(Boolean).map((x,i)=>'Niv. '+(i+1)+' × '+x).join(' · '),'book')+
 hint('Montée de niveau sur décision du MJ. Les ressources déjà dépensées restent décomptées.');
 modal('Progression',info+head('heart','Gain de vitalité')+
 num('roll','D8 physique ou valeur fixe de 5',5,1,8)+
 (asi?input('feat',l===19&&S.ed==='2024'?'Don épique retenu':'Don ou amélioration retenue','','placeholder="À préciser avec le MJ"')+hint('Ajuste les scores en fonction du choix validé. Vérifie les prérequis avec ton MJ.')+group(stats.map((s,i)=>num('sc'+i,s,S.scores[i],1,30)).join(''),3):'')+
 '<div class="result" id="levelPreview"></div>'+
 (l===6?head('crest','Expertise')+hint('Choisis deux compétences maîtrisées. Tu peux aussi les compléter plus tard dans ta fiche.')+group([0,1].map(n=>sel('ex'+n,'Expertise '+(n+1),[[-1,'À définir'],...ex,...(S.ed!=='2024'?[[18,'Outils de voleur']]:[])],-1)).join('')):'')+
 (add||l===10?head('book','Nouveaux sorts')+hint('Tu peux compléter les effets dans Sorts après validation. Vérifie les choix avec ton MJ.')+(add?group(input('name','Nom du sort')+sel('lvl','Niveau',newSlots.map((n,i)=>[i+1,'Niveau '+(i+1)]).filter(([lv])=>newSlots[lv-1]),1)):'')+(l===10?input('minor','Nouveau sort mineur'):''):'')+
 input('notes','Autres choix, dons ou exceptions')+check('accept','Mon MJ a validé le passage au niveau '+l,false,'required')+(history?'<details><summary>Niveaux précédents</summary>'+history+'</details>':''),'Passer au niveau '+l,v=>{
 if(l===6&&v.ex0!==-1&&v.ex0===v.ex1)return err('Choisis deux expertises différentes.');
 const arr=stats.map((s,i)=>v['sc'+i]??S.scores[i]);
 update('Niveau '+l+' atteint',()=>{
 gain(S,v.roll,arr);
 let choices=[features(l,S.ed,S.strike),v.feat,v.notes,v.minor,v.name];
 if(l===6)for(let k of [v.ex0,v.ex1]){if(k>=0&&k<18){S.skills[k]=2;choices.push(skills[k])}else if(k===18){S.traits+=' Expertise en outils de voleur.';choices.push('Outils de voleur')}else choices.push('Expertise à définir')}
 if(l===20||l===17)S.extra.push({...emptyPower(),name:l===20?'Coup de chance':'Voleur de sorts',renew:l===20?1:2});
 if(l===15){S.saves[4]=true;if(S.ed==='2024')S.saves[5]=true}
 if(v.name?.trim())S.spells.push(spell(uid(),v.name,7,v.lvl,0,'','','','À compléter avec le MJ.'));
 if(v.minor?.trim())S.spells.push(spell(uid(),v.minor,7,0,0,'','','','À compléter avec le MJ.'));
 S.levelLog.unshift('Niv. '+l+' · '+choices.filter(Boolean).join(' · '));
 },false,'level')
 });
 function preview(){let o=JSON.parse(JSON.stringify(S));gain(o,Number($('[name=roll]').value)||5,S.scores.map((n,i)=>Number($('[name=sc'+i+']')?.value)||n));$('#levelPreview').textContent='PV maximum · '+S.max+' à '+o.max}
 $('#form').oninput=preview;preview()
}
let cacheStatus='Préparation du mode hors connexion…';
function storageInfo(){
 modal('Sauvegarde locale',hint('Grimoire conserve les quatre profils et copies MJ dans ce navigateur. Aucune synchronisation automatique entre tes appareils. Si tu désinstalles l’application ou effaces les données du site, la sauvegarde peut être perdue.')+hint('Pour changer d’appareil, exporte ta fiche en JSON puis importe-la sur l’autre appareil.')+group(btn('export','Sauvegarder ma fiche')+btn('shareMJ','Envoyer au MJ'))+group(btn('import','Importer')+btn('mechanics','Règles du personnage'))+btn('install','Installer Grimoire','block'))
}
function installation(){
 modal('Installer Grimoire',head('book','Sur iPhone')+hint('Ouvre Grimoire dans Chrome, puis le menu Partager. Choisis « Ajouter à l’écran d’accueil ». Si besoin, ouvre le lien dans Safari. Lance ensuite l’icône une première fois avec une connexion.')+
 head('crest','Sur PC')+hint('Dans Chrome ou Edge, utilise l’option d’installation du site dans le menu du navigateur si elle est proposée.')+
 line('Mode hors connexion',esc(cacheStatus),'moon')+hint('Ouvre d’abord le lien en ligne. Vérifie ensuite le lancement en mode avion avant ta partie. Un accès privé peut nécessiter une nouvelle connexion. La sauvegarde reste propre à chaque navigateur et à chaque installation.')+
 btn('export','Exporter ma fiche','block'))
}
function action(key){
 if(groupAction(key))return;
 if(mode!=='player')return;
 const [a,k,j]=key.split(':'),f=S.fight,obj=S.items.find(x=>x.id===k),n=Number(k);
 switch(a){
 case 'go':return go(n);
 case 'refresh':return location.reload();
 case 'close':return closeModal();
 case 'undo':return undo();
 case 'history':return modal('Actions récentes',hint('Tu peux annuler les 25 dernières modifications de cette session, en commençant par la plus récente.')+(historyList.length?btn('undo',ic('history')+'Annuler la dernière action','primary block')+historyList.map(x=>line(esc(x.label))).join(''):hint('Aucune modification dans cette session.')));
 case 'settings':return settings();
 case 'mechanics':return mechanics();
 case 'shareMJ':return downloadTransfer(true);
 case 'install':return installation();
 case 'storage':return storageInfo();
 case 'export':return backup();
 case 'import':return restore();
 case 'level':return levelUp();
 case 'profile':return editProfile();
 case 'bio':return modal('Histoire et traits',line('Joueur',esc(S.player))+line('Personnalité',esc(S.trait))+`<p class="pre">${esc(S.bio)}</p>`+head('spark','Origines')+`<p class="pre">${esc(S.traits)}<br>${esc(S.languages)}</p>`+btn('profile','Modifier la fiche','block'));
 case 'stats':return editStats();
 case 'body':bodyTab=n;return render();
 case 'stat':return roll(stats[n],D.mod[n]);
 case 'sav':return roll('Sauvegarde de '+stats[n],D.sav[n]);
 case 'skill':return roll(skills[n],D.bon[n],!!S.skills[n]&&talent());
 case 'skills':return editSkills();
 case 'initiative':return roll('Initiative',D.init);
 case 'armor':return modal('Classe d’armure · '+D.ac,(S.acOverride!==null?line('CA reprise de la fiche papier',S.acOverride):line('Dextérité',sign(D.mod[1])))+S.items.filter(i=>i.worn&&(i.cat===1||i.def)).map(i=>line(esc(i.name),(i.cat===1?i.base:'')+(i.def?sign(i.def):''))).join('')+line('Ajustement',sign(S.defAdjust))+btn('go:3','Gérer mon équipement','block'));
 case 'proficiency':return modal('Maîtrise · '+sign(D.p),hint('Ce bonus est déjà inclus dans tes armes, compétences maîtrisées, jets de sauvegarde maîtrisés et sorts. Une expertise le double pour la compétence concernée.')+btn('skills','Modifier les compétences','block'));
 case 'hp':return hpModal(k);
 case 'amount':$('[name=n]').value=k;$('[name=n]').dispatchEvent(new Event('input',{bubbles:true}));return;
 case 'death':return update(n?'Échec':'Succès',()=>changeDeath(!n),true);
 case 'deathRoll':return modal('Sauvegarde contre la mort',num('d','Ton d20','',1,20),'Valider',v=>update('Sauvegarde contre la mort · '+v.d,()=>{if(v.d===20)changeHp(S,'heal',1);else{changeDeath(v.d>=10);if(v.d===1)changeDeath(false)}},true));
 case 'conTest':return conCheck();
 case 'conVerdict':return update(k==='yes'?'Concentration maintenue':'Concentration perdue',()=>{if(k==='yes')S.pending.shift();else{S.con='';S.pending=[]}},true);
 case 'break':return confirmDo('Fin de concentration',hint(esc(S.con)),'Interrompre le sort',()=>update('Concentration terminée',()=>{S.con='';S.pending=[]},true));
 case 'short':case 'long':return restModal(a==='long');
 case 'state':return editState();
 case 'resources':return adjustRes();
 case 'inspire':return update(S.inspired?'Inspiration dépensée':'Inspiration récupérée',()=>S.inspired=!S.inspired);
 case 'power':return power(k);
 case 'consumePower':return update('Capacité utilisée',()=>S.extra[n].charges--,true);
 case 'start':return startFight();
 case 'end':return confirmDo('Terminer le combat ?',hint('Les PV, les états, la concentration et les ressources sont conservés.'),'Terminer',()=>update('Combat terminé',()=>{let log=f.log;S.fight=newFight();S.fight.log=log}));
 case 'next':return update('Tour '+(f.turn+1),()=>{f.turn++;Object.assign(f,newTurn(),{attackCount:0,extraLightUsed:false})});
 case 'act':return update(titles[n]+(f.used[n]?' disponible':' utilisée'),()=>{f.used[n]=!f.used[n];if(n===0){f.light=false;f.attackCount=0;f.extraLightUsed=false;}if(!f.used[n]&&n===1)f.fixed=f.aim=false});
 case 'move':return requireTurn(()=>{let m=bound(f.move+(k==='more'?1.5:-1.5),0,D.speed);if(m===f.move)return note('Déplacement à sa limite');update('Parcours · '+dist(m),()=>f.move=m)});
 case 'movement':return requireTurn(()=>modal('Déplacement',num('m','Distance parcourue en m',f.move,0,D.speed,0.1)+hint('Vitesse disponible ce tour · '+dist(D.speed)+'. Pour avancer, touche + sur le suivi des cases.'),'Enregistrer',v=>update('Déplacement ajusté',()=>f.move=v.m)));
 case 'sneak':return modal('Attaque sournoise',hint('Une fois par tour avec une arme de finesse ou à distance. Tu dois avoir l’avantage ou viser un adversaire au contact d’un allié en état d’agir, sans désavantage. Les dégâts ajoutent '+D.sneak+'d6. Dans la fiche d’attaque, tu peux indiquer la condition remplie sans saisir de dé.')+(f.turn?btn('toggleSneak',f.sneak?'Rendre disponible':'Marquer utilisée','block'):''));
 case 'toggleSneak':return update('Sournoise ajustée',()=>f.sneak=!f.sneak);
 case 'strikeInfo':return modal('Frappe rusée',hint('Lors d’une attaque sournoise, renonce à des dés avant le jet de dégâts. DD '+D.dc+'.')+strikes.slice(1,D.l>=14?7:4).map(x=>line(esc(x.name)+sub(esc(x.desc(D,S))),tag('−'+x.cost+'d6'))).join(''));
 case 'ruse':return useRuse(k);
 case 'attack':return attack(k);
 case 'dodge':if(!rogueDodge(S))return;if(f.turn&&f.used[2])return note('Réaction déjà dépensée');hpModal('hit');$('[name=halve]').checked=true;return;
 case 'combatSpells':return modal('Lancer un sort',S.spells.map(spellCard).join('')+btn('go:2','Ouvrir le grimoire','block'));
 case 'spell':return cast(k);
 case 'spellEdit':return spellEdit(k);
 case 'money':return money();
 case 'filter':tabFilter=n;return render();
 case 'item':return showItem(k);
 case 'itemEdit':return editItem(k);
 case 'weight':return modal('Poids porté',hint('Renseigne le poids unitaire de tes objets. Les poids inconnus sont exclus du total.')+S.items.map(i=>line(esc(i.name),i.weighed?fmt(i.weight*i.q)+' kg':'À préciser','','itemEdit:'+i.id)).join(''));
 case 'attune':return modal('Harmonisation',hint('Ouvre un objet magique dans le sac pour t’y harmoniser. Trois liens sont possibles simultanément.')+(S.items.filter(i=>i.attuned||i.cat===5).map(i=>line(esc(i.name),i.attuned?'Lié':'Libre','','item:'+i.id)).join('')||btn('itemEdit:new','Créer un objet magique','block')));
 case 'qty':if((!obj.q&&j==='minus')||obj.q===99999&&j==='plus')return;update('Quantité modifiée',()=>qty(obj,obj.q+(j==='minus'?-1:1)));return showItem(k);
 case 'equip':return update(obj.name+(obj.worn?' · retiré':' · équipé'),()=>equip(obj,!obj.worn));
 case 'charge':return update('Charge dépensée',()=>obj.charges--,true);
 case 'bind':if(!obj.attuned&&S.items.filter(x=>x.attuned).length>=3)return err('Trois liens actifs. Romps un lien avant de continuer.');return update('Harmonisation mise à jour',()=>obj.attuned=!obj.attuned);
 case 'consume':return modal(esc(obj.name),hint(esc(obj.desc))+(obj.heal?num('heal','PV rendus par ton jet','',0,9999):hint('Retirer une unité du sac ?'))+(f.turn?sel('act','Temps utilisé',[[3,'Manuel'],...titles.map((t,i)=>[i,t]).filter(([i])=>!f.used[i])],3):''),'Consommer',v=>update(obj.name+' consommé',()=>{qty(obj,obj.q-1);if(v.heal)changeHp(S,'heal',v.heal);if(v.act<3)f.used[v.act]=true},true));
 case 'read':return readNote(k);
 case 'write':return writeNote(k);
 case 'remove':return confirmDo('Confirmer la suppression ?',hint(esc(S[k][j].title||S[k][j].name)),'Supprimer',()=>update('Suppression effectuée',()=>S[k].splice(+j,1)))
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-a]');if(!b||b.disabled)return;action(b.dataset.a)});
document.addEventListener('input',e=>{if(mode==='player'&&e.target.id==='search'){search=e.target.value;$('#results').innerHTML=screen===3?bagList():noteList()}});
function cacheReady(){
 if(!('serviceWorker' in navigator)){cacheStatus='Non pris en charge';return}
 const wasControlled=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(!wasControlled||lockSave||!persisted)return;
   $('#alert').innerHTML='Nouvelle version disponible.'+btn('refresh','Actualiser','text gold');
 });
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{cacheStatus='Prêt sur ce navigateur'}).catch(()=>cacheStatus='Indisponible sur ce navigateur');
 setTimeout(()=>{if(cacheStatus.startsWith('Préparation'))cacheStatus='À vérifier en mode avion'},12000)
}
render(true);cacheReady()

