'use strict';
const groupTitle=(r)=>esc(r.sheet.name);
const dateLabel=r=>r.updated?new Date(r.updated).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'Fiche initiale';
function avatar(r){return r?.id==='sahelseyin'?'<span class="group-avatar elf"></span>':'<span class="group-avatar">'+ic('user',30,'gold')+'</span>'}
function renderGroup(fresh=false){
 const main=$('#main');document.body.classList.remove('hurt','still');
 $('#top').innerHTML=btn('groupHome',brand+'<span>Grimoire</span>','logo')+tag(mode==='gm'?'Maître du jeu':'D&D 2024')+(mode==='gm'?btn('groupHome',ic('user',18)+'Profils','text gold'):'');
 main.classList.remove('battle');main.classList.add('group-page');
 if(mode==='select')main.innerHTML=`<section class="group-banner"><div>${ic('book',33,'gold')}<h1>Choisis ton profil</h1><p>Quatre aventuriers, un maître du jeu.</p></div></section><div class="group-roster">${G.players.map((r,i)=>`<section class="panel group-card"><div class="row">${avatar(r)}<div class="grow"><h2>${r?groupTitle(r):'Joueur '+(i+1)}</h2><p class="muted">${r?esc(r.sheet.role)+' · Niveau '+r.sheet.level:'Fiche à importer'}</p></div></div>${r?btn('openPlayer:'+i,'Ouvrir mon personnage','primary block')+btn('importSlot:players:'+i,'Importer une mise à jour','text gold blocktxt'):btn('importSlot:players:'+i,ic('plus')+'Importer une fiche','primary block')+btn('paper:'+i,'Saisir depuis le papier','text gold blocktxt')}</section>`).join('')}</div><section class="panel gm-entry"><div class="row">${ic('crest',39,'gold')}<div class="grow"><h2>Maître du jeu</h2><p class="muted">Consulter les quatre fiches importées.</p></div></div>${btn('openGM','Ouvrir l’espace MJ','primary')}</section>${hint('Sauvegardes sur cet appareil uniquement. Aucun compte, aucune synchronisation automatique.')}`;
 else main.innerHTML=heading('Maître du jeu',G.gm.filter(Boolean).length+' / 4 fiches importées',btn('groupHome','Profils','text gold'))+`<div class="group-local-note">${ic('shield',20,'gold')}<span>Copies locales en lecture seule. Les joueurs doivent t’envoyer une nouvelle fiche pour mettre à jour leur progression.</span></div><div class="gm-roster">${G.gm.map((r,i)=>gmCard(r,i)).join('')}</div>`;
 if(fresh){window.scrollTo(0,0);main.classList.toggle('fresh',true);setTimeout(()=>main.classList.remove('fresh'),550)}
}
function gmCard(r,i){
 if(!r)return panel(`<div class="row">${avatar(null)}<div class="grow"><h2>Joueur ${i+1}</h2><p class="muted">Aucune fiche reçue</p></div></div>`+btn('importSlot:gm:'+i,ic('plus')+'Importer une fiche','primary block')+btn('copyLocal:'+i,'Copier un profil local','text gold blocktxt'),'gm-card');
 const s=r.sheet,d=derived(s);
 return panel(`<button class="gm-open" data-a="gmDetail:${i}">${avatar(r)}<div class="grow"><h2>${groupTitle(r)}</h2><p class="muted">${esc(s.role)} · Niv. ${s.level}</p></div>${ic('more',20,'gold')}</button><div class="spread gm-hp"><span>${ic('heart',18,'ruby')} PV</span><strong>${s.hp} / ${s.max}</strong></div><div class="gm-meter"><i style="width:${100*s.hp/s.max}%;background:${s.hp<=s.max/4?'#dd747d':s.hp<=s.max/2?'#dca66c':'#80b28b'}"></i></div><div class="gm-stats">${[['CA',d.ac],['Initiative',sign(d.init)],['Perception',d.passive]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`+
 (s.temp?line('PV temporaires',s.temp):'')+(s.states.length||s.status?line('États',esc([...s.states,s.status].filter(Boolean).join(', '))):'')+(s.con?line('Concentration',esc(s.con)):'')+
 `<div class="gm-date">${esc(dateLabel(r))}</div>`+group(btn('gmDetail:'+i,'Consulter','primary')+btn('importSlot:gm:'+i,'Mettre à jour'))+btn('copyLocal:'+i,'Copier un profil local','text gold blocktxt'),'gm-card')
}
function gmDetail(i){
 const r=G.gm[i];if(!r)return;const s=r.sheet,d=derived(s);
 const list=(title,body)=>`<details class="gm-detail"><summary>${title}</summary>${body}</details>`;
 const resources=d.max.map((n,j)=>n?line('Emplacements niveau '+(j+1),s.slots[j]+'/'+n):'').join('')+line('Dés de vie',s.hd+'/'+s.level+' d'+lifeDie(s))+line('Inspiration',s.inspired?'Oui':'Non')+s.extra.map(x=>line(esc(x.name),x.charges+'/'+x.limit)).join('');
 modal(esc(s.name),hint('Copie du '+esc(dateLabel(r))+' · lecture seule')+
 line('Joueur',esc(s.player))+line('Classe',esc([s.role,s.sub].filter(Boolean).join(' · ')))+line('Espèce',esc(s.species))+line('Historique',esc(s.bg))+line('Niveau',s.level)+line('PV',s.hp+' / '+s.max)+line('PV temporaires',s.temp)+line('CA',d.ac)+line('Initiative',sign(d.init))+line('Vitesse',dist(s.speed))+line('Perception passive',d.passive)+line('États',esc([...s.states,s.status].filter(Boolean).join(', ')||'Aucun'))+line('Concentration',esc(s.con||'Aucune'))+
 list('Caractéristiques et sauvegardes',stats.map((n,j)=>line(n,s.scores[j]+' · '+sign(d.mod[j])+' · Sauv. '+sign(d.sav[j]))).join(''))+
 list('Compétences',skills.map((n,j)=>line(n,sign(d.bon[j]))).join(''))+
 list('Ressources',resources)+list('Attaques',d.weapons.map(w=>line(esc(w.name)+sub(esc(w.desc)),sign(weapon(w,d).att)+' · '+damageFormula(w,d))).join('')||hint('Aucune arme équipée.'))+
 list('Sorts',s.spells.length?line('DD / attaque magique',d.dd+' / '+sign(d.magic))+s.spells.map(z=>line(esc(z.name)+sub(esc(z.desc)),tag(z.level?'Niv. '+z.level:'Mineur'))).join(''):hint('Aucun sort renseigné.'))+
 list('Aptitudes',s.extra.map(x=>line(esc(x.name)+sub(esc(x.desc)))).join('')+line('Traits',esc(s.traits))+line('Dons',esc(s.feat))+line('Règles maison',esc(s.rules)))+
 list('Inventaire',s.items.map(w=>line(esc(w.name)+sub(esc(w.desc)),tag('× '+w.q))).join('')||hint('Inventaire vide.'))+
 list('Bourse',['Or','Argent','Cuivre','Platine','Électrum'].map((n,j)=>line(n,s.money[j])).join('')),'',null,true)
}
function openPlayer(i){
 if(!G.players[i])return;
 mode='player';activePlayer=i;S=cloneSheet(G.players[i].sheet);historyList=[];screen=0;bodyTab=0;search='';tabFilter=-1;closeModal();$('#main').classList.remove('group-page');render(true)
}
function leavePlayer(next){
 if(mode==='player'&&!persisted){note('Exporte ta fiche avant de quitter : sauvegarde locale indisponible.');return}
 mode=next;activePlayer=-1;historyList=[];closeModal();render(true)
}
function downloadTransfer(share){
 if(mode!=='player'||activePlayer<0)return;
 const r=newRecord(S,G.players[activePlayer].id);
 const data=makeTransfer(r,share),slug=normalized(S.name).replace(/[^a-z0-9_-]+/g,'-')||'personnage';
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Grimoire-'+slug+(share?'-MJ':'-sauvegarde')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 note(share?'Copie MJ exportée, sans journal personnel.':'Fiche joueur exportée.')
}
function importProfile(target,i){
 if(lockSave||!['players','gm'].includes(target)||!Number.isInteger(i)||i<0||i>3)return;
 modal(target==='gm'?'Importer une fiche au MJ':'Importer une fiche joueur',hint(target==='gm'?'Choisis un fichier JSON du joueur. Cela ne modifie que ta copie MJ.':'Choisis une sauvegarde JSON Grimoire V1, V2 ou V3.')+'<input type="file" id="upload" accept=".json,application/json">');
 $('#upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{
 if(file.size>5000000)throw Error('Fichier trop volumineux.');
 const r=readTransfer(JSON.parse(await file.text()),target);
 confirmImport(target,i,r)
 }catch(e){err('Importation impossible : '+(e.message||'fiche invalide')+'. Les données existantes sont intactes.')}} 
}
function confirmImport(target,i,r){
 const previous=G[target][i],s=r.sheet;
 // Old unwrapped exports can refresh the corresponding existing profile by name.
 if(previous&&r.id.startsWith('legacy-')&&normalized(previous.sheet.name)===normalized(s.name))r.id=previous.id;
 if(G[target].some((x,j)=>j!==i&&x?.id===r.id)){err('Cette fiche est déjà importée dans un autre emplacement.');return}
 confirmDo(previous?'Remplacer la copie existante ?':'Importer cette fiche ?',line('Personnage',esc(s.name))+line('Classe et niveau',esc(s.role)+' · '+s.level)+line('PV',s.hp+' / '+s.max)+line('Date de la fiche',esc(dateLabel(r)))+
 (previous?hint('Remplace '+esc(previous.sheet.name)+' dans cet emplacement uniquement. '+(Date.parse(r.updated)<Date.parse(previous.updated)?'Attention : cette copie est plus ancienne. ':'')+(target==='players'?'Exporte d’abord ta fiche actuelle si tu veux la conserver.':'')):'')+
 (target==='gm'?hint('La copie sera en lecture seule et indépendante de la fiche du joueur.'):'')+
 (target==='players'&&mode==='player'?btn('export','Exporter la fiche actuelle','block'):''),
 'Confirmer l’importation',()=>{
  try{const next=assignRecord(G,target,i,r);if(!commitGroup(next))return;
  closeModal();if(target==='players')openPlayer(i);else render(true);note('Fiche importée')}
  catch(e){err(e.message)}
 })
}
function copyLocal(i){
 const choices=G.players.map((r,j)=>r?[j,r.sheet.name]:null).filter(Boolean);
 if(!choices.length)return modal('Copie locale',hint('Aucun profil local disponible.'));
 modal('Copier un profil local',hint('Cette copie ne sera pas synchronisée avec la fiche joueur.')+sel('index','Personnage',choices,choices[0][0]),'Préparer la copie',v=>{
 const r=makeTransfer(G.players[v.index],true);confirmImport('gm',i,readTransfer(r,'gm'))
 })
}
function paperProfile(i){
 if(G.players[i]||lockSave)return;
 modal('Transcrire une fiche papier',hint('Recopie les données de ton personnage existant. Les autres informations pourront être complétées ensuite.')+
 input('name','Nom du personnage','','required')+input('player','Joueur')+group(sel('role','Classe',classNames.map(n=>[n,n]),'Autre')+input('sub','Sous-classe')+input('species','Espèce')+num('level','Niveau',1,1,20)+num('max','PV maximum','',1,9999)+num('hp','PV actuels','',0,9999)+num('ca','Classe d’armure','',0,99)+num('speed','Vitesse (m)','',0,120,0.1))+
 head('crest','Caractéristiques')+group(stats.map((n,j)=>num('sc'+j,n,'',1,30)).join(''),3)+num('hd','Dés de vie restants','',0,20)+input('bg','Historique'),
 'Enregistrer la fiche',v=>{
 if(!v.name.trim()||v.hp>v.max||v.hd>v.level)return err('Vérifie le nom, les points de vie et les dés disponibles.');
 const s=blankCharacter();for(const k of ['name','player','role','sub','species','level','max','hp','speed','hd','bg'])s[k]=v[k];Object.assign(s,classDefaults(s.role));s.acOverride=v.ca;s.scores=stats.map((_,j)=>v['sc'+j]);
 if(isRogue(s)){s.steady=s.level>=3;s.strike=s.level>=5}
 const next=assignRecord(G,'players',i,newRecord(s,uid()));if(commitGroup(next)){openPlayer(i);note('Fiche transcrite. Complète ses aptitudes et ressources.')}
 },true)
}
function manualLevel(){
 if(S.level>=20)return modal('Niveau maximum',hint('Ce personnage est déjà au niveau 20.'));
 modal('Montée de niveau',hint('Transcris les nouvelles valeurs confirmées par le MJ. Aucun choix de classe automatique n’est appliqué.')+
 line('Prochain niveau',S.level+1)+group(num('max','Nouveaux PV maximum',S.max,1,9999)+num('hp','PV actuels',S.hp,0,9999))+area('notes','Gains et décisions du MJ')+check('accept','Mon MJ a confirmé la montée de niveau',false,'required'),
 'Valider',v=>{if(v.hp>v.max)return err('Les PV actuels dépassent le maximum.');update('Niveau '+(S.level+1)+' atteint',()=>{S.level++;S.max=v.max;S.hp=v.hp;S.hd++;S.levelLog.unshift('Niv. '+S.level+' · '+v.notes)},false,'level')})
}
function groupAction(key){
 const [a,k,j]=key.split(':');
 if(a==='groupHome'){leavePlayer('select');return true}
 if(a==='openGM'&&mode==='select'){leavePlayer('gm');return true}
 if(a==='openPlayer'&&mode==='select'){openPlayer(+k);return true}
 if(a==='importSlot'&&mode!=='player'){if((mode==='select'&&k==='players')||(mode==='gm'&&k==='gm'))importProfile(k,+j);return true}
 if(a==='paper'&&mode==='select'){paperProfile(+k);return true}
 if(a==='copyLocal'&&mode==='gm'){copyLocal(+k);return true}
 if(a==='gmDetail'&&mode==='gm'){gmDetail(+k);return true}
 if(a==='close'&&mode!=='player'){closeModal();return true}
 if(a==='refresh'&&mode!=='player'){location.reload();return true}
 return false
}
