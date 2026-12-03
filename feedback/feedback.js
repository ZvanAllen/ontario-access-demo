'use strict';
(()=>{
const config=window.OpenDossierFeedbackConfig||{enabled:false},data=window.OpenDossierFeedbackData||{places:[],record_types:[]};
const $=id=>document.getElementById(id);
const copy={en:{skip:'Skip to content',heading:'Help improve the guide',closed:'Feedback collection is not open yet.',intro:'Share how your request went, or point out information that needs a change.',chooseOutcome:'Share a request outcome',chooseCorrection:'Suggest a correction',place:'Where did you ask for records?',choosePlace:'Choose a place',record:'What kind of record?',month:'When did you send the request?',outcome:'What happened?',received:'Received the records',partial:'Received some records',refused:'Request refused',no_reply:'No reply yet',days:'Days until the first reply (optional)',fee:'Amount charged in Canadian dollars (optional)',field:'What needs a change?',route:'How to ask',portal:'Portal link',form:'Request form',contact:'Office contact',feeField:'Cost',reply_time:'Reply time',format:'Record format',status:'Place closed or moved',translation:'French or English wording',issue:'What is wrong?',incorrect:'Information is incorrect',broken_link:'Link does not work',out_of_date:'Information is out of date',missing:'Information is missing',language_problem:'Wording needs a change',proposal:'Suggested value (optional)',office:'I work for this records office.',officeNote:'We check reports from offices by using their official contact details. We do this before we mark them as confirmed. You do not need to give a staff name or email here.',privacy:'These choices go to the project team only when you select Send. Leave out names, birth dates and health details. This service stores no accounts, comments, files or IP addresses. We review reports before we show grouped results.',consent:'I agree to send these choices for review and grouped summaries.',send:'Send for review →',clear:'Clear choices',aggregateTitle:'What people report',aggregateNote:'We show a summary for each three-month period only after we review at least 10 reports for the same place. We round the numbers. These are reports of what people experienced, not wait times the place has promised.',back:'Back to the guide',noSummaries:'No community summaries have been published yet.',noSuggestion:'No suggested value',email:'Email',phone:'Phone',fax:'Fax',mail:'Mail',in_person:'In person',digital:'Digital',paper:'Paper',both:'Digital and paper',active:'Open',closedPlace:'Closed',moved:'Moved',merged:'Joined another organization',chooseFirst:'Choose a place before sending.',preparing:'Preparing your report…',sent:'Received for review. Keep this code if you need to ask us to remove it: ',failed:'Your report was not sent. Please try again later.',reports:'At least {n} reports',medianDays:'Typical first reply: about {n} days',medianFee:'Typical amount charged: about CAD {n}',notEnough:'Too few known values to show a typical amount or wait.',feeProposal:'Suggested cost in Canadian dollars (optional)',daysProposal:'Suggested reply time in days (optional)',languageLabel:'Lire en français'},
fr:{skip:'Aller au contenu',heading:'Aidez-nous à améliorer le guide',closed:'La collecte de commentaires n’est pas encore ouverte.',intro:'Dites-nous comment votre demande s’est passée ou signalez un renseignement à corriger.',chooseOutcome:'Partager le résultat d’une demande',chooseCorrection:'Proposer une correction',place:'À quel endroit avez-vous demandé vos documents?',choosePlace:'Choisir un endroit',record:'Quel type de document?',month:'Quand avez-vous envoyé la demande?',outcome:'Quel a été le résultat?',received:'Documents reçus',partial:'Une partie des documents reçue',refused:'Demande refusée',no_reply:'Pas encore de réponse',days:'Nombre de jours avant la première réponse (facultatif)',fee:'Montant facturé en dollars canadiens (facultatif)',field:'Quel renseignement faut-il corriger?',route:'Comment faire la demande',portal:'Lien du portail',form:'Formulaire de demande',contact:'Coordonnées du bureau',feeField:'Coût',reply_time:'Délai de réponse',format:'Format des documents',status:'Endroit fermé ou déménagé',translation:'Texte en français ou en anglais',issue:'Quel est le problème?',incorrect:'Renseignement incorrect',broken_link:'Lien qui ne fonctionne pas',out_of_date:'Renseignement périmé',missing:'Renseignement manquant',language_problem:'Texte à corriger',proposal:'Valeur proposée (facultatif)',office:'Je travaille pour ce bureau des dossiers.',officeNote:'Nous vérifions les signalements des bureaux à partir de leurs coordonnées officielles avant de les confirmer. Aucun nom ni courriel de membre du personnel n’est demandé ici.',privacy:'Ces choix sont envoyés à l’équipe du projet uniquement quand vous sélectionnez Envoyer. N’incluez aucun nom, date de naissance ou renseignement sur la santé. Ce service ne conserve aucun compte, commentaire, fichier joint ni adresse IP. Les signalements sont examinés avant la publication de résumés regroupés.',consent:'J’accepte d’envoyer ces choix pour examen et pour les résumés regroupés.',send:'Envoyer pour examen →',clear:'Effacer les choix',aggregateTitle:'Ce que les gens rapportent',aggregateNote:'Nous publions un résumé par période de trois mois après avoir revu au moins 10 signalements pour le même lieu. Les nombres sont arrondis. Ce sont des expériences rapportées, pas les délais promis par ce lieu.',back:'Retour au guide',noSummaries:'Aucun résumé des signalements n’a encore été publié.',noSuggestion:'Aucune valeur proposée',email:'Courriel',phone:'Téléphone',fax:'Télécopieur',mail:'Poste',in_person:'En personne',digital:'Numérique',paper:'Papier',both:'Numérique et papier',active:'Ouvert',closedPlace:'Fermé',moved:'Déménagé',merged:'Intégré à un autre organisme',chooseFirst:'Choisissez un endroit avant d’envoyer.',preparing:'Préparation de votre signalement…',sent:'Reçu pour examen. Gardez ce code pour nous demander de le supprimer : ',failed:'Votre signalement n’a pas été envoyé. Réessayez plus tard.',reports:'Au moins {n} signalements',medianDays:'Première réponse habituelle : environ {n} jours',medianFee:'Montant habituel facturé : environ {n} $ CA',notEnough:'Trop peu de valeurs connues pour indiquer un montant ou un délai habituel.',feeProposal:'Coût proposé en dollars canadiens (facultatif)',daysProposal:'Délai proposé en jours (facultatif)',languageLabel:'Read in English'}};
let lang=/^#lang=fr$/.test(location.hash)?'fr':'en',kind='outcome',place='',busy=false,worker;
copy.en.monthOnly='Month';copy.fr.monthOnly='Mois';copy.en.yearOnly='Year';copy.fr.yearOnly='Année';
copy.en.privateContact='Contact the project team';copy.fr.privateContact='Contacter l’équipe du projet';
const t=key=>copy[lang][key]||copy.en[key]||key;
const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;return o;};
function enabled(){return config.enabled===true&&typeof config.api_origin==='string'&&/^https:\/\/[a-z0-9.-]+(?::443)?$/.test(config.api_origin);}
function controls(){
  $('fields').disabled=!enabled()||busy;
  for(const id of ['record','month','year','outcome','days','fee'])$(id).disabled=kind!=='outcome'||!enabled()||busy;
  for(const id of ['correction-field','issue','proposal-choice','proposal-number','office'])$(id).disabled=kind!=='correction'||!enabled()||busy;
  if($('outcome').value==='no_reply'){$('days').value='';$('days').disabled=true;}
}
function suggestion(){
  const field=$('correction-field').value,sets={route:['portal','form','email','phone','fax','mail','in_person'],format:['digital','paper','both'],status:['active','closed','moved','merged']};
  const current=$('proposal-choice').value; $('proposal-choice').replaceChildren(option('',t('noSuggestion')));
  for(const value of sets[field]||[])$('proposal-choice').append(option(value,t(value==='closed'?'closedPlace':value)));
  if((sets[field]||[]).includes(current))$('proposal-choice').value=current;
  const numeric=['fee','reply_time'].includes(field);$('proposal-number').hidden=!numeric;$('proposal-choice').hidden=numeric;
  $('proposal-label').hidden=!numeric&&!sets[field];
  $('proposal-label').querySelector('span').textContent=t(field==='fee'?'feeProposal':field==='reply_time'?'daysProposal':'proposal');
  $('proposal-number').min='0';$('proposal-number').max=field==='fee'?'5000':'730';$('proposal-number').step=field==='fee'?'0.01':'1';
}
function renderAggregates(){
  const box=$('aggregates');box.replaceChildren();let count=0;
  for(const report of window.OpenDossierFeedbackAggregates||[])for(const row of report.rows){
    const known=data.places.find(item=>item.id===row.custodian_id);if(!known)continue;
    const card=document.createElement('article');card.className='aggregate';const heading=document.createElement('h3');heading.textContent=known[lang];card.append(heading);
    const append=text=>{const p=document.createElement('p');p.textContent=text;card.append(p);};
    const year=Number(report.cohort.slice(0,4)),quarter=Number(report.cohort.slice(-1)),month=(quarter-1)*3;
    const formatter=new Intl.DateTimeFormat(lang==='fr'?'fr-CA':'en-CA',{month:'long',timeZone:'UTC'});
    const period=`${formatter.format(new Date(Date.UTC(year,month,1)))}–${formatter.format(new Date(Date.UTC(year,month+2,1)))} ${year}`;
    append(`${period} · ${t('reports').replace('{n}',row.reports_at_least)}`);
    if(row.median_days_rounded_5!==null)append(t('medianDays').replace('{n}',row.median_days_rounded_5));
    if(row.median_fee_cad_rounded_5!==null)append(t('medianFee').replace('{n}',row.median_fee_cad_rounded_5));
    if(row.median_days_rounded_5===null&&row.median_fee_cad_rounded_5===null)append(t('notEnough'));
    box.append(card);count++;
  }
  if(!count){const p=document.createElement('p');p.textContent=t('noSummaries');box.append(p);}
}
function translate(){
  document.documentElement.lang=lang;document.title=`${t('heading')} · ${window.OpenDossierConfig.name}`;
  $('brand').textContent=window.OpenDossierConfig.name;
  for(const node of document.querySelectorAll('[data-t]'))node.textContent=t(node.dataset.t);
  $('language').textContent=lang==='en'?'Français':'English';$('language').lang=lang==='en'?'fr':'en';$('language').href=lang==='en'?'#lang=fr':'#lang=en';$('language').setAttribute('aria-label',t('languageLabel'));
  for(const id of ['home','privacy-link'])$(id).href=`../index.html#lang=${lang}`;
  $('form-title').textContent=t(kind==='outcome'?'chooseOutcome':'chooseCorrection');
  const month=$('month').value;$('month').replaceChildren(...Array.from({length:12},(_,i)=>option(String(i+1).padStart(2,'0'),new Intl.DateTimeFormat(lang==='fr'?'fr-CA':'en-CA',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,1))))));if(month)$('month').value=month;
  const record=$('record').value;$('record').replaceChildren(...data.record_types.map(item=>option(item.id,item[lang])));if(record)$('record').value=record;
  $('places').replaceChildren();
  for(const item of [...data.places].sort((a,b)=>a[lang].localeCompare(b[lang],lang))){
    const label=document.createElement('label');label.className='check';const input=document.createElement('input');input.type='radio';input.name='place';input.value=item.id;input.checked=place===item.id;
    const span=document.createElement('span');span.textContent=item[lang];label.append(input,span);$('places').append(label);
    input.addEventListener('change',()=>{place=item.id;$('place-choice').textContent=item[lang];$('place-picker').open=false;$('place-choice').focus();});
  }
  const chosen=data.places.find(item=>item.id===place);$('place-choice').textContent=chosen?chosen[lang]:t('choosePlace');
  suggestion();controls();renderAggregates();
}
function choose(value){kind=value;$('report').hidden=false;$('outcome-fields').hidden=kind!=='outcome';$('correction-fields').hidden=kind!=='correction';
  for(const item of ['outcome','correction'])$('choose-'+item).setAttribute('aria-pressed',String(kind===item));
  $('form-title').textContent=t(kind==='outcome'?'chooseOutcome':'chooseCorrection');controls();}
