'use strict';
// Local profiles and MJ snapshots deliberately live in separate namespaces.
const groupKey='grimoire-groupe-v3';
const legacyKey='grimoire-sahelseyin-1';
const cloneSheet=o=>JSON.parse(JSON.stringify(o));
const validId=id=>typeof id==='string'&&/^[a-z0-9_-]{1,80}$/i.test(id);
function newRecord(sheet,id,updated=new Date().toISOString()){return {id,updated,sheet:cloneSheet(sheet)}}
function legacySheet(raw){return normalizeSheet(migrate2024(validate(JSON.parse(raw))))}
function initialGroup(raw){
 const g={version:3,players:Array(4).fill(null),gm:Array(4).fill(null)};
 g.players[0]=newRecord(raw?legacySheet(raw):normalizeSheet(migrate2024(original())),'sahelseyin',raw?new Date().toISOString():null);
 return g
}
function validateRecord(r){if(!r||!validId(r.id)||!(r.updated===null||typeof r.updated==='string'&&Number.isFinite(Date.parse(r.updated))))throw Error('Profil invalide');r.sheet=normalizeSheet(validate(r.sheet));return r}
function validateGroup(g){
 if(!g||g.version!==3)throw Error('Version inconnue');
 for(const k of ['players','gm']){
  if(!Array.isArray(g[k])||g[k].length!==4)throw Error('Liste invalide');
  const ids=new Set();
  for(const r of g[k])if(r!==null){validateRecord(r);if(ids.has(r.id))throw Error('Doublon');ids.add(r.id)}
 }
 return g
}
function makeTransfer(r,share=false){
 const sheet=cloneSheet(r.sheet);
 if(share){sheet.notes=[];sheet.fight.log=[];sheet.bio='';sheet.trait=''}
 return {format:share?'grimoire-mj':'grimoire-character',version:3,id:r.id,updated:new Date().toISOString(),sheet}
}
function readTransfer(data,target){
 if(!data||typeof data!=='object')throw Error('Fiche invalide');
 if(data.format){
  if(data.version!==3||!['grimoire-character','grimoire-mj'].includes(data.format))throw Error('Format non reconnu');
  if(target==='players'&&data.format==='grimoire-mj')throw Error('Cette copie MJ ne contient pas le journal personnel. Importe la sauvegarde joueur.');
  return validateRecord({id:data.id,updated:data.updated,sheet:data.sheet})
 }
 // V1/V2 exported an unwrapped character.
 if(data.v!==1)throw Error('Format non reconnu');
 const sheet=legacySheet(JSON.stringify(data));
 return newRecord(sheet,'legacy-'+normalized(sheet.name+'-'+sheet.player).replace(/[^a-z0-9_-]+/g,'-').slice(0,65));
}
function assignRecord(group,target,index,record){
 if(!['players','gm'].includes(target)||!Number.isInteger(index)||index<0||index>=4)throw Error('Emplacement invalide');
 const next=cloneSheet(group);validateRecord(record);
 if(next[target].some((r,i)=>i!==index&&r?.id===record.id))throw Error('Cette fiche est déjà importée dans un autre emplacement.');
 next[target][index]=cloneSheet(record);if(target==='gm'){next[target][index].sheet.notes=[];next[target][index].sheet.fight.log=[];next[target][index].sheet.bio='';next[target][index].sheet.trait=''}return next
}
