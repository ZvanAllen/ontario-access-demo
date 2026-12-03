/* Public product shell. No model, analytics or personal-data endpoint. Explicit local storage is owned by the tracker and isolated inbox. */
(() => {
'use strict';
const $=id=>document.getElementById(id),language=()=>document.documentElement.lang==='fr'?'fr':'en';
const choose=(en,fr)=>language()==='fr'?fr:en;
const brand=window.OpenDossierConfig.name;
let current='flow';
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function sourceLink(url,label,context=''){
 try{
  const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;
  const a=node('a',label||u.hostname,'source-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';
  const title=typeof context==='object'?(context?.[language()]||context?.en||''):context;
  // Source URLs are public registry data. Retain the page path so different
  // destinations remain distinct in a screen reader's list of links.
  let page=u.hostname+u.pathname+u.search+u.hash;try{page=decodeURI(page);}catch{/* Retain a malformed public URL's escaped spelling. */}
  a.setAttribute('aria-label',[label||u.hostname,title,page].filter(Boolean).join(' — '));return a;
 }catch{return null;}
}
function issueUrl(id='page'){
 const safeId=typeof id==='string'&&/^[a-z0-9-]{1,100}$/.test(id)?id:'page';
 const title=brand+': '+safeId;
 const body=choose('Describe the incorrect link or public information. Please do not include names, health details, documents or other personal information.','Indiquez le lien ou le détail public à corriger. Ne joignez ni nom, ni détail de santé, ni document privé.');
 return 'https://github.com/ZvanAllen/ontario-access-demo/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
}
function addProblemLink(parent,id){const a=node('a',choose('Report a problem','Signaler un problème'),'report-link');a.href=issueUrl(id);a.target='_blank';a.rel='noopener noreferrer';parent.append(a);return a;}
function addReviewStatus(parent,entry,links){
 const checked=entry.last_checked||entry.reviewed_on||entry.verified_on||'';
 const confirmed=entry.human_confirmed_on||(!entry.draft&&entry.reviewed_on)||entry.verified_on||'';
 const level=Number(entry.verification_level??(entry.tier==='verified'||entry.draft===false?3:0));
 const stale=checked&&/^\d{4}-\d{2}-\d{2}$/.test(checked)&&(Date.now()-Date.parse(checked+'T00:00:00Z'))>90*86400000;
 const flagged=entry.needs_recheck===true||entry.needs_recheck==='true';
 const changed=flagged&&entry.source_changed===true;
 const reviewDue=flagged||Boolean(stale);
 const label=choose('Last checked ','Dernière vérification : ')+(checked?(window.NavigatorLocale?.date(checked,language())||checked):choose('not recorded','date non indiquée'));
 const a=sourceLink((links||entry.source_urls||entry.sources||[])[0],label,entry['name_'+language()]||entry.name_en||entry.name||'')||node('span',label);
 a.className='checked-date';parent.append(a);
 if(confirmed&&level===3&&!reviewDue){const badge=node('span',choose('Confirmed by our team ','Confirmé par notre équipe le ')+(window.NavigatorLocale?.date(confirmed,language())||confirmed),'confirmed-badge');parent.append(badge);}
 if(reviewDue){const name=typeof entry.name==='object'?entry.name[language()]||entry.name.en:entry['name_'+language()]||entry.name_en||choose('the organization','l’organisme');const notice=changed?choose('This page has changed since we last checked. Confirm details with ','Cette page a changé depuis notre dernière vérification. Confirmez les détails auprès de '):choose('This information is due for review. Confirm details with ','Ces renseignements doivent être vérifiés de nouveau. Confirmez les détails auprès de ');parent.append(node('p',notice+name+'.','change-notice'));}
}
function view(name){if(!['flow','journeys','registry','requests','settings','about','privacy','rights'].includes(name))return;current=name;if(name!=='rights')window.NavigatorRights?.clearPrivate();if(name==='rights')window.NavigatorRights?.render();if(name!=='requests')window.NavigatorLifecycle?.clearPrivate();if(name==='requests'){if(window.NavigatorHub)window.NavigatorHub.render();else window.NavigatorLifecycle?.render();}if(name==='settings')window.NavigatorSettings?.render();if(name!=='flow')window.NavigatorNatural?.clear();document.body.classList.remove('flow-home');document.body.classList.remove('flow-question');if(name==='flow'&&window.NavigatorFlow?.isQuestion?.())document.body.classList.add('flow-question');if(name==='flow'&&window.NavigatorFlow?.isHome?.())document.body.classList.add('flow-home');for(const id of ['flow','journeys','registry','requests','settings','about','privacy','rights']){const selected=id===name;$('view-'+id).hidden=!selected;$('tab-'+id).className=selected?'active':'';if(selected)$('tab-'+id).setAttribute('aria-current','page');else $('tab-'+id).removeAttribute('aria-current');}$('report-problem').href=issueUrl(name);}
function translate(){
 const other=language()==='fr'?'en':'fr';$('language').textContent=other==='fr'?'Français':'English';$('language').href='#'+other;$('language').setAttribute('lang',other);$('language').setAttribute('hreflang',other);$('main-navigation').setAttribute('aria-label',choose('Main navigation','Navigation principale'));document.title=brand+choose(' · Get your health records',' · Obtenez votre dossier de santé');$('brand-name').textContent=brand;$('footer-brand').textContent=brand+' · EN / FR';$('brand-home').setAttribute('aria-label',brand+choose(' home',' — accueil'));document.body.classList.remove('flow-home');if(current==='flow'&&window.NavigatorFlow?.isHome?.())document.body.classList.add('flow-home');
 const copy={
 'skip-link':['Skip to content','Aller au contenu'],'brand-sub':['FIND AND REQUEST HEALTH RECORDS','TROUVER ET DEMANDER DES DOSSIERS DE SANTÉ'],
 'header-records':['My records','Mes dossiers'],'tab-requests':['My records','Mes dossiers'],'tab-settings':['Settings','Réglages'],'tab-flow':['Get records','Obtenir des dossiers'],'tab-journeys':['Examples','Exemples'],'tab-registry':['Directory','Répertoire'],'tab-rights':['Your rights','Vos droits'],'about-rights-link':['Know your rights','Connaître vos droits'],'tab-about':['About','À propos'],'tab-privacy':['Privacy','Confidentialité'],
 'journey-kicker':['EXAMPLES','EXEMPLES'],'about-title':['About __PRODUCT_NAME__','À propos du projet __PRODUCT_NAME__'],
 'about-purpose-title':['Find and request your records','Trouver et demander vos dossiers'],
 'about-purpose':['__PRODUCT_NAME__ helps you get your health records in Ottawa. Choose the records you need, find the right place and prepare a request to send.','__PRODUCT_NAME__ vous aide à obtenir votre dossier de santé à Ottawa. Choisissez vos documents, trouvez à qui les demander et préparez une demande prête à envoyer.'],
 'about-scope':['The tool helps you find and request records. It does not give medical advice, log into portals or submit requests.','L’outil vous aide à trouver et à demander des dossiers. Il ne donne pas de conseils médicaux, ne se connecte pas aux portails et n’envoie pas de demandes.'],
 'about-independent-title':['An independent project','Un projet indépendant'],
 'about-independent':['__PRODUCT_NAME__ is not affiliated with or endorsed by any hospital or the Government of Ontario.','__PRODUCT_NAME__ n’est affilié à aucun hôpital ni au gouvernement de l’Ontario et n’est pas approuvé par ces organismes.'],
 'about-team':['The project is led by Zack van Allen and Xin Ke Law-Gallagher.','Le projet est dirigé conjointement par Zack van Allen et Xin Ke Law-Gallagher.'],
 'about-privacy-title':['Your information stays with you','Vos renseignements restent avec vous'],
 'about-privacy':['What you type stays on this device. We never see it. Forms and letters stay in this browser tab until you choose to keep a copy.','Les renseignements personnels des formulaires et des lettres restent dans votre onglet. L’application ne les transmet ni au projet, ni à un service d’IA, ni à un fournisseur de soins.'],
 'about-external':['Read how local fields, downloads, hosting and external links work.','Découvrez le fonctionnement des champs locaux, des téléchargements, de l’hébergement et des liens externes.'],
 'about-privacy-link':['Read the privacy page','Lire la page sur la confidentialité'],
 'privacy-title':['Your privacy','Votre confidentialité'],
 'privacy-intro':['Prepare your request here. You decide when to download, print or send it.','Préparez votre demande ici. Vous choisissez quand la télécharger, l’imprimer ou l’envoyer.'],
 'privacy-local-title':['Details you enter','Les renseignements que vous saisissez'],
 'privacy-local':['What you type stays on this device. We never see it. Names, birth dates, health-card numbers and other form fields stay in this tab. We do not send your request or upload your files.','Les noms, dates de naissance, numéros de carte Santé, coordonnées et autres champs de demande restent en mémoire dans cet onglet. L’application ne les transmet ni à __PRODUCT_NAME__, ni à GitHub, ni à un service d’IA, ni à un fournisseur de soins. Elle ne téléverse aucun document et n’envoie pas votre demande.'],
 'privacy-storage':['There are no accounts, ads or tracking tools. Searches run on this device. We do not save what you type in a search.','L’application n’a ni compte, ni publicité, ni outil d’analyse. Les recherches d’établissements et en texte libre se font dans votre navigateur. Le texte de ces recherches n’est pas enregistré.'],
 'privacy-saved-title':['What you choose to keep','Ce que vous choisissez de conserver'],
 'privacy-plans':['Saved plans keep only the place, record type, rough period and who the request is for. Save this plan is the only way to keep one. Names and letter fields are never saved. Other users of this browser profile can see saved plans. Delete them in My records.','Les plans gardent seulement le lieu, le type de document, la période et pour qui est la demande. Seul le bouton Enregistrer ce plan les conserve. Aucun nom ni champ de lettre n’est enregistré. Les autres usagers de ce profil peuvent voir les plans. Supprimez-les dans Mes dossiers.'],
 'privacy-offline':['Make available offline downloads public site files to this device. It does not save form fields. The browser may check for public updates when connected. Remove offline public files clears that copy; saved plans, the tracker and inbox stay on the device. Clearing all site data can erase them.','Rendre disponible hors ligne télécharge les fichiers publics du site sur cet appareil, sans les champs des formulaires. Le navigateur peut chercher des mises à jour publiques avec une connexion. Supprimer les fichiers publics hors ligne efface cette copie. Les plans, suivis et dossiers restent sur l’appareil. Effacer toutes les données du site peut les supprimer.'],
 'privacy-tracker':['Choose Save this request on this device to track it in My records. This keeps the place, record types, dates, sending method and status. Others who use this browser profile can see them. Delete all tracked requests clears the tracker. It leaves forms, the inbox and downloaded files alone.','Mes dossiers enregistre une demande seulement lorsque vous choisissez Enregistrer cette demande sur cet appareil. L’organisme, les types de documents, les dates, le mode d’envoi et le statut restent dans ce profil de navigateur. Toute personne utilisant ce profil peut les voir. Tout supprimer dans le suivi efface ce suivi, sans effacer les champs, la boîte de dossiers ou les fichiers téléchargés.'],
 'privacy-inbox':['The optional inbox beta keeps your files on this device. A secret phrase protects them. It does not upload or sync them. Lock it on a shared device. Delete everything in this inbox removes its local files. Copies you export and device backups stay where you put them.','La boîte de dossiers bêta facultative conserve les documents que vous ajoutez, chiffrés sur cet appareil avec votre phrase secrète. Elle ne les téléverse ni ne les synchronise. Verrouillez-la sur un appareil partagé. Son bouton Tout supprimer efface le coffre local; les copies exportées et les sauvegardes de l’appareil restent sous votre contrôle.'],
 'privacy-clear-title':['Clear fields and keep copies','Effacer les champs et conserver les copies'],
 'privacy-clear':['Clear fields, Start over or reload to erase the fields in this tab. Changing your choices or example clears them too. Your browser has its own settings for saved forms, history and backups.','Effacer les champs, Recommencer ou recharger efface les champs de cet onglet. Changer vos choix ou l’exemple les efface aussi. Le navigateur gère ses propres copies, son historique et ses sauvegardes.'],
 'privacy-copies':['Download or Print makes a copy only when you choose it. You control those files and pages. Clearing this page does not delete them. Read your request, then send it yourself using the steps shown.','Le téléchargement et l’impression créent des copies seulement lorsque vous choisissez ces actions. Les fichiers téléchargés et les pages imprimées restent sous votre contrôle; effacer cette page ne les supprime pas. Vérifiez la demande et envoyez-la vous-même selon la méthode indiquée par l’organisme.'],
 'privacy-host-title':['Loading this website','Le chargement du site'],
 'privacy-host':['GitHub Pages hosts this site. When you load it, GitHub may process your IP address and the time of the visit. Its privacy policy applies. Form fields are never part of those requests.','Le site public est hébergé par GitHub Pages. Son chargement connecte votre navigateur à GitHub, qui peut traiter des renseignements techniques comme votre adresse IP et l’heure de la requête selon sa propre politique de confidentialité. Les champs que vous remplissez ne font pas partie de ces requêtes.'],
 'privacy-host-policy':['GitHub privacy statement','Déclaration de confidentialité de GitHub'],
 'privacy-links-title':['Official links and problem reports','Les liens officiels et les signalements'],
 'privacy-links':['A source or portal link opens another website. That site has its own privacy policy. We never add your form fields to these links.','Ouvrir une source officielle ou un portail vous mène au site d’un autre organisme, où sa politique de confidentialité s’applique. Les champs personnels de cette page ne sont pas ajoutés à ces liens.'],
 'privacy-reports':['Report a problem opens a public form on GitHub. The link has only a page ID and a fixed message. What you post may be public. Tell us which link or detail is wrong. Leave out names, health details and filled forms. Do not add images of private details.','Signaler un problème ouvre un formulaire public sur GitHub. Le lien contient un code de page et un texte fixe. Ce que vous publiez peut être public. Indiquez le lien ou le détail à corriger. Ne joignez ni nom, ni détail de santé, ni formulaire rempli, ni image de données privées.'],
 'privacy-report':['Report a website privacy problem','Signaler un problème de confidentialité du site'],
 'about-feedback':['Feedback and community reports','Commentaires et rapports de la communauté'],
 'privacy-feedback':['Feedback collection is not open yet. The prepared feedback page sends nothing.','La collecte de commentaires n’est pas encore ouverte. La page préparée n’envoie rien.'],
 'about-data-quality':['See data quality and coverage','Voir la qualité et la couverture des données'],
 'about-quality-title':['How we keep details current','Comment nous tenons les renseignements à jour'],
 'about-quality':['Entries link to official sources and show the date of their last check. A team confirmation has its own date. Entries without checked access details provide directory links. Report a broken link or an incorrect detail so it can be reviewed.','Les entrées renvoient aux sources officielles et indiquent la date de la dernière vérification. Une confirmation de l’équipe porte sa propre date. Les entrées sans modalités d’accès vérifiées fournissent les liens du répertoire. Signalez un lien brisé ou un détail incorrect pour qu’il soit examiné.'],
 'about-legal':['This is general information, not legal advice.','Ces renseignements sont généraux et ne constituent pas un avis juridique.'],
 'about-open-title':['Open source and open data','Code et données ouverts'],
 'about-open':['You can read the site code and data on GitHub. The source pages belong to the groups that wrote them.','Le code du site et les données du registre sont disponibles sur GitHub. Les pages sources officielles demeurent l’œuvre de leurs organismes respectifs.'],
 'about-source':['View the public repository','Consulter le dépôt public'],'about-contact-title':['Contact','Nous joindre'],
 'about-contact':['A project contact method will be added here. For a website or directory issue, use Report a problem.','Un moyen de joindre le projet sera ajouté ici. Pour un problème du site ou du répertoire, utilisez Signaler un problème.'],
 'about-report':['Report a problem','Signaler un problème'],'report-problem':['Report a problem','Signaler un problème']};
 for(const[id,values]of Object.entries(copy))$(id).textContent=choose(...values).replaceAll('__PRODUCT_NAME__',brand);
 if($('about-feedback'))$('about-feedback').href='./feedback/index.html#lang='+language();
 $('about-data-quality').href='./data-quality.html#'+language();$('about-report').href=issueUrl('about');$('privacy-report').href=issueUrl('privacy');$('report-problem').href=issueUrl(current);
}
for(const id of ['flow','journeys','registry','requests','settings','about','privacy','rights'])$('tab-'+id).addEventListener('click',()=>view(id));
$ ('header-records').addEventListener('click',()=>{view('requests');$('hub-title')?.focus();});
$('about-rights-link').addEventListener('click',()=>window.NavigatorRights?.open('access'));
$('about-privacy-link').addEventListener('click',()=>{view('privacy');$('privacy-title').focus();});
function setLanguage(value){document.documentElement.lang=value==='fr'?'fr':'en';window.history?.replaceState(null,'','#'+language());translate();$('language').dispatchEvent(new Event('change'));}
$('language').addEventListener('click',event=>{event.preventDefault();setLanguage(language()==='fr'?'en':'fr');});
document.documentElement.lang=/^#(?:fr$|records-fr$|lang=fr(?:&|$)|requests\/[a-z0-9-]+\/followup\?lang=fr$)/.test(window.location?.hash||'')?'fr':'en';
// Keep one navigation landmark: header on desktop, footer on phones.
if(window.matchMedia){const desktop=window.matchMedia('(min-width: 960px)'),nav=$('main-navigation'),footer=nav.nextElementSibling;const placeNavigation=()=>{if(desktop.matches)$('masthead').insertBefore(nav,$('language').parentElement);else footer.before(nav);};desktop.addEventListener('change',placeNavigation);placeNavigation();}
$('brand-home').addEventListener('click',event=>{event.preventDefault();window.NavigatorFlow?.reset();view('flow');});
function icon(name){const source=window.OpenDossierIcons?.[name];if(!source||typeof DOMParser==='undefined')return null;const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;if(svg.localName!=='svg')return null;const n=document.importNode(svg,true);n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');n.setAttribute('class','record-icon');return n;}
window.NavigatorProduct={view,translate,setLanguage,issueUrl,sourceLink,addReviewStatus,addProblemLink,icon};
window.addEventListener('hashchange',()=>{if(/^#records-(en|fr)$/.test(window.location.hash)){document.documentElement.lang=window.location.hash.endsWith('fr')?'fr':'en';translate();$('language').dispatchEvent(new Event('change'));view('requests');}});
translate();view('flow');
})();
