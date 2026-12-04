/* Compact directory. Search and selection remain in this tab, with no storage or URL writes. */
(() => {
'use strict';
const normal=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const groupType=type=>({hospital:'hospitals',lab:'labs',imaging:'imaging',primary_care:'clinics',home_care:'clinics',public_health:'public',paramedic:'public',regulator:'public'}[type]||'other');
const level=r=>Number(r.verification_level??(r.tier==='verified'?3:0));
const recordLabels={discharge_summaries:['Hospital discharge','Congé de l’hôpital'],emergency_notes:['Emergency visit','Visite à l’urgence'],operative_reports:['Surgery or procedure','Chirurgie ou intervention'],pathology:['Pathology','Pathologie'],lab_results:['Lab results','Résultats de laboratoire'],diagnostic_imaging:['Imaging reports and images','Rapports et images d’imagerie'],specialist_consults:['Specialist notes','Notes du spécialiste'],primary_care_chart:['Family doctor or clinic','Médecin de famille ou clinique'],medications:['Medications','Médicaments'],immunizations:['Vaccinations','Vaccination'],mental_health:['Mental health','Santé mentale'],home_community_care:['Home and community care','Soins à domicile et communautaires'],paramedic_records:['Ambulance records','Dossier ambulancier'],allied_health:['Dental, therapy and other care','Soins dentaires, thérapie et autres']};
function organizations(data){
 const byId=new Map(data.records.map(r=>[r.custodian_id,r])),used=new Set(),groups=[];
 // Only the reviewed projection can combine entries; similar names are not evidence.
 for(const source of data.organizations||[]){
  const members=(source.member_ids||[]).map(id=>byId.get(id)).filter(r=>r&&!used.has(r.custodian_id));if(!members.length)continue;
  const primary=members.find(r=>r.custodian_id===source.primary_custodian_id)||members[0];
  members.forEach(r=>used.add(r.custodian_id));groups.push({...source,primary,members,site_ids:(source.site_ids||[]).filter(id=>members.some(r=>r.custodian_id===id)),type:groupType(primary.type)});
 }
 for(const r of data.records)if(!used.has(r.custodian_id))groups.push({organization_id:r.custodian_id,name_en:r.name_en,name_fr:r.name_fr,primary_custodian_id:r.custodian_id,primary:r,members:[r],site_ids:[],type:groupType(r.type)});
 return groups;
}
function recordIds(data,row){return [...new Set([...(row.record_types||'').split(';'),...(data.custodian_records||[]).filter(m=>m.custodian_id===row.custodian_id).map(m=>m.record_type_id)])].filter(Boolean);}
function filtered(data,options={}){
 const terms=normal(options.query).split(' ').filter(Boolean),area=options.area||'ottawa',tier=options.tier||'all',record=options.record||'all';
 return organizations(data).map(group=>{
  const eligible=group.members.filter(r=>(area==='all'||r.ottawa)&&(tier==='all'||(tier==='verified'?level(r)>=1:level(r)<1))&&(record==='all'||recordIds(data,r).includes(record)));
  const matching=eligible.filter(r=>{const ids=recordIds(data,r),types=(data.record_types||[]).filter(t=>ids.includes(t.record_type_id));const haystack=normal([group.name_en,group.name_fr,r.name_en,r.name_fr,r.region,...(r.aliases||[]),...types.flatMap(t=>[t.name_en,t.name_fr,...(recordLabels[t.record_type_id]||[])])].join(' '));return terms.every(term=>haystack.includes(term));});
  return {...group,matching};
 }).filter(g=>g.matching.length);
}
if(typeof module==='object'&&module.exports)module.exports={organizations,filtered,recordIds,groupType};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),lang=()=>document.documentElement.lang==='fr'?'fr':'en',text=(en,fr)=>lang()==='fr'?fr:en;
const number=value=>window.NavigatorLocale?.number(value,lang())||String(value);
const display=value=>{const shown=window.NavigatorProduct.readable(value);return window.NavigatorLocale?.textDates(shown,lang())||shown;};
const title=r=>r['name_'+lang()]||r.name_en;
const types={hospital:['Hospital','Hôpital'],lab:['Laboratory','Laboratoire'],imaging:['Imaging clinic','Clinique d’imagerie'],primary_care:['Family doctor or clinic','Médecin de famille ou clinique'],public_health:['Public health','Santé publique'],home_care:['Home care','Soins à domicile'],paramedic:['Paramedic service','Service paramédic'],regulator:['Complaints and access guidance','Plaintes et conseils sur l’accès'],other:['Other organization','Autre organisme'],long_term_care:['Long-term care','Soins de longue durée']};
const groups={hospitals:['Hospitals','Hôpitaux'],labs:['Labs','Laboratoires'],imaging:['Imaging','Imagerie'],clinics:['Clinics and home care','Cliniques et soins à domicile'],public:['Public bodies','Organismes publics'],other:['Other places and care types','Autres lieux et types de soins']};
const icons={hospitals:'folder-heart',labs:'test-tubes',imaging:'scan',clinics:'stethoscope',public:'house-plus',other:'file-text'};
let bundle=null,limit=48,selected='',returnId='',filterOpen=false;
const expanded=new Set(),closed=new Set();
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function button(id,label,fn,cls){const b=node('button',label,cls);b.id=id;b.type='button';b.addEventListener('click',fn);return b;}
function link(value,label,context){return window.NavigatorProduct.sourceLink(value,label,context);}
function focus(id){const n=$(id);if(n){n.focus();n.scrollIntoView?.({block:'nearest'});}}
function badge(rows){
 const states=rows.map(window.NavigatorProduct.reviewState),minimum=Math.min(...states.map(s=>s.level));
 // A group earns only a status shared by every member. A pending check never
 // looks confirmed; its explanation is shown once in that entry's detail.
 if(minimum<2||states.some(s=>s.reviewDue))return null;
 const confirmed=minimum===3&&states.every(s=>s.confirmed),label=confirmed?text('Confirmed','Confirmé'):text('Checked','Vérifié');
 const b=node('span',label,'directory-badge'+(confirmed?' directory-confirmed':''));
 const state=states[0],date=confirmed?state.confirmed:state.checked;
 const status=confirmed?(states.every(s=>s.phone)?text('Confirmed by phone','Confirmé par téléphone'):text('Confirmed by our team','Confirmé par notre équipe')):text('Checked','Vérifié');
 const description=rows.length>1?(confirmed?text('Every listed entry is confirmed. Open the details for dates.','Chaque entrée affichée est confirmée. Ouvrez les détails pour les dates.'):text('Every listed entry is checked. Open the details for dates.','Chaque entrée affichée est vérifiée. Ouvrez les détails pour les dates.')):status+(date?' · '+(window.NavigatorLocale?.date(date,lang())||date):'');
 b.setAttribute('aria-label',description);b.title=description;return b;
}
function areaLabel(rows){const areas=[...new Set(rows.flatMap(r=>(r.region||'').split(';').map(v=>v.trim()).filter(Boolean)))];return areas.length<=2?areas.join(' · '):text(`${number(areas.length)} areas`,`${number(areas.length)} secteurs`);}
function buildShell(){
 const view=$('view-registry');view.replaceChildren();view.classList.add('compact-directory');
 const list=node('div');list.id='registry-list';const heading=node('div',undefined,'view-heading');heading.append(node('h1'));heading.children[0].id='registry-title';list.append(heading);
 const toolbar=node('div',undefined,'directory-toolbar'),searchbox=node('div');const label=node('label',undefined,'sr-only');label.id='registry-search-label';label.setAttribute('for','registry-search');const search=node('input');search.id='registry-search';search.type='search';search.maxLength=100;search.autocomplete='off';search.spellcheck=false;search.setAttribute('aria-describedby','registry-count');searchbox.append(label,search);
 const toggle=button('registry-filters','',()=>{filterOpen=!filterOpen;$('registry-filter-panel').hidden=!filterOpen;toggle.setAttribute('aria-expanded',String(filterOpen));},'directory-filter-toggle');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','registry-filter-panel');toolbar.append(searchbox,toggle);list.append(toolbar);
 const filters=node('div',undefined,'directory-filters');filters.id='registry-filter-panel';filters.hidden=true;
 for(const [id,labelId,options]of [['registry-region','registry-region-label',[['region-ottawa','ottawa'],['region-all','all']]],['registry-record-type','registry-record-label',[['record-all','all']]],['registry-tier','registry-tier-label',[['tier-all','all'],['tier-verified','verified'],['tier-directory','directory']]]]){const wrap=node('div'),lab=node('label');lab.id=labelId;lab.setAttribute('for',id);const select=node('select');select.id=id;for(const [oid,value]of options){const opt=node('option');opt.id=oid;opt.value=value;select.append(opt);}select.value=options[0][1];wrap.append(lab,select);filters.append(wrap);select.addEventListener('change',()=>{limit=48;renderCards();});}const help=node('p',undefined,'directory-badge-help');help.id='registry-badge-help';filters.append(help);list.append(filters);
 const count=node('p',undefined,'directory-count');count.id='registry-count';count.setAttribute('role','status');count.setAttribute('aria-live','polite');const cards=node('div');cards.id='registry-cards';list.append(count,cards,button('registry-more','',()=>{limit+=48;renderCards();},'quiet'));view.append(list);
 const detail=node('div');detail.id='registry-detail';detail.hidden=true;view.append(detail);
 search.addEventListener('input',()=>{limit=48;renderCards();});
}
function rowButton(row,id,rows){
 const b=button(id,undefined,()=>openDetail(row.custodian_id,id),'directory-row-main');const icon=window.NavigatorProduct.icon?.(icons[groupType(row.type)]);if(icon)b.append(icon);
 const copy=node('span',undefined,'directory-row-copy');copy.append(node('span',title(row),'directory-row-name'),node('span',areaLabel(rows||[row]),'directory-row-meta'));b.append(copy);const status=badge([row]);if(status)b.append(status);return b;
}
function renderCards(){
 if(!bundle)return;
 const rows=filtered(bundle,{query:$('registry-search').value,area:$('registry-region').value,tier:$('registry-tier').value,record:$('registry-record-type').value}),cards=$('registry-cards');cards.replaceChildren();
 rows.sort((a,b)=>Object.keys(groups).indexOf(a.type)-Object.keys(groups).indexOf(b.type)||title(a).localeCompare(title(b),lang()));
 const count=rows.length,shown=$('registry-region').value==='ottawa'?count:Math.min(count,limit);$('registry-count').textContent=text(`${number(count)} organizations`,`${number(count)} organismes`)+(shown<count?text(` · ${number(shown)} shown`,` · ${number(shown)} affichés`):'');
 if(!count)cards.append(node('p',text('No matches. Try another name, record type or area.','Aucun résultat. Essayez un autre nom, type de dossier ou secteur.')));
 const subset=rows.slice(0,shown);
 for(const [kind,labels]of Object.entries(groups)){
  const entries=subset.filter(g=>g.type===kind).sort((a,b)=>title(a).localeCompare(title(b),lang()));if(!entries.length)continue;
  const group=node('details',undefined,'directory-group');group.id='registry-group-'+kind;group.open=!closed.has(kind)||Boolean($('registry-search').value.trim())||$('registry-record-type').value!=='all'||$('registry-tier').value!=='all';const summary=node('summary',text(...labels)+' · '+number(entries.length));group.append(summary);
  group.addEventListener('toggle',()=>{if(group.open)closed.delete(kind);else closed.add(kind);});
  const list=node('ul',undefined,'directory-rows');
  for(const g of entries){const item=node('li',undefined,'directory-entry');item.dataset.organization=g.organization_id;const row=node('div',undefined,'directory-row');row.dataset.organization=g.organization_id;
   const openId='registry-open-'+g.organization_id,b=button(openId,undefined,()=>openDetail(g.primary_custodian_id,openId),'directory-row-main');const icon=window.NavigatorProduct.icon?.(icons[kind]);if(icon)b.append(icon);
   const copy=node('span',undefined,'directory-row-copy'),meta=areaLabel(g.matching);copy.append(node('span',title(g),'directory-row-name'));
   copy.append(node('span',meta+(g.site_ids.length?(g.site_ids.length===1?text(' · 1 location',' · 1 lieu'):text(` · ${number(g.site_ids.length)} locations`,` · ${number(g.site_ids.length)} lieux`)):''),'directory-row-meta'));b.append(copy);const status=badge(g.members);if(status)b.append(status);row.append(b);
   const other=g.members.filter(r=>r.custodian_id!==g.primary_custodian_id);
   if(other.length){const sid='registry-sites-'+g.organization_id,toggle=button('registry-expand-'+g.organization_id,expanded.has(g.organization_id)?'−':'+',()=>{const isOpen=!expanded.has(g.organization_id);if(isOpen)expanded.add(g.organization_id);else expanded.delete(g.organization_id);$(sid).hidden=!isOpen;toggle.textContent=isOpen?'−':'+';toggle.setAttribute('aria-expanded',String(isOpen));},'directory-expand');toggle.setAttribute('aria-expanded',String(expanded.has(g.organization_id)));toggle.setAttribute('aria-controls',sid);toggle.setAttribute('aria-label',text('Locations and entries for ','Lieux et entrées de ')+title(g));row.append(toggle);item.append(row);const sites=node('ul',undefined,'directory-sites');sites.id=sid;sites.hidden=!expanded.has(g.organization_id);for(const r of other){const li=node('li');li.append(rowButton(r,'registry-site-'+r.custodian_id));sites.append(li);}item.append(sites);}else item.append(row);
   list.append(item);
  }group.append(list);cards.append(group);
 }
 $('registry-more').hidden=count<=shown;
}
function closeDetail(){selected='';$('registry-detail').hidden=true;$('registry-list').hidden=false;$('view-registry').setAttribute('aria-labelledby','registry-title');focus(returnId||'registry-title');}
function openDetail(id,from){const r=bundle.records.find(r=>r.custodian_id===id);if(!r)return;selected=id;if(from)returnId=from;
 const panel=$('registry-detail');panel.replaceChildren();panel.append(button('registry-back',text('← Back to directory','← Retour au répertoire'),closeDetail,'text-button'));
 const heading=node('h1',title(r));heading.id='registry-detail-title';heading.tabIndex=-1;panel.append(heading,node('p',text(...(types[r.type]||types.other))+' · '+(r.region||'').split(';').join(' · '),'small muted'));
 const card=node('article',undefined,'directory-detail-card');card.dataset.custodian=id;card.dataset.tier=level(r)>=1?'verified':'directory';window.NavigatorProduct.addReviewStatus(card,r);
 if(level(r)>=1){
  const dl=node('dl');for(const [key,en,fr]of [['record_types','Record types','Types de dossiers'],['access_route','How to ask','Comment demander'],['contact','Contact','Coordonnées'],['fees','Cost','Frais'],['turnaround','Response time','Délai de réponse'],['record_format','Format','Format'],['languages','Languages','Langues'],['id_requirements','Identification','Pièces d’identité']]){
   if(window.NavigatorRoutes?.audited(r)&&['access_route','contact'].includes(key))continue;let value=key==='contact'?r['contact_'+lang()]:r[key],gv=r.guidance?.[key];if(gv&&typeof gv==='object'&&!Array.isArray(gv))value=gv[lang()];if(r.not_published?.[key])value=r.not_published[key][lang()];
   if(key==='record_types')value=recordIds(bundle,r).map(id=>{const type=bundle.record_types.find(t=>t.record_type_id===id);return type?.['name_'+lang()]||id;}).join(' · ');
   if(key==='access_route'){if(Array.isArray(gv))value=gv.join(';');value=(value||'').split(';').map(v=>text(...({portal:['Portal','Portail'],email:['Email','Courriel'],fax:['Fax','Télécopieur'],form:['Form','Formulaire'],mail:['Mail','Courrier'],phone:['Phone','Téléphone'],in_person:['In person','En personne'],physical_media:['Physical media','Support physique']}[v]||[v,v]))).join(' · ');}
   const fallback=key==='fees'?text('Fee needs checking; ask when you request.','Frais à confirmer; renseignez-vous au moment de la demande.'):text('Needs checking.','À confirmer.');dl.append(node('dt',text(en,fr)),node('dd',display(value||fallback)));
  }card.append(dl);
  if(r.not_published?.request_form_url){const note=node('p',r.not_published.request_form_url[lang()]);note.id='registry-form-absence-'+r.custodian_id;card.append(note);}
  if(!window.NavigatorRoutes?.audited(r)&&r.guidance?.steps?.[lang()]){const steps=node('ol');for(const step of r.guidance.steps[lang()])steps.append(node('li',display(step)));card.append(steps);}
  if(window.NavigatorRoutes?.audited(r)){const routes=node('section');routes.append(node('h2',text('Ways to ask for records','Comment demander des dossiers')));window.NavigatorRoutes.render(routes,{row:r,registry:bundle,prefix:'registry',directory:true});card.append(routes);}
  else if(Array.isArray(r.request_actions)){for(const action of r.request_actions){const a=link(typeof action.url==='string'?action.url:action.url[lang()],action.label[lang()],title(r));if(a)card.append(a);}}
  else for(const url of r.guidance?.portal_url||r.portal_url||[]){const a=link(url,text('Open the portal','Ouvrir le portail'),title(r));if(a)card.append(a);}
  for(const url of window.NavigatorRoutes?.audited(r)?[]:r.guidance?.request_form_url||r.request_form_url||[]){const a=link(url,text('Official request form','Formulaire officiel de demande'),title(r));if(a)card.append(a);}
 }
 const sources=node('details');sources.id='sources-'+r.custodian_id;sources.append(node('summary',text('Official sources','Sources officielles')));for(const url of r.source_urls||[]){const a=link(url,undefined,title(r));if(a)sources.append(a);}if(!r.source_urls?.length)sources.append(node('p',text('Official source link not available.','Lien vers la source officielle non disponible.')));card.append(sources);window.NavigatorProduct.addProblemLink(card,id);panel.append(card);
 $('registry-list').hidden=true;panel.hidden=false;$('view-registry').setAttribute('aria-labelledby','registry-detail-title');heading.focus({preventScroll:true});panel.scrollIntoView?.({block:'start'});
}
function translate(){
 const copy={'registry-title':['Directory','Répertoire'],'registry-search-label':['Search by name, record type or area','Recherche par nom, type de dossier ou secteur'],'registry-filters':['Filters','Filtres'],'registry-badge-help':['Checked means sources agree or stayed the same across checks. Confirmed means a person on our team checked the details. A group label applies to every listed entry. Open an entry for dates and anything still to check.','Vérifié signifie que les sources concordent ou restent les mêmes au fil des vérifications. Confirmé signifie qu’une personne de notre équipe a vérifié les détails. Le libellé d’un groupe vaut pour chaque entrée. Ouvrez une entrée pour voir les dates et les points à vérifier.'],'registry-region-label':['Area','Région'],'registry-record-label':['Record type','Type de dossier'],'registry-tier-label':['Information available','Renseignements disponibles'],'region-ottawa':['Ottawa area','Région d’Ottawa'],'region-all':['All Ontario','Tout l’Ontario'],'record-all':['All record types','Tous les types de dossiers'],'tier-all':['All entries','Toutes les entrées'],'tier-verified':['Access details','Modalités d’accès'],'tier-directory':['Directory links','Liens du répertoire'],'registry-more':['Show more organizations','Afficher plus d’organismes']};
 for(const[id,values]of Object.entries(copy))$(id).textContent=text(...values);
 $('registry-search').placeholder=text('Search directory','Rechercher');
 const select=$('registry-record-type'),chosen=select.value;select.replaceChildren();const all=node('option',text('All record types','Tous les types de dossiers'));all.id='record-all';all.value='all';select.append(all);for(const type of bundle?.record_types||[]){const option=node('option',recordLabels[type.record_type_id]?.[lang()==='fr'?1:0]||type['name_'+lang()]);option.value=type.record_type_id;select.append(option);}select.value=chosen||'all';renderCards();if(selected)openDetail(selected);
}
buildShell();$('language').addEventListener('change',translate);$('tab-registry').addEventListener('click',()=>{if(selected)closeDetail();});translate();
const ready=(window.NAV_STATIC?Promise.resolve(window.NAV_STATIC.registry):fetch('/api/registry',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('registry_unavailable');return r.json();})).then(data=>{bundle=data;translate();}).catch(()=>{$('registry-count').textContent=text('The directory could not load. Reload the page.','Impossible de charger le répertoire. Rechargez la page.');});
window.NavigatorRegistry={ready,renderCards,translate,openDetail,closeDetail};
})();
