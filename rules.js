'use strict';
const stats=['Force','Dextérité','Constitution','Intelligence','Sagesse','Charisme'];
const short=['FOR','DEX','CON','INT','SAG','CHA'];
const skills=['Acrobaties','Arcanes','Athlétisme','Discrétion','Dressage','Escamotage','Histoire','Intimidation','Intuition','Investigation','Médecine','Nature','Perception','Persuasion','Religion','Représentation','Survie','Tromperie'];
const skillStat=[1,3,0,1,4,1,3,5,4,3,4,3,4,5,3,5,4,5];
const statMod=(score)=>Math.floor((score-10)/2),bound=(x,a,b)=>Math.max(a,Math.min(x,b));
function prof(l){return 2+Math.floor((l-1)/4)}
function slotTable(l){return l<3?[0,0,0,0]:[l===3?2:l<7?3:4,l<7?0:l<10?2:3,l<13?0:l<16?2:3,l<19?0:1]}
const spellsAllowed=[0,0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13];
const titles=['Action','Action bonus','Réaction'];
const cats=['Arme','Armure','Munitions','Matériel','Consommable','Objet magique','Monture'];
const noteTypes=['Note','Quête','PNJ','Lieu'];
const noteIcons=['feather','flag','user','pin'];
const weaponKinds=['Dague','Arc court','Hachette','Autre'];
const masteries=['Aucune','Nick','Vex','Autre'];
const conditions=['À terre','Agrippé','Assourdi','Aveuglé','Charmé','Effrayé','Empoisonné','Entravé','Étourdi','Inconscient','Invisible','Neutralisé','Paralysé','Pétrifié'];
const newTurn=()=>({used:[false,false,false],move:0,extra:0,sneak:false,light:false,aim:false,fixed:false,cast:false});
const newFight=()=>({turn:0,init:'',log:[],...newTurn()});
function item(id,name,img,cat,q,add={}){return {id,name,img,cat,q,weight:0,weighed:false,worn:false,kind:3,mag:0,base:11,def:0,ability:1,die:'1d4',desc:'',damage:'perforants',sneak:false,attuned:false,charges:0,limit:0,renew:0,heal:false,usesArrows:false,...add}}
function spell(id,name,img,level,act,range,duration,components,desc,conc=false){return {id,name,img,level,act,range,duration,components,desc,conc}}
function original(){
return {v:1,name:'Sahelseyin',player:'Siméon',species:'Elfe des bois',role:'Roublard',sub:'Filou arcanique',bg:'Artiste',align:'Chaotique bon',trait:'Débile',languages:'Argot des voleurs',bio:'Formé aux acrobaties dans un cirque, Sahelseyin a été exploité par son directeur. Il a fini par le tuer et a pris la fuite. Depuis, ses spectacles de rue lui permettent de survivre.',traits:'Cachette naturelle, nyctalopie à 18 m, ascendance féerique, transe.',feat:'',rules:'',level:5,ed:'2024',master:true,strike:true,steady:true,restAll:true,anim:true,
scores:[15,20,14,15,15,12],saves:[false,true,false,true,false,false],skills:[2,0,2,1,0,1,0,0,0,1,0,0,0,0,0,1,0,0],adj:skills.map((_,i)=>i===15?-1:0),initAdjust:-1,defAdjust:0,spellAdjust:0,speed:10.5,ma:[1,2,0,0],levelLog:[],
hp:44,max:44,temp:0,hd:5,inspired:true,death:[0,0],slots:[3,0,0,0],con:'',pending:[],states:[],status:'',money:[91,0,0,0,0],fight:newFight(),
items:[
item('plus','Dague +1',1,0,1,{worn:true,kind:0,mag:1,sneak:true,desc:'Arme magique de finesse. Légère, lancer à 6/18 m.'}),
item('dag','Dague',0,0,2,{worn:true,kind:0,sneak:true,desc:'Finesse, légère, lancer à 6/18 m.'}),
item('arc','Arc court',2,0,1,{worn:true,kind:1,die:'1d6',sneak:true,usesArrows:true,desc:'Deux mains. Portée normale de 24 m, longue de 96 m.'}),
item('axe','Hachette',3,0,1,{worn:true,kind:2,ability:0,die:'1d6',damage:'tranchants',desc:'Légère, lancer à 6/18 m.'}),
item('arm','Armure en cuir',4,1,1,{worn:true,desc:'Armure légère. Ajoute le modificateur de Dextérité.'}),
item('quiver','Carquois',5,3,1),item('arrows','Flèche',6,2,18),item('tools','Outils de voleur',7,3,1),
item('bag','Sac de cambrioleur',8,3,1),item('rope','Corde',9,3,1),item('horse','Lutti',10,6,1,{desc:'Mon cheval.'})],
spells:[
spell('hand','Main du mage',0,0,0,'9 m','1 minute','V, S','Invoque une main spectrale pouvant manipuler un objet de 5 kg au plus. Elle ne peut ni attaquer ni activer un objet magique. Tu peux la rendre invisible et la diriger avec ta Ruse. Pense à saisir une clé hors de portée.'),
spell('mind','Piqûre mentale',1,0,0,'18 m','1 round','V','La cible visible fait une sauvegarde d’Intelligence. Sur échec, elle subit des dégâts psychiques et soustrait 1d4 à sa prochaine sauvegarde avant la fin de ton prochain tour.'),
spell('minor','Illusion mineure',2,0,0,'9 m','1 minute','S, M · laine','Crée un son ou l’image fixe d’un objet dans un cube de 1,50 m de côté. Le contact révèle l’image. Une inspection peut aussi la démasquer. Essaie un bruit de pas pour détourner un garde.'),
spell('charm','Charme-personne',3,1,0,'9 m','1 heure','V, S','Un humanoïde visible fait une sauvegarde de Sagesse, avec avantage si vous le combattez. Sur échec, il te considère comme un ami. L’effet cesse si ton groupe ou toi lui faites du mal. À la fin, il sait que tu l’as charmé. Une cible supplémentaire par niveau supérieur.'),
spell('mask','Déguisement',4,1,0,'Soi-même','1 heure','V, S','Modifie par illusion ton apparence et tes vêtements, en conservant la même silhouette générale et à 30 cm près ta taille. Le toucher ou une inspection attentive peut révéler le subterfuge.'),
spell('fog','Nappe de brouillard',5,1,0,'36 m','1 heure maximum','V, S','Une sphère de brume de 6 m de rayon bloque la vue, y compris celle de tes alliés. Le vent peut la disperser. Ajoute 6 m de rayon par niveau supérieur.',true),
spell('fall','Feuille morte',6,1,2,'18 m','1 minute','V, M · plume','Quand tu tombes ou vois quelqu’un tomber à portée, choisis jusqu’à cinq créatures en chute. Elles descendent de 18 m par round au maximum. Toute cible qui atterrit avant la fin du sort évite les dégâts de chute et l’effet prend fin pour elle.')],notes:[],extra:[]}
}
// V3: every imported sheet has its own configurable rules. Existing V2 data is left intact.
const classNames=['Barbare','Barde','Clerc','Druide','Ensorceleur','Guerrier','Magicien','Moine','Occultiste','Paladin','Rôdeur','Roublard','Autre'];
const normalized=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const isRogue=s=>normalized(s.role)==='roublard';
const isArcane=s=>isRogue(s)&&normalized(s.sub)==='filou arcanique';
const rogueDodge=s=>isRogue(s)&&s.level>=5;
const lifeDie=s=>s.hitDie||8;
const magicStat=s=>s.spellAbility??3;
function classDefaults(role){
 const name=normalized(role);
 return {hitDie:({barbare:12,guerrier:10,paladin:10,rodeur:10,magicien:6,ensorceleur:6})[name]||8,spellAbility:({barde:5,clerc:4,druide:4,ensorceleur:5,occultiste:5,paladin:5,rodeur:4})[name]??3}
}
function maxSlots(s){return Array.isArray(s.slotCaps)?s.slotCaps:isArcane(s)?slotTable(s.level):[0,0,0,0]}
function normalizeSheet(s){
 if(!Object.hasOwn(s,'hitDie'))Object.assign(s,classDefaults(s.role));
 if(!Object.hasOwn(s,'spellAbility'))s.spellAbility=classDefaults(s.role).spellAbility;
 if(!Object.hasOwn(s,'slotCaps'))s.slotCaps=isArcane(s)?null:Array.from({length:9},(_,i)=>s.slots[i]||0);
 if(!Object.hasOwn(s,'acOverride'))s.acOverride=null;
 if(!Object.hasOwn(s,'attackLimit'))s.attackLimit=1;
 if(Array.isArray(s.slotCaps)&&s.slotCaps.length===9&&s.slots.length===4)s.slots=[...s.slots,0,0,0,0,0];
 return s
}
function blankCharacter(){return normalizeSheet({...original(),name:'',player:'',species:'',role:'Autre',sub:'',bg:'',align:'',trait:'',languages:'',bio:'',traits:'',feat:'',rules:'',level:1,master:false,strike:false,steady:false,restAll:true,
 scores:[10,10,10,10,10,10],saves:Array(6).fill(false),skills:Array(18).fill(0),adj:Array(18).fill(0),initAdjust:0,defAdjust:0,spellAdjust:0,speed:9,ma:[0,0,0,0],levelLog:[],hp:1,max:1,temp:0,hd:1,inspired:false,death:[0,0],slots:Array(9).fill(0),con:'',pending:[],states:[],status:'',money:[0,0,0,0,0],fight:newFight(),items:[],spells:[],notes:[],extra:[],rules2024Confirmed:true})}
