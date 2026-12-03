/* Public registry projection; personal search text stays in browser memory. */
(() => {
'use strict';
const $=id=>document.getElementById(id),lang=()=>document.documentElement.lang==='fr'?'fr':'en';
const number=value=>window.NavigatorLocale?.number(value,lang())||String(value);
const display=value=>window.NavigatorLocale?.textDates(value,lang())||value;
const text=(en,fr)=>lang()==='fr'?fr:en;
let bundle=null,limit=48;
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function link(value,label){try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;const a=node('a',label||u.hostname,'source-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}}
const usable=r=>Number(r.verification_level??(r.tier==='verified'?3:0))>=1;
const names={hospital:['Hospital','Hôpital'],lab:['Laboratory','Laboratoire'],imaging:['Imaging clinic','Clinique d’imagerie'],primary_care:['Family doctor or clinic','Médecin de famille ou clinique'],public_health:['Public health','Santé publique'],home_care:['Home care','Soins à domicile'],paramedic:['Paramedic service','Service paramédic'],regulator:['Complaints and access guidance','Plaintes et conseils sur l’accès'],other:['Other organization','Autre organisme']};
function renderCards(){
 if(!bundle)return;
 const query=$('registry-search').value.trim().toLocaleLowerCase(),area=$('registry-region').value,tier=$('registry-tier').value;
 const rows=bundle.records.filter(r=>(area==='all'||r.ottawa)&&(tier==='all'||(tier==='verified'?usable(r):!usable(r)))&&`${r.name_en} ${r.name_fr} ${r.region} ${(r.aliases||[]).join(' ')}`.toLocaleLowerCase().includes(query));
 const cards=$('registry-cards');cards.replaceChildren();const shown=Math.min(rows.length,limit);
 $('registry-count').textContent=text(`${number(rows.length)} entries · showing ${number(shown)}`,`${number(rows.length)} entrées · ${number(shown)} affichées`);
 if(!rows.length)cards.append(node('p',text('No matching entries.','Aucune entrée correspondante.')));
 for(const r of rows.slice(0,limit)){
  const card=node('article',undefined,'card registry-card');card.dataset.custodian=r.custodian_id;card.dataset.tier=usable(r)?'verified':'directory';
  card.append(node('h2',r['name_'+lang()]||r.name_en));
  card.append(node('p',text(...(names[r.type]||names.other))+' · '+r.region.split(';').join(' · '),'small muted'));
  window.NavigatorProduct.addReviewStatus(card,r);
  if(usable(r)){
   const fields=[['record_types','Record types','Types de dossiers'],['access_route','How to ask','Comment demander'],[lang()==='fr'?'contact_fr':'contact_en','Contact','Coordonnées'],['fees','Cost','Frais'],['turnaround','Response time','Délai de réponse'],['record_format','Format','Format'],['languages','Languages','Langues'],['id_requirements','Identification','Pièces d’identité']];
   const dl=node('dl');
   for(const[key,en,fr]of fields){let value=r[key];
    const gkey=key==='contact_en'||key==='contact_fr'?'contact':key,gv=r.guidance?.[gkey];
    if(gv&&typeof gv==='object'&&!Array.isArray(gv))value=gv[lang()];if(r.not_published?.[gkey])value=r.not_published[gkey][lang()];
    if(key==='access_route'&&Array.isArray(gv))value=gv.join(';');
    if(key==='record_types')value=(value||'').split(';').filter(Boolean).map(id=>{const t=bundle.record_types.find(t=>t.record_type_id===id);return t?.['name_'+lang()]||id;}).join(' · ');
    if(key==='access_route')value=(value||'').split(';').map(v=>({portal:['Portal','Portail'],email:['Email','Courriel'],fax:['Fax','Télécopieur'],form:['Form','Formulaire'],mail:['Mail','Courrier'],phone:['Phone','Téléphone'],in_person:['In person','En personne'],physical_media:['Physical media','Support physique']}[v]||[v,v])[lang()==='fr'?1:0]).join(' · ');
    const fallback=key==='fees'?text('Fee needs checking; ask when you request.','Frais à confirmer; renseignez-vous au moment de la demande.'):text('Needs checking.','À confirmer.');
    dl.append(node('dt',text(en,fr)),node('dd',display(value||fallback)));
   }
   card.append(dl);if(r.not_published?.request_form_url){const note=node('p',r.not_published.request_form_url[lang()]);note.id='registry-form-absence-'+r.custodian_id;card.append(note);}
   if(r.guidance?.steps?.[lang()]){const steps=node('ol');for(const step of r.guidance.steps[lang()])steps.append(node('li',display(step)));card.append(steps);}
   for(const u of r.guidance?.portal_url||r.portal_url||[]){const a=link(u,text('Open the portal','Ouvrir le portail'));if(a)card.append(a);}
   for(const u of r.guidance?.request_form_url||r.request_form_url||[]){const a=link(u,text('Official request form','Formulaire officiel de demande'));if(a)card.append(a);}
  }
  const sources=node('details');sources.id='sources-'+r.custodian_id;sources.append(node('summary',text('Official sources','Sources officielles')));
  for(const u of r.source_urls){const a=link(u);if(a)sources.append(a);}
  if(!r.source_urls.length)sources.append(node('p',text('Official source link not available.','Lien vers la source officielle non disponible.')));
  card.append(sources);window.NavigatorProduct.addProblemLink(card,r.custodian_id);cards.append(card);
 }
 $('registry-more').hidden=rows.length<=limit;
}
function translate(){const copy={
 'registry-title':['Find who holds your records.','Trouvez qui détient vos dossiers.'],'registry-kicker':['OTTAWA · ONTARIO DIRECTORY','OTTAWA · RÉPERTOIRE ONTARIEN'],
 'registry-intro':['Find a facility and open its official records-access sources.','Trouvez un établissement et ses sources officielles sur l’accès aux dossiers.'],
 'registry-search-label':['Facility or city','Établissement ou ville'],'registry-region-label':['Area','Région'],'registry-tier-label':['Information available','Renseignements disponibles'],
 'region-ottawa':['Ottawa area','Région d’Ottawa'],'region-all':['All Ontario','Tout l’Ontario'],
 'tier-all':['All entries','Toutes les entrées'],'tier-verified':['Access details','Modalités d’accès'],'tier-directory':['Directory links','Liens du répertoire'],'registry-more':['Show more','Afficher plus']};
 for(const[id,values]of Object.entries(copy))$(id).textContent=text(...values);renderCards();}
for(const id of ['registry-search','registry-region','registry-tier'])$(id).addEventListener(id==='registry-search'?'input':'change',()=>{limit=48;renderCards();});
$('registry-more').addEventListener('click',()=>{limit+=48;renderCards();});$('language').addEventListener('change',translate);translate();
const ready=(window.NAV_STATIC?Promise.resolve(window.NAV_STATIC.registry):fetch('/api/registry',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('registry_unavailable');return r.json();})).then(data=>{bundle=data;translate();}).catch(()=>{$('registry-count').textContent=text('The directory could not load. Reload the page.','Impossible de charger le répertoire. Rechargez la page.');});
window.NavigatorRegistry={ready,renderCards,translate};
})();