function clear(){ $('report').reset();place='';$('place-picker').open=false;$('message').textContent='';translate();}
function solve(challenge){return new Promise((resolve,reject)=>{
  worker=new Worker('proof-worker.js');const timeout=setTimeout(()=>{worker.terminate();reject(new Error('proof_timeout'));},65000);
  worker.onmessage=({data:value})=>{clearTimeout(timeout);worker.terminate();worker=null;if(!Number.isInteger(value.counter))reject(new Error('proof_failed'));else resolve({token:challenge.token,counter:value.counter});};
  worker.onerror=()=>{clearTimeout(timeout);worker.terminate();worker=null;reject(new Error('proof_failed'));};worker.postMessage(challenge);
});}
async function request(path,body){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(config.api_origin+path,{method:body?'POST':'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:controller.signal,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
    if(response.status!==(body?202:200))throw new Error('request_failed');
    return await response.json();
  }finally{clearTimeout(timeout);}
}
$('report').addEventListener('submit',async event=>{
  event.preventDefault();if(!enabled()||busy)return;
  if(!place){$('message').textContent=t('chooseFirst');$('place-choice').focus();return;}
  const number=id=>$(id).value===''?null:Number($(id).value);
  let payload;
  if(kind==='outcome')payload={custodian_id:place,record_type_id:$('record').value,request_month:`${$('year').value}-${$('month').value}`,reply_days:number('days'),fee_cents:number('fee')===null?null:Math.round(number('fee')*100),outcome:$('outcome').value};
  else{const field=$('correction-field').value;payload={custodian_id:place,field,issue:$('issue').value,proposal:field==='fee'?(number('proposal-number')===null?null:Math.round(number('proposal-number')*100)):field==='reply_time'?number('proposal-number'):['route','format','status'].includes(field)?$('proposal-choice').value||null:null,reporter_role:$('office').checked?'office':'public'};}
  const report={version:1,kind,language:lang,consent:$('consent').checked,payload};busy=true;controls();$('message').textContent=t('preparing');
  try{
    const challenge=await request('/api/feedback/challenge');report.proof=await solve(challenge);
    const response=await request('/api/feedback/submissions',report);
    if(response.accepted!==true||!/^[a-f0-9]{32}$/.test(response.receipt))throw new Error('invalid_acknowledgement');
    clear();$('message').textContent=t('sent')+response.receipt;
  }catch(_){$('message').textContent=t('failed');}finally{busy=false;controls();}
});
$('choose-outcome').onclick=()=>choose('outcome');$('choose-correction').onclick=()=>choose('correction');$('clear').onclick=clear;
$('language').onclick=event=>{event.preventDefault();lang=lang==='en'?'fr':'en';history.replaceState(null,'','#lang='+lang);translate();};$('outcome').onchange=controls;
$('correction-field').onchange=()=>{$('proposal-number').value='';$('proposal-choice').value='';suggestion();};
const today=new Date();$('year').min=String(today.getUTCFullYear()-3);$('year').max=String(today.getUTCFullYear());
$('closed').hidden=enabled();
if(enabled()&&config.contact_url){try{const contact=new URL(config.contact_url);if(contact.protocol==='https:'&&!contact.search&&!contact.hash&&!contact.username&&!contact.password){$('private-contact').href=contact.href;$('contact-line').hidden=false;}}catch(_){}}
translate();
})();