const classGuidance={
 barbare:['Rage','Vérifie les utilisations et conditions de ta rage importée avant d’attaquer.'],
 barde:['Inspiration','Garde tes dés d’inspiration et sorts de soutien à portée de main.'],
 clerc:['Soutien divin','Consulte les soins, les sorts et les options de canalisation inscrits sur ta fiche.'],
 druide:['Magie et formes','Vérifie tes formes disponibles, ton équipement et tes sorts de concentration.'],
 ensorceleur:['Métamagie','Consulte les points de sorcellerie et les options de métamagie de ta fiche.'],
 guerrier:['Combat martial','Consulte tes armes, tes attaques supplémentaires et tes ressources de classe.'],
 magicien:['Grimoire','Consulte les sorts préparés, les emplacements et les conditions de concentration.'],
 moine:['Techniques martiales','Vérifie tes points de focalisation et les techniques inscrites sur ta fiche.'],
 occultiste:['Magie de pacte','Vérifie les emplacements et les conditions de recharge de tes capacités.'],
 paladin:['Protection et châtiments','Vérifie tes réserves de soins, sorts et conditions des châtiments.'],
 rodeur:['Combat et pistage','Vérifie les armes, les sorts de marquage et la concentration.']
};
function classGuide(s){return classGuidance[normalized(s.role)]||['Capacités de classe','Les capacités de ta fiche sont consultables ici.']}
// Keep V1 schema/storage key. Only migrate edition-dependent defaults once.
function migrate2024(s){
 if(s.rules2024Confirmed===true)return s;
 if(s.ed!=='2024'){s.ed='2024';if(isRogue(s)){s.master=true;s.steady=true;s.strike=true;}s.restAll=true;}
 s.rules2024Confirmed=true;
 return s
}
function damageFormula(w,d,{off=false,sneak=0,critical=false}={}){
 const [n,face]=w.die.split('d').map(Number),factor=critical?2:1,bonus=weapon(w,d,off).dmg;
 return n*factor+'d'+face+(sneak?' + '+sneak*factor+'d6':'')+(bonus?(bonus>0?' + ':' − ')+Math.abs(bonus):'')
}
function masteryFor(s,w){return s.master?s.ma[w.kind]:0}
function combatCombos(s,d){
 const out=[],daggers=d.weapons.filter(w=>w.kind===0),arc=d.weapons.find(w=>w.kind===1&&(!w.usesArrows||d.arrows?.q));
 const main=daggers.find(w=>w.mag>0)||daggers[0];
 const off=main&&daggers.find(w=>(w.id!==main.id||w.q>1)&&masteryFor(s,w)===1);
 const eligible='Sournoise si avantage ou allié à 1,50 m de la cible, capable d’agir, sans désavantage.';
 if(isRogue(s)&&main&&off)out.push({title:'Double dague',img:main.img,label:'Action · Nick',formula:damageFormula(main,d,{sneak:d.sneak})+' puis '+damageFormula(off,d,{off:true}),text:'Attaque avec '+main.name+', puis '+off.name+' (une autre dague). Nick intègre l’attaque supplémentaire à l’action Attaquer : ton action bonus reste libre. '+eligible+' Sournoise sur une seule touche.',note:'Si les deux attaques touchent ; bonus de caractéristique non ajouté à la seconde.'});
 if(isRogue(s)&&arc&&s.steady)out.push({title:'Tir de précision',img:arc.img,label:'Action bonus + action',formula:damageFormula(arc,d,{sneak:d.sneak}),text:'Visée appliquée avant de bouger, puis tire avec '+arc.name+'. Avantage sur le jet ; vitesse nulle jusqu’à la fin du tour. '+(masteryFor(s,arc)===2?'Vex donne aussi l’avantage à la prochaine attaque contre cette même cible si tu la blesses.':''),note:'Si tu touches avec la sournoise et sans désavantage.'});
 if(isRogue(s)&&main)out.push({title:'Frapper et s’échapper',img:main.img,label:'Action + action bonus',formula:damageFormula(main,d,{sneak:d.sneak}),text:'Attaque avec '+main.name+' puis utilise Ruse pour te désengager et te déplacer sans provoquer d’attaque d’opportunité. '+eligible,note:'Si tu touches avec la sournoise.'});
 if(s.spells.some(z=>z.id==='mind'))out.push({title:'Affaiblissement magique',img:1,spell:true,label:'Action · Sort mineur',formula:(s.level>=17?4:s.level>=11?3:2)+'d6 psychiques',text:'Piqûre mentale : sauvegarde d’Intelligence DD '+d.dd+'. Si elle échoue, la cible subit les dégâts et un malus de 1d4 à sa prochaine sauvegarde avant la fin de ton prochain tour.',note:'Aucun emplacement dépensé ; pas d’attaque sournoise.'});
 return out
}
function derived(s){
const l=s.level,p=prof(l),mod=s.scores.map(statMod),sav=mod.map((m,i)=>m+(s.saves[i]?p:0)),bon=skills.map((_,i)=>mod[skillStat[i]]+p*s.skills[i]+s.adj[i]);
const gear=s.items.filter(i=>i.worn&&i.q),armor=gear.find(i=>i.cat===1);
const ac=s.acOverride??((armor?armor.base:10)+mod[1]+s.defAdjust+gear.reduce((a,i)=>a+i.def,0));
const magic=p+mod[magicStat(s)]+s.spellAdjust;
return {l,p,mod,sav,bon,ac,magic,dd:magic+8,passive:10+bon[12],init:mod[1]+s.initAdjust,sneak:isRogue(s)?Math.ceil(l/2):0,max:maxSlots(s),weapons:gear.filter(i=>i.cat===0),arrows:s.items.find(i=>i.id==='arrows')||s.items.find(i=>i.cat===2&&normalized(i.name).includes('fleche')),dc:8+p+mod[1],speed:s.fight.fixed?0:s.speed+s.fight.extra}
}
function weapon(w,d,off=false){let m=d.mod[w.ability];return {att:w.attOverride??(m+d.p+w.mag),dmg:w.dmgOverride!=null?(off?w.dmgOverride-Math.max(0,m):w.dmgOverride):(off?Math.min(m,0):m)+w.mag}}
function changeHp(s,action,val,halve=false){
 if(action==='temp'){s.temp=val;return}
 if(action==='heal'){s.hp=Math.min(s.max,s.hp+val);if(s.hp)s.death=[0,0];return}
 let hit=halve?Math.floor(val/2):val;
 if(halve)s.fight.used[2]=true;
 const lost=Math.max(0,hit-s.temp),prev=s.hp;
 s.temp=Math.max(0,s.temp-hit);s.hp=Math.max(0,prev-lost);
 if(!s.hp){
  s.con='';s.pending=[];
  if(lost>=prev+s.max)s.death=[0,3];
  else if(!prev&&hit){if(s.death[0]===3)s.death=[0,0];s.death[1]=Math.min(3,s.death[1]+1)}
 }else if(hit&&s.con)s.pending.push(bound(Math.floor(hit/2),10,s.ed==='2024'?30:Infinity))
}
function rest(s,long,rolls=[]){
 if(long){s.hp=s.max;s.temp=0;s.con='';s.pending=[];s.death=[0,0];s.slots=s.pactShort?s.slots:maxSlots(s).slice();s.hd=s.restAll?s.level:Math.min(s.level,s.hd+Math.max(1,Math.floor(s.level/2)))}
 else {s.hd-=rolls.length;changeHp(s,'heal',rolls.reduce((sum,n)=>sum+Math.max(0,n+statMod(s.scores[2])),0))}
 if(s.pactShort)s.slots=maxSlots(s).slice();
 for(const i of [...s.items,...s.extra])if(i.renew===1||long&&i.renew===2)i.charges=i.limit;
 s.fight=newFight()
}
function gain(s,roll,scores){
 let max=maxSlots(s),old=statMod(s.scores[2]),curr=statMod(scores[2]),inc=Math.max(1,roll+curr)+s.level*(curr-old);
 s.scores=scores;s.level++;s.max=Math.max(1,s.max+inc);s.hp=bound(s.hp>0?s.hp+inc:0,0,s.max);s.hd++;
 s.slots=maxSlots(s).map((x,i)=>bound(s.slots[i]+x-max[i],0,x))
}
function regularAttackAvailable(f,s){return !f.used[0]||(f.attackCount>0&&f.attackCount<(s?.attackLimit||1))}
function canAttack(w,f,m,s) {
 if(!f.turn||regularAttackAvailable(f,s))return true;
 return !f.extraLightUsed&&f.light&&(w.light??[0,2].includes(w.kind))&&(m===1||!f.used[1])&&(f.firstWeapon!==w.id||w.q>1)
}
function features(l,ed,strike){
 const levels={5:'Esquive instinctive'+(strike?' et frappe rusée':''),6:'Deux nouvelles expertises',7:'Esquive totale'+(ed==='2024'?' et talent fiable':''),8:'Amélioration de caractéristiques ou don',9:'Embuscade magique',10:'Amélioration ou don et nouveau sort mineur',11:ed==='2024'?'Frappe rusée améliorée':ed==='2014'?'Talent fiable':'Talent fiable ou frappe rusée améliorée selon l’édition',12:'Amélioration de caractéristiques ou don',13:'Escroc polyvalent',14:ed==='2024'?'Frappes sournoises avancées':ed==='2014'?'Sens aveugle':'Capacité de roublard selon l’édition',15:'Esprit fuyant',16:'Amélioration de caractéristiques ou don',17:'Voleur de sorts',18:'Insaisissable',19:ed==='2024'?'Don épique':'Amélioration ou don selon l’édition',20:'Coup de chance'};
 return levels[l]||''
}

