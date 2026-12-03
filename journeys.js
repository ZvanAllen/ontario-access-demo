(() => {
'use strict';
const $=id=>document.getElementById(id), lang=()=>document.documentElement.lang==='fr'?'fr':'en';
const pick=v=>v[lang()] || v.en, pair=(en,fr)=>({en,fr});
const text={
 tab:pair('Examples','Exemples'),
 title:pair('Get the records you need.','Obtenez les dossiers dont vous avez besoin.'),
 intro:pair('Choose an example to find records and prepare a request.','Choisissez un exemple pour trouver des dossiers et préparer une demande.'),
 care:pair('1 · Where were the records created?','1 · Où les documents ont-ils été créés ?'),
 build:pair('Build my checklist','Créer ma liste'),
 checklist:pair('2 · Your records checklist','2 · Votre liste de documents'),
 likely:pair('Place to ask','Lieu où demander'),
 uncertain:pair('What to confirm','À confirmer'),
 path:pair('How to get your records','Comment obtenir vos documents'),
 source:pair('Official source','Source officielle'),
 letters:pair('3 · Prepare your letters','3 · Préparer vos lettres'),
 local:pair('Fill the fields you need, or leave the placeholders to complete later. These fields stay in this tab until you choose to download or print.','Remplissez les champs utiles ou laissez-les à remplir plus tard. Ces champs restent dans cet onglet jusqu’au téléchargement ou à l’impression que vous choisissez.'),
 clear:pair('Clear fields','Effacer les champs'),
 draft:pair('Health records request letter','Lettre de demande de dossier de santé'),
 download:pair('Download letter (.txt)','Télécharger la lettre (.txt)'),
 print:pair('Print letter','Imprimer la lettre'),
 none:pair('Choose at least one place that provided care.','Choisissez au moins un lieu de soins.'),
 unavailable:pair('The examples could not load. Reload the page.','Impossible de charger les exemples. Rechargez la page.')
};
const journeys=[
 {id:'discharge',title:pair('After a hospital stay','Après un séjour à l’hôpital'),desc:pair('Get your discharge summary and test results from The Ottawa Hospital for a follow-up visit.','Obtenez votre sommaire de congé et vos résultats de L’Hôpital d’Ottawa pour une visite de suivi.')},
 {id:'chronic',title:pair('Prepare for a specialist visit','Préparer une visite chez un spécialiste'),desc:pair('Get hospital, lab and scan records from each place where you had care.','Rassembler les dossiers de l’hôpital, du laboratoire et de la clinique d’imagerie.')},
 {id:'montfort',title:pair('Care at Montfort · en français','Des soins à Montfort · en français'),desc:pair('Follow a French-language route to hospital records.','Suivre une démarche en français pour obtenir les dossiers de l’hôpital.')}
];
let data, compatibilityRegistry=null, blockedPlans=[], selected=null, choices={}, plan=[], personal={}, questionStatus='', built=false;
const fields=[['name',pair('Name','Nom')],['dob',pair('Date of birth','Date de naissance')],['healthcard',pair('Health card number (only if required)','Numéro de carte Santé (seulement si exigé)')],['from',pair('Care dates: from','Dates des soins : début')],['to',pair('Care dates: to','Dates des soins : fin')],['contact',pair('Reply contact','Coordonnées pour la réponse')]];
function el(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function add(parent,tag,value,cls){const n=el(tag,value,cls);parent.append(n);return n;}
function button(parent,label,id,fn,cls='quiet'){const n=add(parent,'button',label,cls);n.type='button';n.id=id;n.addEventListener('click',fn);return n;}
function status(parent,card){window.NavigatorProduct.addReviewStatus(parent,card,card.sources);}
function usable(card){return Number(card.verification_level??(card.draft?0:3))>=1;}
function links(parent,card){const box=add(parent,'div',undefined,'journey-links');card.sources.forEach((u,i)=>{const a=window.NavigatorProduct.sourceLink(u,pick(text.source)+' '+(i+1),name(card));if(a)box.append(a);});window.NavigatorProduct.addProblemLink(box,card.id);}
function name(card){return pick(card.name);}
function recordNames(item){return item.records.map(k=>pick(data.record_types[k]));}
function focusResults(){const results=$('journey-results'),target=results.querySelector('h2')||results;target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}
function selectControl(parent,id,label,options,initial){const box=add(parent,'div');const lab=add(box,'label',pick(label));lab.setAttribute('for','journey-'+id);const select=add(box,'select');select.id='journey-'+id;options.forEach(([v,t])=>{const o=add(select,'option',pick(t));o.value=v;});choices[id]??=initial;select.value=choices[id];if(id==='imaging'){const summary=add(box,'p',pick(options.find(o=>o[0]===choices[id])?.[1]||pair('','')),'selection-summary');summary.id='journey-imaging-selection';select.setAttribute('aria-describedby',summary.id);for(const option of select.children)if(option.value===choices[id])option.textContent=pick(pair('Selected place below','Lieu choisi ci-dessous'));}select.addEventListener('change',()=>{choices[id]=select.value;plan=[];built=false;personal={};renderGuide();renderResults();$('journey-'+id)?.focus();});}
const testOptions=[['both',pair('Lab results and imaging','Laboratoire et imagerie')],['labs',pair('Lab results','Résultats de laboratoire')],['images',pair('Imaging reports and images','Rapports et images d’imagerie')],['none',pair('No additional tests','Aucun autre examen')]];
function renderGuide(){const box=$('journey-guide');box.replaceChildren();box.hidden=!selected;if(!selected)return;add(box,'h2',pick(text.care));
 add(box,'p',pick(pair('Choose the place and record types for this request.','Choisissez le lieu et les types de documents pour cette demande.')),'muted');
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
 button(box,pick(text.build),'journey-build',()=>{buildPlan();renderResults();focusResults();},'primary');
}
function buildPlan(){plan=[];blockedPlans=[];personal={};built=true;const push=(id,records)=>{if(!data.custodians[id])return;const allowed=[];for(const record of records){const check=window.NavigatorCompatibility.classify(compatibilityRegistry,id,record);if(check.status==='unsupported')blockedPlans.push({id,record,...check});else allowed.push(record);}if(allowed.length)plan.push({id,records:allowed});};
 if(selected==='chronic'){
  push(choices.hospital,['specialist_consults','lab_results','diagnostic_imaging']);
  if(choices.lab==='both'){push('lifelabs',['lab_results']);push('dynacare',['lab_results']);}else push(choices.lab,['lab_results']);
  push(choices.imaging,['diagnostic_imaging']);
 }else{const records=[selected==='montfort'?choices.encounter:'discharge_summaries'];if(['both','labs'].includes(choices.tests))records.push('lab_results');if(['both','images'].includes(choices.tests))records.push('diagnostic_imaging');push(selected==='montfort'?'montfort':'ottawa-hospital',records);}
}
function permitted(item){return Boolean(compatibilityRegistry&&window.NavigatorCompatibility)&&item.records.every(record=>window.NavigatorCompatibility.classify(compatibilityRegistry,item.id,record).status!=='unsupported');}
function legacyLetterAllowed(item){const row=compatibilityRegistry?.records.find(row=>row.custodian_id===item.id);return Boolean(row&&data.custodians[item.id]&&usable(data.custodians[item.id])&&permitted(item)&&!Object.prototype.hasOwnProperty.call(row,'request_routes'));}
function openPlan(item,record){if(!permitted(item)||!item.records.includes(record)||!usable(data.custodians[item.id]))return;clearPersonal();window.NavigatorFlow?.startIntent({custodian_id:item.id,record_type:record,period:'unsure',for_whom:'self'});}
function letter(item){if(!legacyLetterAllowed(item))throw Error('request_letter_route_required');const card=data.custodians[item.id];const values={recipient:pick(card.recipient),organization:name(card),records:recordNames(item).map(x=>'• '+x).join('\n')};
 fields.forEach(([id,label])=>{values[id]=(personal[id]||'').trim()||'['+pick(label)+']';});
 const body=pick(data.letter_template).replace(/\{(\w+)\}/g,(_,key)=>values[key]||'');
 return [pick(text.draft),pick(pair('This is general information, not legal advice.','Ces renseignements sont généraux et ne constituent pas un avis juridique.')),'',body,'',...card.sources, data.letter_source].join('\n');
}
function updateLetters(){for(const item of plan){const node=$('letter-'+item.id);if(node)node.textContent=letter(item);}}
function clearPersonal(){personal={};for(const [id]of fields){if($('local-'+id))$('local-'+id).value='';}updateLetters();$('journey-print').replaceChildren();document.body.classList.remove('printing-letter');}
function download(item){if(!legacyLetterAllowed(item))return;const blob=new Blob([letter(item)],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='records-request-'+item.id+'-'+lang()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function print(item){if(!legacyLetterAllowed(item))return;$('journey-print').replaceChildren(el('pre',letter(item)));document.body.classList.add('printing-letter');try{window.print();}finally{document.body.classList.remove('printing-letter');$('journey-print').replaceChildren();}}
function renderResults(){const box=$('journey-results');box.replaceChildren();box.hidden=!built;plan=plan.filter(permitted);for(const item of blockedPlans){const note=add(box,'div',undefined,'notice');add(note,'p',name(data.custodians[item.id])+': '+pick(item.reason));for(const id of item.suggestions.slice(0,3)){const row=compatibilityRegistry.records.find(r=>r.custodian_id===id);if(row)button(note,row['name_'+lang()]||row.name_en,'journey-suggest-'+id,()=>window.NavigatorFlow?.startIntent({record_type:item.record,custodian_id:id,period:'unsure',for_whom:'self'}));}}if(!plan.length){if(built)add(box,'p',pick(text.none));return;}
 const heading=add(box,'h2',pick(text.checklist));heading.id='journey-checklist-title';add(box,'p',pick(pair('Ask the person who will see you which files to bring from each place.','Demandez au professionnel qui vous recevra quels documents apporter de chaque lieu de soins.')),'muted');
 const list=add(box,'div',undefined,'journey-checklist');
 for(const item of plan){const card=data.custodians[item.id],entry=add(list,'article',undefined,'card checklist-item');add(entry,'h3',name(card));status(entry,card);if(usable(card)){const ul=add(entry,'ul');recordNames(item).forEach(r=>add(ul,'li',r));add(entry,'p',pick(text.uncertain)+': '+window.NavigatorProduct.readable(pick(card.uncertainty)),'small');}links(entry,card);}
 const guided=plan.filter(item=>usable(data.custodians[item.id]));if(!guided.length)return;
 const paths=add(box,'div',undefined,'journey-pathways');
 for(const item of guided){const card=data.custodians[item.id],entry=add(paths,'article',undefined,'card journey-pathway');add(entry,'h3',pick(text.path)+' · '+name(card));status(entry,card);if(legacyLetterAllowed(item)){const ol=add(entry,'ol',undefined,'timeline');pick(card.steps).forEach(step=>add(ol,'li',window.NavigatorProduct.readable(step)));if(pick(card.contact))add(entry,'p',pick(card.contact));}else{add(entry,'p',pick(pair('Choose a record to see the ways to ask for it.','Choisissez un document pour voir comment le demander.')));const actions=add(entry,'div',undefined,'journey-links');for(const record of item.records)button(actions,pick(data.record_types[record]),'journey-plan-'+item.id+'-'+record,()=>openPlan(item,record));}links(entry,card);}
 const legacy=guided.filter(legacyLetterAllowed);if(!legacy.length)return;
 add(box,'h2',pick(text.letters));add(box,'p',pick(text.local),'local-note');
 const editor=add(box,'div',undefined,'card letter-editor'),inputs=add(editor,'div',undefined,'journey-controls');
 for(const[id,label]of fields){const wrap=add(inputs,'div'),lab=add(wrap,'label',pick(label));lab.setAttribute('for','local-'+id);const input=add(wrap,'input');input.id='local-'+id;input.type='text';input.maxLength=120;input.autocomplete='off';input.spellcheck=false;input.value=personal[id]||'';input.addEventListener('input',()=>{personal[id]=input.value.slice(0,120);updateLetters();});}
 button(editor,pick(text.clear),'clear-letter-fields',clearPersonal);
 for(const item of legacy){const card=data.custodians[item.id],entry=add(box,'article',undefined,'card letter-card');add(entry,'h3',name(card));status(entry,card);add(entry,'p',pick(text.draft),'small');links(entry,card);const pre=add(entry,'pre',letter(item),'letter-preview');pre.id='letter-'+item.id;const actions=add(entry,'div',undefined,'letter-actions');button(actions,pick(text.download),'download-'+item.id,()=>download(item),'primary');button(actions,pick(text.print),'print-'+item.id,()=>print(item));}
}
function screen(value,language){if(!data||!['en','fr'].includes(language)||typeof value!=='string'||Array.from(value).length<5||Array.from(value).length>400)return'privacy_block';
 if(/[\p{N}\x00-\x1f@:/\\=<>\[\]{}]/u.test(value)||/\p{Cf}/u.test(value.normalize('NFKC')))return'privacy_block';
 const normalized=value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/['’\-]/g,' ').replace(/^[ ?.]+|[ ?.]+$/g,'').replace(/\s+/g,' ');
 const matches=kind=>data.privacy_rules[kind][language].some(p=>new RegExp('^(?:'+p+')$','u').test(normalized));
 return matches('clinical')?'clinical_abstention':matches('administrative')?'replay_only':'privacy_block';
}
function renderQuestions(){const box=$('journey-question');box.replaceChildren();add(box,'h2',pick(pair('Need records from another place?','Besoin de dossiers d’un autre lieu ?')));add(box,'p',pick(pair('Find a hospital, clinic or other place in the directory.','Trouvez un hôpital, une clinique ou un autre lieu dans le répertoire.')));button(box,pick(pair('Open the directory','Ouvrir le répertoire')),'journey-find',()=>window.NavigatorProduct.view('registry'),'primary');}
function render(){if(!data)return;$('tab-journeys').textContent=pick(text.tab);$('journey-title').textContent=pick(text.title);$('journey-intro').textContent=pick(text.intro);const home=$('journey-options');home.replaceChildren();
 for(const j of journeys){const card=add(home,'div',undefined,'card journey-choice');const b=button(card,pick(j.title),'choose-'+j.id,()=>{selected=j.id;choices={};plan=[];built=false;clearPersonal();questionStatus='';if(j.id==='montfort'){window.NavigatorProduct.setLanguage('fr');}render();$('journey-guide').focus();},'journey-select');b.setAttribute('aria-pressed',String(selected===j.id));add(card,'p',pick(j.desc),'muted');}
 renderGuide();renderResults();renderQuestions();
}
window.addEventListener('pagehide',()=>{clearPersonal();if($('journey-question-input'))$('journey-question-input').value='';});
window.addEventListener('pageshow',event=>{if(event.persisted)clearPersonal();});
$('language').addEventListener('change',()=>{questionStatus='';render();});
const ready=(async()=>{try{if(window.NAV_STATIC){data=window.NAV_STATIC.journeys;compatibilityRegistry=window.NAV_STATIC.registry;}else{const responses=await Promise.all([fetch('/api/journeys',{cache:'no-store'}),fetch('/api/registry',{cache:'no-store'})]);data=await responses[0].json();compatibilityRegistry=await responses[1].json();}if(!compatibilityRegistry?.records||!window.NavigatorCompatibility||!data||data.model_calls!==0)throw Error('invalid_bundle');render();}catch{$('journey-intro').textContent=pick(text.unavailable);}})();
window.NavigatorJourneys={ready,screen};
})();
