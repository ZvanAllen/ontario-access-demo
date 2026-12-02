/* The shared public registry contains no unverified instructions or editing notes. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
let bundle = null, limit = 48;
const lang = () => $('language').value === 'fr' ? 'fr' : 'en';
const text = (en, fr) => lang() === 'fr' ? fr : en;
const node = (tag, value, cls) => {const n = document.createElement(tag); if(value !== undefined)n.textContent = value; if(cls)n.className=cls; return n;};
function link(value, label) {
 try {const u=new URL(value); if(!['https:', 'http:'].includes(u.protocol)||u.username||u.password)return null;
  const a=node('a',label || u.hostname,'source-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;
 } catch {return null;}
}
const names = {
 hospital:['Hospital','Hôpital'], lab:['Laboratory','Laboratoire'], imaging:['Community imaging / clinic','Imagerie / clinique communautaire'],
 primary_care:['Primary care','Soins primaires'], public_health:['Public health','Santé publique'], home_care:['Home care','Soins à domicile'],
 paramedic:['Paramedic service','Service paramédic'], regulator:['Regulator / guidance','Organisme de réglementation'], other:['Other organization','Autre organisme']
};
function renderCards(){
 if(!bundle)return;
 const query=$('registry-search').value.trim().toLocaleLowerCase(), area=$('registry-region').value, tier=$('registry-tier').value;
 const rows=bundle.records.filter(r=>(area==='all'||r.ottawa)&&(tier==='all'||r.tier===tier)&&`${r.name_en} ${r.name_fr} ${r.region}`.toLocaleLowerCase().includes(query));
 const cards=$('registry-cards');cards.replaceChildren();
 const shown=Math.min(rows.length,limit);
 $('registry-count').textContent=text(`${rows.length} ${rows.length===1?'entry':'entries'} · showing ${shown}`,`${rows.length} ${rows.length===1?'entrée':'entrées'} · ${shown} ${shown===1?'affichée':'affichées'}`);
 if(!rows.length)cards.append(node('p',text('No matching entries.','Aucune entrée correspondante.')));
 for(const r of rows.slice(0,limit)){
  const card=node('article',undefined,'card registry-card');card.dataset.custodian=r.custodian_id;card.dataset.tier=r.tier;
  card.append(node('h2',lang()==='fr'?(r.name_fr||r.name_en):r.name_en));
  const kind=names[r.type]||names.other;
  card.append(node('p',`${text(...kind)} · ${r.region.split(';').join(' · ')}`,'small muted'));
  if(r.tier!=='verified'){const tag=link(r.source_urls[0],text('Unverified','Non vérifié'))||node('a',text('Unverified','Non vérifié'));tag.className='tier-label';if(!tag.href)tag.href='#sources-'+r.custodian_id;card.append(tag);}
  card.append(node('p',text('Collected: ','Collecté le : ')+(r.collected_on||text('Not supplied','Non fourni')),'small'));
  if(r.tier==='verified'){
   const fields=[['record_types','Record types','Types de dossiers'],['access_route','Access route','Voie d’accès'],[lang()==='fr'?'contact_fr':'contact_en','Contact','Coordonnées'],['fees','Fees','Frais'],['turnaround','Turnaround','Délai'],['record_format','Format','Format'],['languages','Languages','Langues'],['id_requirements','Identification requirements','Pièces d’identité requises']];
   const dl=node('dl');
   for(const [key,en,fr] of fields){let value=r[key];
    if(key==='record_types')value=(value||'').split(';').filter(Boolean).map(id=>{const type=bundle.record_types.find(t=>t.record_type_id===id);return type?.['name_'+lang()]||id;}).join(' · ');
    if(key==='access_route')value=(value||'').split(';').map(v=>({portal:['Portal','Portail'],email:['Email','Courriel'],form:['Form','Formulaire'],mail:['Mail','Courrier'],phone:['Phone','Téléphone'],in_person:['In person','En personne'],physical_media:['Physical media','Support physique']}[v]||[v,v])[lang()==='fr'?1:0]).join(' · ');
    dl.append(node('dt',text(en,fr)),node('dd',value||text('Not supplied','Non fourni')));
   }
   card.append(dl,node('p',text('Verified by ','Vérifié par ')+r.verified_by+' · '+r.verified_on,'small'));
   for(const u of r.portal_url||[]){const a=link(u,text('Portal','Portail'));if(a)card.append(a);}
   for(const u of r.request_form_url||[]){const a=link(u,text('Request form','Formulaire de demande'));if(a)card.append(a);}
  }
  const sources=node('details');sources.id='sources-'+r.custodian_id;sources.append(node('summary',text('Source links','Liens sources')));
  for(const u of r.source_urls){const a=link(u);if(a)sources.append(a);}
  if(!r.source_urls.length)sources.append(node('p',text('Source link not supplied.','Lien source non fourni.')));
  card.append(sources);cards.append(card);
 }
 $('registry-more').hidden=rows.length<=limit;
}
function renderReport(){
 if(!bundle)return;
 let box=$('registry-verification');
 if(!box){box=node('article',undefined,'card verification-summary');box.id='registry-verification';$('view-evaluation').append(box);}
 box.replaceChildren(node('h2',text('Human checks of the registry','Vérifications humaines du registre')));
 const v=bundle.verification;
 box.append(node('p',text(`${v.verified_rows} of ${v.total_rows} entries are human verified. Unverified directory entries provide links only.`,`${v.verified_rows} entrées sur ${v.total_rows} sont vérifiées par une personne. Le répertoire non vérifié fournit uniquement des liens.`)));
 box.append(node('p',v.correction_rate===null?text('AI-collection correction rate: not yet measurable — no AI-collected rows have been human verified.','Taux de correction de la collecte par IA : pas encore mesurable — aucune entrée collectée par IA n’a été vérifiée par une personne.'):text(`${v.ai_rows_corrected} / ${v.ai_rows_human_verified} human-verified AI rows needed corrections (${(v.correction_rate*100).toFixed(1)}%).`,`${v.ai_rows_corrected} / ${v.ai_rows_human_verified} entrées IA vérifiées ont nécessité des corrections (${(v.correction_rate*100).toFixed(1)} %).`)));
 for(const [field,count] of Object.entries(v.corrections_by_field))box.append(node('p',`${field}: ${count}`));
 box.append(node('p',text('This rate describes the reviewed subset, not all Ontario entries. Source collection and a confidence label do not constitute human verification.','Ce taux décrit le sous-ensemble vérifié, pas toutes les entrées ontariennes. La collecte de sources et une cote de confiance ne constituent pas une vérification humaine.'),'small muted'));
}
function translate(){
 const copy={
  'tab-registry':['Find a custodian','Trouver un dépositaire'],'tab-about':['About','À propos'],
  'tab-evaluation':['How we check answers','Comment nous vérifions les réponses'],'evaluation-title':['How we check answers.','Comment nous vérifions les réponses.'],
  'registry-title':['Find a custodian.','Trouver un dépositaire.'],'registry-kicker':['OTTAWA FIRST · ONTARIO DIRECTORY','OTTAWA D’ABORD · RÉPERTOIRE ONTARIEN'],
  'registry-intro':['Find a facility and open its official records-access sources.','Trouvez un établissement et ses sources officielles sur l’accès aux dossiers.'],
  'registry-search-label':['Facility or city (no personal information)','Établissement ou ville (aucun renseignement personnel)'],
  'registry-region-label':['Area','Région'],'registry-tier-label':['Verification','Vérification'],
  'region-ottawa':['Ottawa area','Région d’Ottawa'],'region-all':['All Ontario','Tout l’Ontario'],
  'tier-all':['All entries','Toutes les entrées'],'tier-verified':['Human verified','Vérifiées par une personne'],'tier-directory':['Not yet verified','Pas encore vérifiées'],
  'registry-more':['Show more','Afficher plus'],'about-title':['About Ontario Access','À propos d’Ontario Access'],
  'about-purpose':['Ontario Access helps people find who may hold their health records and explore the public sources behind records-access guidance.','Ontario Access aide à trouver qui pourrait détenir des dossiers de santé et à explorer les sources publiques sur l’accès aux dossiers.'],
  'about-boundary':['Synthetic questions and public sources only. This replay demo makes no model calls.','Questions fictives et sources publiques uniquement. Cette démonstration de réponses enregistrées ne fait aucun appel aux modèles.'],
  'about-models':['Vendor-neutral: the generation component can be changed. These historical examples used Cohere; other configured providers have only been tested offline.','Indépendant du fournisseur : le composant de génération est interchangeable. Ces exemples historiques utilisaient Cohere; les autres fournisseurs configurés ont seulement été testés hors ligne.'],
  'about-history':['The four saved answers were reviewed by the owner in 2026. Their sources and original wording are historical snapshots, not newly verified instructions. Registry verification is a separate process.','Les quatre réponses enregistrées ont été revues par le propriétaire en 2026. Leurs sources et formulations d’origine sont des instantanés historiques, pas des instructions nouvellement vérifiées. La vérification du registre est distincte.'],
  'about-future':['Guided scenarios and locally filled draft letters are available. A patient-held vault remains future work. No portal login, record retrieval or request submission is offered here.','Les parcours guidés et les brouillons de lettres remplis localement sont disponibles. Le coffre-fort détenu par le patient reste un projet futur. Cette démonstration ne permet ni connexion aux portails, ni récupération de dossiers, ni envoi de demandes.']
 };
 for(const [id,values] of Object.entries(copy))$(id).textContent=text(...values);
 renderCards();renderReport();
}
for(const id of ['registry-search','registry-region','registry-tier'])$(id).addEventListener(id==='registry-search'?'input':'change',()=>{limit=48;renderCards();});
$('registry-more').addEventListener('click',()=>{limit+=48;renderCards();});
$('language').addEventListener('change',translate);
translate();
const ready=(window.NAV_STATIC?Promise.resolve(window.NAV_STATIC.registry):fetch('/api/registry',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('registry_unavailable');return r.json();}))
 .then(data=>{bundle=data;translate();}).catch(()=>{$('registry-count').textContent=text('Registry unavailable. Run the rebuild command.','Registre indisponible. Exécutez la commande de reconstruction.');});
window.NavigatorRegistry={ready,renderCards,translate};
})();
