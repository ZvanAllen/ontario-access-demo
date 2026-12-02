/* Local administrative text-to-intent rules. No network, storage or model. */
(function(root){
'use strict';
const normal=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const terms={
 discharge_summaries:['discharge','leaving hospital','hospital stay summary','summary from leaving hospital','conge','resume du sejour','sommaire du sejour','sortie de l hopital'],
 emergency_notes:['emergency','er visit','er notes','urgences','urgence'],
 operative_reports:['surgery','surgical','operation report','operative','chirurgie','operatoire','intervention chirurgicale'],
 pathology:['pathology','pathologie','biopsy','biopsie'],
 lab_results:['blood test','blood tests','blood results','bloodwork','blood work','lab results','laboratory results','labo','analyses','prise de sang','prises de sang','test sanguin','tests sanguins','resultats de laboratoire'],
 diagnostic_imaging:['mri','irm','scan','scans','ct','cat scan','x ray','xray','radiographie','radio','ultrasound','echographie','imaging','imagerie','images','image medicale','tomodensitometrie'],
 specialist_consults:['specialist','specialiste','consultation','consultations'],
 primary_care_chart:['family doctor','family physician','family doctors','family physicians','gp chart','gp records','clinic chart','medecin de famille','dossier du medecin','dossier de clinique','dossier medical complet'],
 medications:['medication','medications','prescription','prescriptions','medicaments','medicament','ordonnance','ordonnances','pharmacy history'],
 immunizations:['vaccine','vaccines','vaccination','vaccinations','immunization','immunizations','immunisation','vaccin','vaccins'],
 mental_health:['mental health','psychiatry','psychiatric','psychiatrie','psychiatrique','sante mentale','psychologie'],
 home_community_care:['home care','soins a domicile','soins communautaires','community care'],
 paramedic_records:['ambulance','ambulancier','ambulanciers','paramedic','paramedics','paramedical'],
 allied_health:['dental','dentist','dentiste','dentaires','dentaire','physio','physiotherapy','physiotherapie','therapy','therapie','occupational therapy','ergotherapie']
};
// Short names are authored aliases, not assertions about record custody.
const aliases={
 'ottawa-hospital':['toh','ottawa hospital','hopital d ottawa'],
 'toh-general':['general','general campus','campus general'],
 'toh-civic':['civic','civic campus','campus civic'],
 'toh-riverside':['riverside','riverside campus','campus riverside'],
 'xin-75b8f3686469':['the royal','le royal','royal ottawa'],
 'montfort':['montfort','monfort'], 'cheo':['cheo'],
 'queensway-carleton':['queensway carleton','queensway','qch'],
 'bruyere':['bruyere'], 'lifelabs':['lifelabs','life labs'], 'dynacare':['dynacare','dyna care'],
 'bio-test-laboratory':['bio test','biotest'], 'byward-family-health-team':['byward','by ward'],
 'west-carleton-family-health-team':['west carleton','wcfht'],
 'ottawa-public-health':['ottawa public health','sante publique ottawa','oph'],
 'ottawa-paramedic':['ottawa paramedic service','service paramedic d ottawa'],
 'ontario-health-at-home':['ontario health at home','ontario health athome','sante a domicile ontario'],
 'xin-509312c82450':['canadian diagnostic network','cdn'],
 'xin-802ea52092ac':['merivale medical imaging','mmi'],
 'family-practice-example':['my family doctor','mon medecin de famille'],
 'pharmacy-pattern':['my pharmacy','ma pharmacie']
};
const areas=['Kanata','Nepean','Orléans','Gloucester','Barrhaven','Manotick','Stittsville','Carp','Ottawa'];
function contains(text,term){return (' '+text+' ').includes(' '+term+' ');}
function oneEdit(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,edits=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length===b.length){if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;}else{i++;j++;}}else if(a.length>b.length)i++;else j++;}return edits+(i<a.length||j<b.length?1:0)<=1;}
function privateInput(text){return /[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(text)||/[@{}<>]|https?:\/\//i.test(text)||/\d[\d\s().-]{6,}\d/u.test(text.normalize('NFKC'))||/\b(?:my name is|je m appelle|date of birth|date de naissance|born on|dob\s*:|ohip|health card|carte sante|mrn|dossier numero|my address|j habite au)\b/.test(normal(text));}
function period(text,now){
 if(/\b(?:cannot remember|don t remember|not sure when|ne me rappelle pas|sais pas quand)\b/.test(text))return'unsure';
 if(/\b(?:more than a year|plus d un an|years ago|annees|long ago)\b/.test(text))return'older';
 if(/\b(?:past six months|past 6 months|six derniers mois|6 derniers mois|last month|mois dernier|last week|semaine derniere|yesterday|hier|recent|recemment)\b/.test(text))return'recent';
 if(/\b(?:past year|last year|derniere annee|l an dernier|annee derniere)\b/.test(text))return'year';
 const today=new Date(now||Date.now());const year=today.getUTCFullYear(),month=today.getUTCMonth()+1;
 const seasons=[[/\b(?:last spring|printemps dernier)\b/,5],[/\b(?:last summer|ete dernier)\b/,8],[/\b(?:last fall|last autumn|automne dernier)\b/,11],[/\b(?:last winter|hiver dernier)\b/,2]];
 for(const[rx,m]of seasons)if(rx.test(text)){const months=month-m+(month<=m?12:0);return months<=6?'recent':'year';}
 const years=[...text.matchAll(/\b(20\d{2}|19\d{2})\b/g)].map(m=>Number(m[1]));if(years.length===1&&years[0]<=year)return years[0]===year?'year':years[0]===year-1?'year':'older';
 return'unsure';
}
function parse(text,registry,options={}){
 const empty={record_type:'',custodian_id:'not-sure',period:'unsure',for_whom:'self',area:'all',care_type:'all'};
 const result={status:'clarify',intent:empty,record_candidates:[],place_candidates:[],missing:[]};
 if(typeof text!=='string'||text.length>600||privateInput(text)){result.status='privacy';return result;}
 const input=normal(text);if(!input){result.missing=['record_type','custodian_id'];return result;}
 if(/\b(?:what does .* mean|interpret|diagnose|do i have|should i take|what treatment|que signifie|interpreter|ai je|quel traitement|dois je prendre)\b/.test(input)){result.status='clinical';return result;}
 const records=(registry?.records||[]).filter(r=>r.type!=='regulator'&&(r.in_scope||r.ottawa||r.entry_kind==='pattern'));
 let places=[];
 for(const row of records){const names=[row.name_en,row.name_fr,...(Array.isArray(row.aliases)?row.aliases:[]),...(aliases[row.custodian_id]||[])].filter(Boolean).map(normal).filter(s=>s.length>=3);
  for(const name of new Set(names))if(contains(input,name)&&!(name==='general'&&/\bgeneral (?:information|question|advice)\b/.test(input)))places.push({id:row.custodian_id,name,parent:row.parent_custodian_id,pattern:row.entry_kind==='pattern'});
 }
 // A full campus name wins over its organization or an alias contained in it.
 places=places.filter(p=>!places.some(q=>p.id!==q.id&&(q.parent===p.id||q.name.length>p.name.length&&contains(q.name,p.name))));
 if(places.some(p=>!p.pattern))places=places.filter(p=>!p.pattern);
 if(!places.length){const words=input.split(' ');for(const[id,names]of Object.entries(aliases)){if(!records.some(r=>r.custodian_id===id))continue;for(const name of names.filter(n=>!n.includes(' ')&&n.length>=6&&!(n==='general'&&/\bgeneral (?:information|question|advice)\b/.test(input))))if(words.some(w=>w.length>=5&&oneEdit(w,name)))places.push({id,name,pattern:false});}}
 result.place_candidates=[...new Set(places.map(p=>p.id))].sort();
 let recordText=' '+input+' ';for(const p of [...places].sort((a,b)=>b.name.length-a.name.length))recordText=recordText.replaceAll(' '+p.name+' ',' ');
 const requested=recordText.trim();
 result.record_candidates=Object.entries(terms).filter(([,words])=>words.some(term=>contains(requested,term))).map(([id])=>id);
 if(!result.record_candidates.length){const words=requested.split(' ');result.record_candidates=Object.entries(terms).filter(([,synonyms])=>synonyms.some(term=>term.length>=7&&!term.includes(' ')&&words.some(word=>word.length>=6&&oneEdit(word,term)))).map(([id])=>id);}
 if(result.record_candidates.length===1)empty.record_type=result.record_candidates[0];else result.missing.push('record_type');
 if(result.place_candidates.length===1)empty.custodian_id=result.place_candidates[0];else result.missing.push('custodian_id');
 empty.period=period(input,options.now);
 if(/\b(?:substitute decision maker|mandataire special|sdm)\b/.test(input))empty.for_whom='sdm';
 else if(/\b(?:my mother|my mom|my father|my dad|my child|my parent|someone else|with .* consent|ma mere|mon pere|ma maman|mon enfant|avec .* consentement|une autre personne)\b/.test(input))empty.for_whom='caregiver';
 const area=areas.find(a=>contains(input,normal(a)));if(area)empty.area=area==='Ottawa'?'all':area;
 if(/\b(?:imaging clinic|scan clinic|clinique d imagerie)\b/.test(input))empty.care_type='imaging';
 else if(/\b(?:pharmacy|pharmacie)\b/.test(input))empty.care_type='pharmacy';
 else if(/\b(?:family doctor|medecin de famille)\b/.test(input))empty.care_type='primary_care';
 else if(/\b(?:hospital|hopital)\b/.test(input))empty.care_type='hospital';
 result.status=result.missing.length?'clarify':'ready';return result;
}
function readLink(fragment,registry){
 if(typeof fragment!=='string'||fragment.length>400||!fragment.startsWith('#lang='))return null;
 const fields=new URLSearchParams(fragment.slice(1)),allowed=['lang','record_type','custodian_id'];
 if([...fields.keys()].some(k=>!allowed.includes(k))||allowed.some(k=>fields.getAll(k).length!==1)||!['en','fr'].includes(fields.get('lang')))return null;
 const record=fields.get('record_type'),id=fields.get('custodian_id');
 if(!Object.hasOwn(terms,record)||!(registry.records||[]).some(r=>r.custodian_id===id&&r.type!=='regulator'&&(r.in_scope||r.ottawa||r.entry_kind==='pattern')))return null;
 return{language:fields.get('lang'),intent:{record_type:record,custodian_id:id,period:'unsure',for_whom:'self',area:'all',care_type:'all'}};
}
const api={parse,readLink,normal,oneEdit,privateInput,recordTypes:Object.keys(terms)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(!root||typeof document==='undefined')return;
let activeInput=null;const lang=()=>document.documentElement.lang==='fr'?'fr':'en',t=(en,fr)=>lang()==='fr'?fr:en;
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
api.clear=()=>{if(activeInput)activeInput.value='';};
api.mount=(parent,{registry,onConfirm})=>{
 api.clear();const section=node('section',undefined,'natural-entry');section.id='natural-entry';section.setAttribute('aria-labelledby','natural-title');
 const title=node('h2',t('Tell us what you need','Dites-nous ce qu’il vous faut'));title.id='natural-title';section.append(title);
 const label=node('label',t('Record and place of care','Document et lieu des soins'));label.htmlFor='natural-text';section.append(label);
 const input=node('textarea');input.id='natural-text';input.rows=2;input.maxLength=600;input.autocomplete='off';input.spellcheck=false;input.placeholder=t('For example: MRI at the General last spring','Par exemple : IRM au Général au printemps dernier');input.setAttribute('aria-describedby','natural-privacy');section.append(input);activeInput=input;
 const note=node('p',t('Leave out names, health numbers and other personal details. This text stays on this device and clears when you leave this page.','N’indiquez aucun nom, numéro de santé ou autre détail personnel. Ce texte reste sur cet appareil et s’efface quand vous quittez cette page.'),'small');note.id='natural-privacy';section.append(note);
 const action=node('button',t('Find the next step','Trouver la prochaine étape'),'quiet');action.id='natural-parse';action.type='button';section.append(action);
 const response=node('div');response.id='natural-result';response.setAttribute('aria-live','polite');section.append(response);
 action.addEventListener('click',()=>{const parsed=parse(input.value,registry);response.replaceChildren();if(parsed.status==='privacy'||parsed.status==='clinical'){input.value='';
  response.append(node('p',parsed.status==='privacy'?t('Describe only the record and place, without personal details.','Indiquez seulement le document et le lieu, sans renseignements personnels.'):t('I can help you request records. For an explanation of a medical result, ask your care team.','Je peux vous aider à demander vos documents. Pour comprendre un résultat médical, adressez-vous à votre équipe de soins.'),'notice'));return;
 }
 const record=registry.record_types?.find(r=>r.record_type_id===parsed.intent.record_type),place=registry.records.find(r=>r.custodian_id===parsed.intent.custodian_id);
 if(record)response.append(node('p',t('Record: ','Document : ')+(record['name_'+lang()]||record.name_en)));
 if(place)response.append(node('p',t('Place: ','Lieu : ')+(place['name_'+lang()]||place.name_en)));
 if(parsed.missing.length)response.append(node('p',parsed.missing.includes('record_type')?t('Choose one record type to get started.','Choisissez un type de document pour commencer.'):t('Choose the place where you received care. If you’re unsure, we can suggest places.','Choisissez le lieu où vous avez reçu les soins. Si vous ne savez pas, nous pouvons proposer des lieux.')));
 const go=node('button',parsed.status==='ready'?t('Review these choices →','Vérifier ces choix →'):t('Choose the details →','Préciser les détails →'),'quiet');go.id='natural-continue';go.type='button';go.addEventListener('click',()=>{api.clear();onConfirm(parsed.intent);});response.append(go);
 });parent.append(section);
};
root.NavigatorNatural=api;root.addEventListener('pagehide',api.clear);
})(typeof window!=='undefined'?window:null);
