(() => {
'use strict';
const $=id=>document.getElementById(id), lang=()=>$('language').value==='fr'?'fr':'en';
const pick=v=>v[lang()] || v.en, pair=(en,fr)=>({en,fr});
const text={
 tab:pair('Plan a records request','Préparer une demande'),
 title:pair('From a care visit to a records request.','Des soins reçus à une demande de dossier.'),
 intro:pair('Choose a fictional journey. Find likely record holders, check their sources, and prepare a letter.','Choisissez un parcours fictif. Repérez les dépositaires probables, consultez leurs sources et préparez une lettre.'),
 care:pair('1 · Where were the records created?','1 · Où les documents ont-ils été créés ?'),
 build:pair('Build my checklist','Créer ma liste'),
 checklist:pair('2 · Your records checklist','2 · Votre liste de documents'),
 likely:pair('Likely holder','Dépositaire probable'),
 uncertain:pair('What to confirm','À confirmer'),
 path:pair('Access pathway','Démarche d’accès'),
 source:pair('Official source','Source officielle'),
 letters:pair('3 · Prepare draft letters','3 · Préparer les brouillons de lettres'),
 local:pair('Optional: fill fictional details for this demo. Values stay in this tab’s memory and are cleared on reload or when you change journeys. No autosave. Downloading or printing creates a copy you control.','Facultatif : saisissez des données fictives pour cette démonstration. Elles restent en mémoire dans cet onglet et sont effacées au rechargement ou au changement de parcours. Aucun enregistrement automatique. Le téléchargement ou l’impression crée une copie sous votre contrôle.'),
 clear:pair('Clear fictional details','Effacer les données fictives'),
 draft:pair('PHIPA access-request letter','Lettre de demande d’accès en vertu de la LPRPS'),
 download:pair('Download letter (.txt)','Télécharger la lettre (.txt)'),
 print:pair('Print letter','Imprimer la lettre'),
 none:pair('Choose at least one place that provided care.','Choisissez au moins un lieu de soins.'),
 question:pair('Have an access question?','Une question sur l’accès ?'),
 qintro:pair('Synthetic administrative questions only. This local check clears your text and points to saved answers; live answers are not available yet.','Questions administratives fictives uniquement. Ce contrôle local efface votre texte et propose les réponses enregistrées; les réponses en direct ne sont pas encore disponibles.'),
 qlabel:pair('Question (no personal details)','Question (aucun renseignement personnel)'),
 qcheck:pair('Check question locally','Vérifier la question localement'),
 qexample:pair('Use a synthetic example','Utiliser un exemple fictif'),
 saved:pair('Explore saved answers','Explorer les réponses enregistrées'),
 privacy_block:pair('This text is outside the permitted synthetic examples. Do not enter personal information. Text cleared; nothing sent or saved.','Ce texte sort du cadre des exemples fictifs permis. Ne saisissez aucun renseignement personnel. Texte effacé; rien n’a été envoyé ni enregistré.'),
 clinical_abstention:pair('This navigator cannot interpret results, diagnose or recommend treatment. Text cleared; nothing sent or saved.','Cet outil ne peut ni interpréter des résultats, ni poser un diagnostic, ni recommander un traitement. Texte effacé; rien n’a été envoyé ni enregistré.'),
 replay_only:pair('The synthetic access question passed the local guard. Explore a guided journey or a saved answer. No live answer was generated; text cleared.','La question fictive sur l’accès a passé le contrôle local. Explorez un parcours ou une réponse enregistrée. Aucune réponse en direct n’a été générée; texte effacé.'),
 unavailable:pair('Journey content could not load. No information was sent. Reload the local demo.','Impossible de charger les parcours. Aucun renseignement n’a été envoyé. Rechargez la démonstration locale.')
};
const journeys=[
 {id:'discharge',title:pair('After discharge from TOH','Après un congé de L’Hôpital d’Ottawa'),desc:pair('Bring a discharge summary and test results to a family-doctor follow-up.','Préparer le sommaire de congé et les résultats pour le suivi avec le médecin de famille.')},
 {id:'chronic',title:pair('Prepare for a specialist visit','Préparer une visite chez un spécialiste'),desc:pair('Gather hospital, laboratory and imaging records from several places.','Rassembler les dossiers de l’hôpital, du laboratoire et de la clinique d’imagerie.')},
 {id:'montfort',title:pair('Care at Montfort · en français','Des soins à Montfort · en français'),desc:pair('Follow a French-language route to hospital records.','Suivre une démarche en français pour obtenir les dossiers de l’hôpital.')}
];
let data, selected=null, choices={}, plan=[], personal={}, questionStatus='', built=false;
const fields=[['name',pair('Fictional name','Nom fictif')],['dob',pair('Fictional date of birth','Date de naissance fictive')],['healthcard',pair('Fictional health card number (optional)','Numéro de carte Santé fictif (facultatif)')],['from',pair('Care dates: from (fictional)','Dates des soins : début fictif')],['to',pair('Care dates: to (fictional)','Dates des soins : fin fictive')],['contact',pair('Fictional reply contact','Coordonnées fictives pour la réponse')]];
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function add(parent,tag,value,cls){const n=el(tag,value,cls);parent.append(n);return n;}
function button(parent,label,id,fn,cls='quiet'){const n=add(parent,'button',label,cls);n.type='button';n.id=id;n.addEventListener('click',fn);return n;}
function status(parent,card){if(!card.draft)return;const a=add(parent,'a',pick(data.draft_label),'journey-status draft-status');a.href=card.sources[0];a.target='_blank';a.rel='noopener noreferrer';}
function links(parent,card){const box=add(parent,'div',undefined,'journey-links');card.sources.forEach((u,i)=>{try{const url=new URL(u);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return;const a=add(box,'a',pick(text.source)+' '+(i+1)+' ↗','source-link');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';}catch{ /* omit unsafe edited links */ }});}
function name(card){return pick(card.name);}
function recordNames(item){return item.records.map(k=>pick(data.record_types[k]));}
function selectControl(parent,id,label,options,initial){const box=add(parent,'div');const lab=add(box,'label',pick(label));lab.setAttribute('for','journey-'+id);const select=add(box,'select');select.id='journey-'+id;options.forEach(([v,t])=>{const o=add(select,'option',pick(t));o.value=v;});choices[id]??=initial;select.value=choices[id];select.addEventListener('change',()=>{choices[id]=select.value;plan=[];built=false;personal={};renderResults();});}
const testOptions=[['both',pair('Lab results and imaging','Laboratoire et imagerie')],['labs',pair('Lab results','Résultats de laboratoire')],['images',pair('Imaging reports and images','Rapports et images d’imagerie')],['none',pair('No additional tests','Aucun autre examen')]];
function renderGuide(){const box=$('journey-guide');box.replaceChildren();box.hidden=!selected;if(!selected)return;add(box,'h2',pick(text.care));
 add(box,'p',pick(pair('Choose places and record types only. No name, diagnosis or dates are needed here.','Choisissez seulement les lieux et les types de documents. Aucun nom, diagnostic ou date n’est nécessaire ici.')),'muted');
 const controls=add(box,'div',undefined,'journey-controls');
 if(selected==='chronic'){
  selectControl(controls,'hospital',pair('Hospital','Hôpital'),[['ottawa-hospital',data.custodians['ottawa-hospital'].name],['montfort',data.custodians.montfort.name],['none',pair('No hospital records needed','Aucun dossier hospitalier requis')]],'ottawa-hospital');
  selectControl(controls,'lab',pair('Laboratory','Laboratoire'),[['both',pair('LifeLabs and Dynacare','LifeLabs et Dynacare')],['lifelabs',pair('LifeLabs','LifeLabs')],['dynacare',pair('Dynacare','Dynacare')],['none',pair('No laboratory records needed','Aucun dossier de laboratoire requis')]],'both');
  selectControl(controls,'imaging',pair('Imaging clinic','Clinique d’imagerie'),[['xin-509312c82450',pair('Canadian Diagnostic Network (CDN)','Canadian Diagnostic Network (CDN)')],['xin-802ea52092ac',pair('Merivale Medical Imaging','Merivale Medical Imaging')],['none',pair('No separate imaging clinic','Aucune clinique d’imagerie distincte')]],'xin-509312c82450');
 } else {
  add(controls,'p',pick(text.likely)+': '+name(data.custodians[selected==='montfort'?'montfort':'ottawa-hospital']));
  if(selected==='montfort')selectControl(controls,'encounter',pair('Hospital visit','Visite à l’hôpital'),[['discharge_summaries',pair('Hospital stay / discharge','Séjour / congé de l’hôpital')],['emergency_notes',pair('Emergency visit','Visite à l’urgence')],['specialist_consults',pair('Specialist appointment','Consultation spécialisée')]],'discharge_summaries');
  selectControl(controls,'tests',pair('Tests performed at this hospital','Examens effectués à cet hôpital'),testOptions,'both');
 }
 button(box,pick(text.build),'journey-build',()=>{buildPlan();renderResults();$('journey-results').focus();},'primary');
}
function buildPlan(){plan=[];personal={};built=true;const push=(id,records)=>{if(data.custodians[id])plan.push({id,records});};
 if(selected==='chronic'){
  push(choices.hospital,['specialist_consults','lab_results','diagnostic_imaging']);
  if(choices.lab==='both'){push('lifelabs',['lab_results']);push('dynacare',['lab_results']);}else push(choices.lab,['lab_results']);
  push(choices.imaging,['diagnostic_imaging']);
 }else{const records=[selected==='montfort'?choices.encounter:'discharge_summaries'];if(['both','labs'].includes(choices.tests))records.push('lab_results');if(['both','images'].includes(choices.tests))records.push('diagnostic_imaging');push(selected==='montfort'?'montfort':'ottawa-hospital',records);}
}
function letter(item){const card=data.custodians[item.id];const values={recipient:pick(card.recipient),organization:name(card),records:recordNames(item).map(x=>'• '+x).join('\n')};
 fields.forEach(([id,label])=>{values[id]=(personal[id]||'').trim()||'['+pick(label)+']';});
 const body=pick(data.letter_template).replace(/\{(\w+)\}/g,(_,key)=>values[key]||'');
 return [pick(text.draft),pick(pair('Not legal advice','Aucun conseil juridique')),...(card.draft?[pick(data.draft_label)]:[]),'',body,'',...card.sources, data.letter_source].join('\n');
}
function updateLetters(){for(const item of plan){const node=$('letter-'+item.id);if(node)node.textContent=letter(item);}}
function clearPersonal(){personal={};for(const [id]of fields){if($('local-'+id))$('local-'+id).value='';}updateLetters();$('journey-print').replaceChildren();document.body.classList.remove('printing-letter');}
function download(item){const blob=new Blob([letter(item)],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='records-request-'+item.id+'-'+lang()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function print(item){$('journey-print').replaceChildren(el('pre',letter(item)));document.body.classList.add('printing-letter');try{window.print();}finally{document.body.classList.remove('printing-letter');$('journey-print').replaceChildren();}}
function renderResults(){const box=$('journey-results');box.replaceChildren();box.hidden=!built;if(!plan.length){if(built)add(box,'p',pick(text.none));return;}
 add(box,'h2',pick(text.checklist));add(box,'p',pick(pair('Ask the receiving clinician which records to bring from each location.','Demandez au professionnel qui vous recevra quels documents apporter de chaque lieu de soins.')),'muted');
 const list=add(box,'div',undefined,'journey-checklist');
 for(const item of plan){const card=data.custodians[item.id],entry=add(list,'article',undefined,'card checklist-item');add(entry,'h3',name(card));status(entry,card);const ul=add(entry,'ul');recordNames(item).forEach(r=>add(ul,'li',r));add(entry,'p',pick(text.uncertain)+': '+pick(card.uncertainty),'small');links(entry,card);}
 const paths=add(box,'div',undefined,'journey-pathways');
 for(const item of plan){const card=data.custodians[item.id],entry=add(paths,'article',undefined,'card journey-pathway');add(entry,'h3',pick(text.path)+' · '+name(card));status(entry,card);const ol=add(entry,'ol');pick(card.steps).forEach(step=>add(ol,'li',step));if(pick(card.contact))add(entry,'p',pick(card.contact));links(entry,card);}
 add(box,'h2',pick(text.letters));add(box,'p',pick(text.local),'notice');
 const editor=add(box,'div',undefined,'card letter-editor'),inputs=add(editor,'div',undefined,'journey-controls');
 for(const[id,label]of fields){const wrap=add(inputs,'div'),lab=add(wrap,'label',pick(label));lab.setAttribute('for','local-'+id);const input=add(wrap,'input');input.id='local-'+id;input.type='text';input.maxLength=120;input.autocomplete='off';input.spellcheck=false;input.value=personal[id]||'';input.addEventListener('input',()=>{personal[id]=input.value.slice(0,120);updateLetters();});}
 button(editor,pick(text.clear),'clear-letter-fields',clearPersonal);
 for(const item of plan){const card=data.custodians[item.id],entry=add(box,'article',undefined,'card letter-card');add(entry,'h3',name(card));status(entry,card);add(entry,'p',pick(text.draft),'small');links(entry,card);const pre=add(entry,'pre',letter(item),'letter-preview');pre.id='letter-'+item.id;const actions=add(entry,'div',undefined,'letter-actions');button(actions,pick(text.download),'download-'+item.id,()=>download(item),'primary');button(actions,pick(text.print),'print-'+item.id,()=>print(item));}
}
function screen(value,language){if(!data||!['en','fr'].includes(language)||typeof value!=='string'||Array.from(value).length<5||Array.from(value).length>400)return'privacy_block';
 if(/[\p{N}\x00-\x1f@:/\\=<>\[\]{}]/u.test(value)||/\p{Cf}/u.test(value.normalize('NFKC')))return'privacy_block';
 const normalized=value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/['’\-]/g,' ').replace(/^[ ?.]+|[ ?.]+$/g,'').replace(/\s+/g,' ');
 const matches=kind=>data.privacy_rules[kind][language].some(p=>new RegExp('^(?:'+p+')$','u').test(normalized));
 return matches('clinical')?'clinical_abstention':matches('administrative')?'replay_only':'privacy_block';
}
function renderQuestions(){const box=$('journey-question');box.replaceChildren();add(box,'h2',pick(text.question));add(box,'p',pick(text.qintro),'muted');const label=add(box,'label',pick(text.qlabel));label.setAttribute('for','journey-question-input');const input=add(box,'textarea');input.id='journey-question-input';input.maxLength=400;input.rows=3;input.autocomplete='off';input.spellcheck=false;
 const actions=add(box,'div',undefined,'letter-actions');button(actions,pick(text.qexample),'journey-question-example',()=>{input.value=lang()==='fr'?'Comment demander mon dossier?':'How do I request records?';});
 button(actions,pick(text.qcheck),'journey-question-check',()=>{const value=input.value;input.value='';questionStatus=screen(value,lang());$('journey-question-result').textContent=pick(text[questionStatus]);},'primary');
 const result=add(box,'p',questionStatus?pick(text[questionStatus]):'');result.id='journey-question-result';result.setAttribute('role','status');button(box,pick(text.saved),'journey-saved',()=>window.NavigatorDemo.view('replay'));
}
function render(){if(!data)return;$('tab-journeys').textContent=pick(text.tab);$('journey-title').textContent=pick(text.title);$('journey-intro').textContent=pick(text.intro);const home=$('journey-options');home.replaceChildren();
 for(const j of journeys){const card=add(home,'div',undefined,'card journey-choice');const b=button(card,pick(j.title),'choose-'+j.id,()=>{selected=j.id;choices={};plan=[];built=false;clearPersonal();questionStatus='';if(j.id==='montfort'){$('language').value='fr';$('language').dispatchEvent(new Event('change'));}render();$('journey-guide').focus();},'journey-select');b.setAttribute('aria-pressed',String(selected===j.id));add(card,'p',pick(j.desc),'muted');}
 renderGuide();renderResults();renderQuestions();
}
window.addEventListener('pagehide',()=>{clearPersonal();if($('journey-question-input'))$('journey-question-input').value='';});
window.addEventListener('pageshow',event=>{if(event.persisted)clearPersonal();});
$('language').addEventListener('change',()=>{questionStatus='';render();});
const ready=(async()=>{try{data=window.NAV_STATIC?window.NAV_STATIC.journeys:await(await fetch('/api/journeys',{cache:'no-store'})).json();if(!data||data.model_calls!==0)throw Error('invalid_bundle');render();window.NavigatorDemo.view('journeys');}catch{$('journey-intro').textContent=pick(text.unavailable);}})();
window.NavigatorJourneys={ready,screen};
})();
