/* Public product shell. No model, storage, analytics or personal-data endpoint. */
(() => {
'use strict';
const $=id=>document.getElementById(id),language=()=>$('language').value==='fr'?'fr':'en';
const choose=(en,fr)=>language()==='fr'?fr:en;
let current='journeys';
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function sourceLink(url,label){try{const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;const a=node('a',label,'source-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}}
function issueUrl(id='page'){
 const safeId=typeof id==='string'&&/^[a-z0-9-]{1,100}$/.test(id)?id:'page';
 const title='Ontario Access: '+safeId;
 const body=choose('Describe the incorrect link or public information. Please do not include names, health details, documents or other personal information.','Décrivez le lien ou le renseignement public à corriger. N’incluez aucun nom, renseignement de santé, document ou autre renseignement personnel.');
 return 'https://github.com/ZvanAllen/ontario-access-demo/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
}
function addProblemLink(parent,id){const a=node('a',choose('Report a problem','Signaler un problème'),'report-link');a.href=issueUrl(id);a.target='_blank';a.rel='noopener noreferrer';parent.append(a);return a;}
function addReviewStatus(parent,entry,links){
 const checked=entry.last_checked||entry.reviewed_on||entry.verified_on||'';
 const confirmed=entry.human_confirmed_on||(!entry.draft&&entry.reviewed_on)||entry.verified_on||'';
 const level=Number(entry.verification_level??(entry.tier==='verified'||entry.draft===false?3:0));
 const stale=checked&&/^\d{4}-\d{2}-\d{2}$/.test(checked)&&(Date.now()-Date.parse(checked+'T00:00:00Z'))>90*86400000;
 const changed=entry.needs_recheck===true||entry.needs_recheck==='true'||Boolean(stale);
 const label=confirmed&&level===3&&!changed?choose('Confirmed by our team ','Confirmé par notre équipe le ')+confirmed:choose('Last checked ','Dernière vérification : ')+(checked||choose('not recorded','date non indiquée'));
 const a=sourceLink((links||entry.source_urls||entry.sources||[])[0],label)||node('span',label);
 a.className='checked-date';parent.append(a);
 if(changed){const name=typeof entry.name==='object'?entry.name[language()]||entry.name.en:entry['name_'+language()]||entry.name_en||choose('the organization','l’organisme');parent.append(node('p',choose('This page has changed since we last checked. Confirm details with ','Cette page a changé depuis notre dernière vérification. Confirmez les détails auprès de ')+name+'.','change-notice'));}
}
function view(name){if(!['journeys','registry','about'].includes(name))return;current=name;for(const id of ['journeys','registry','about']){const selected=id===name;$('view-'+id).hidden=!selected;$('tab-'+id).className=selected?'active':'';if(selected)$('tab-'+id).setAttribute('aria-current','page');else $('tab-'+id).removeAttribute('aria-current');}$('report-problem').href=issueUrl(name);}
function translate(){
 document.documentElement.lang=language();document.title=choose('Ontario Access · Find and request health records','Ontario Access · Trouver et demander des dossiers de santé');
 const copy={
 'skip-link':['Skip to content','Aller au contenu'],'brand-sub':['FIND AND REQUEST HEALTH RECORDS','TROUVER ET DEMANDER DES DOSSIERS DE SANTÉ'],
 'tab-journeys':['Examples','Exemples'],'tab-registry':['Find a custodian','Trouver un dépositaire'],'tab-about':['About','À propos'],
 'journey-kicker':['EXAMPLES','EXEMPLES'],'about-title':['About Ontario Access','À propos d’Ontario Access'],
 'about-purpose-title':['Find and request your records','Trouver et demander vos dossiers'],
 'about-purpose':['Ontario Access helps people in Ottawa find who holds their health records and prepare a request. Choose an example or find a facility to see its sources and access details.','Ontario Access aide les personnes à Ottawa à trouver qui détient leurs dossiers de santé et à préparer une demande. Choisissez un exemple ou un établissement pour consulter ses sources et ses modalités d’accès.'],
 'about-scope':['The tool helps you find and request records. It does not give medical advice, log into portals or submit requests.','L’outil vous aide à trouver et à demander des dossiers. Il ne donne pas de conseils médicaux, ne se connecte pas aux portails et n’envoie pas de demandes.'],
 'about-independent-title':['An independent project','Un projet indépendant'],
 'about-independent':['Ontario Access is not affiliated with or endorsed by any hospital or the Government of Ontario.','Ontario Access n’est affilié à aucun hôpital ni au gouvernement de l’Ontario et n’est pas approuvé par ces organismes.'],
 'about-team':['The project is led by Zack van Allen, with registry collaboration from Xin Ke Law-Gallagher.','Le projet est dirigé par Zack van Allen, avec la collaboration de Xin Ke Law-Gallagher pour le registre.'],
 'about-privacy-title':['Your information stays with you','Vos renseignements restent avec vous'],
 'about-privacy':['We collect no personal information. There are no accounts or analytics. Details entered in a letter stay in this tab’s memory and are cleared when you reload or change examples. Only a download or print you choose creates a copy.','Nous ne recueillons aucun renseignement personnel. Il n’y a ni compte ni outil d’analyse. Les renseignements saisis dans une lettre restent en mémoire dans cet onglet et s’effacent au rechargement ou au changement d’exemple. Seuls un téléchargement ou une impression choisis créent une copie.'],
 'about-external':['Official source and problem-report links open external websites. Keep personal information out of public issue reports. The hosting service handles ordinary web requests under its own privacy policy.','Les liens vers les sources officielles et les signalements ouvrent des sites externes. Ne mettez aucun renseignement personnel dans un signalement public. Le service d’hébergement traite les requêtes Web ordinaires selon sa propre politique de confidentialité.'],
 'about-quality-title':['How we keep details current','Comment nous tenons les renseignements à jour'],
 'about-quality':['Entries link to official sources and show the date of their last check. A team confirmation has its own date. Entries without checked access details provide directory links. Report a broken link or an incorrect detail so it can be reviewed.','Les entrées renvoient aux sources officielles et indiquent la date de la dernière vérification. Une confirmation de l’équipe porte sa propre date. Les entrées sans modalités d’accès vérifiées fournissent les liens du répertoire. Signalez un lien brisé ou un détail incorrect pour qu’il soit examiné.'],
 'about-legal':['This is general information, not legal advice.','Ces renseignements sont généraux et ne constituent pas un avis juridique.'],
 'about-open-title':['Open source and open data','Code et données ouverts'],
 'about-open':['The public site code and registry data are available on GitHub. Official source pages remain the work of their respective organizations.','Le code du site et les données du registre sont disponibles sur GitHub. Les pages sources officielles demeurent l’œuvre de leurs organismes respectifs.'],
 'about-source':['View the public repository','Consulter le dépôt public'],'about-contact-title':['Contact','Nous joindre'],
 'about-contact':['A project contact method will be added here. For a website or directory issue, use Report a problem.','Un moyen de joindre le projet sera ajouté ici. Pour un problème du site ou du répertoire, utilisez Signaler un problème.'],
 'about-report':['Report a problem','Signaler un problème'],'report-problem':['Report a problem','Signaler un problème']};
 for(const[id,values]of Object.entries(copy))$(id).textContent=choose(...values);
 $('about-report').href=issueUrl('about');$('report-problem').href=issueUrl(current);
}
for(const id of ['journeys','registry','about'])$('tab-'+id).addEventListener('click',()=>view(id));
$('language').addEventListener('change',translate);
window.NavigatorProduct={view,translate,issueUrl,addReviewStatus,addProblemLink};
translate();view('journeys');
})();
