/* Public product shell. No model, analytics or personal-data endpoint. Explicit local storage is owned by the tracker and isolated inbox. */
(() => {
'use strict';
const $=id=>document.getElementById(id),language=()=>document.documentElement.lang==='fr'?'fr':'en';
const choose=(en,fr)=>language()==='fr'?fr:en;
const brand=window.OpenDossierConfig.name;
let current='flow';
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);if(cls)n.className=cls;return n;}
function sourceLink(url,label){try{const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;const a=node('a',label,'source-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}}
function issueUrl(id='page'){
 const safeId=typeof id==='string'&&/^[a-z0-9-]{1,100}$/.test(id)?id:'page';
 const title=brand+': '+safeId;
 const body=choose('Describe the incorrect link or public information. Please do not include names, health details, documents or other personal information.','Décrivez le lien ou le renseignement public à corriger. N’incluez aucun nom, renseignement de santé, document ou autre renseignement personnel.');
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
 const label=choose('Last checked ','Dernière vérification : ')+(checked||choose('not recorded','date non indiquée'));
 const a=sourceLink((links||entry.source_urls||entry.sources||[])[0],label)||node('span',label);
 a.className='checked-date';parent.append(a);
 if(confirmed&&level===3&&!reviewDue){const badge=node('span',choose('Confirmed by our team ','Confirmé par notre équipe le ')+confirmed,'confirmed-badge');parent.append(badge);}
 if(reviewDue){const name=typeof entry.name==='object'?entry.name[language()]||entry.name.en:entry['name_'+language()]||entry.name_en||choose('the organization','l’organisme');const notice=changed?choose('This page has changed since we last checked. Confirm details with ','Cette page a changé depuis notre dernière vérification. Confirmez les détails auprès de '):choose('This information is due for review. Confirm details with ','Ces renseignements doivent être vérifiés de nouveau. Confirmez les détails auprès de ');parent.append(node('p',notice+name+'.','change-notice'));}
}
function view(name){if(!['flow','journeys','registry','requests','settings','about','privacy'].includes(name))return;current=name;if(name!=='requests')window.NavigatorLifecycle?.clearPrivate();if(name==='requests')window.NavigatorLifecycle?.render();if(name==='settings')window.NavigatorSettings?.render();if(name!=='flow')window.NavigatorNatural?.clear();document.body.classList.remove('flow-home');document.body.classList.remove('flow-question');if(name==='flow'&&window.NavigatorFlow?.isQuestion?.())document.body.classList.add('flow-question');if(name==='flow'&&window.NavigatorFlow?.isHome?.())document.body.classList.add('flow-home');for(const id of ['flow','journeys','registry','requests','settings','about','privacy']){const selected=id===name;$('view-'+id).hidden=!selected;$('tab-'+id).className=selected?'active':'';if(selected)$('tab-'+id).setAttribute('aria-current','page');else $('tab-'+id).removeAttribute('aria-current');}$('report-problem').href=issueUrl(name);}
function translate(){
 const other=language()==='fr'?'en':'fr';$('language').textContent=other==='fr'?'Français':'English';$('language').href='#'+other;$('language').setAttribute('lang',other);$('language').setAttribute('hreflang',other);$('main-navigation').setAttribute('aria-label',choose('Main navigation','Navigation principale'));document.title=brand+choose(' · Get your health records',' · Obtenez votre dossier de santé');$('brand-name').textContent=brand;$('footer-brand').textContent=brand+' · EN / FR';$('brand-home').setAttribute('aria-label',brand+choose(' home',' — accueil'));document.body.classList.remove('flow-home');if(current==='flow'&&window.NavigatorFlow?.isHome?.())document.body.classList.add('flow-home');
 const copy={
 'skip-link':['Skip to content','Aller au contenu'],'brand-sub':['FIND AND REQUEST HEALTH RECORDS','TROUVER ET DEMANDER DES DOSSIERS DE SANTÉ'],
 'tab-requests':['My requests','Mes demandes'],'tab-settings':['Settings','Réglages'],'tab-flow':['Get records','Obtenir des dossiers'],'tab-journeys':['Examples','Exemples'],'tab-registry':['Directory','Répertoire'],'tab-about':['About','À propos'],'tab-privacy':['Privacy','Confidentialité'],
 'journey-kicker':['EXAMPLES','EXEMPLES'],'about-title':['About __PRODUCT_NAME__','À propos du projet __PRODUCT_NAME__'],
 'about-purpose-title':['Find and request your records','Trouver et demander vos dossiers'],
 'about-purpose':['__PRODUCT_NAME__ helps you get your health records in Ottawa. Choose the records you need, find the right place and prepare a request to send.','__PRODUCT_NAME__ vous aide à obtenir votre dossier de santé à Ottawa. Choisissez vos documents, trouvez à qui les demander et préparez une demande prête à envoyer.'],
 'about-scope':['The tool helps you find and request records. It does not give medical advice, log into portals or submit requests.','L’outil vous aide à trouver et à demander des dossiers. Il ne donne pas de conseils médicaux, ne se connecte pas aux portails et n’envoie pas de demandes.'],
 'about-independent-title':['An independent project','Un projet indépendant'],
 'about-independent':['__PRODUCT_NAME__ is not affiliated with or endorsed by any hospital or the Government of Ontario.','__PRODUCT_NAME__ n’est affilié à aucun hôpital ni au gouvernement de l’Ontario et n’est pas approuvé par ces organismes.'],
 'about-team':['The project is led by Zack van Allen and Xin Ke Law-Gallagher.','Le projet est dirigé conjointement par Zack van Allen et Xin Ke Law-Gallagher.'],
 'about-privacy-title':['Your information stays with you','Vos renseignements restent avec vous'],
 'about-privacy':['Personal details in forms and letters stay in your browser tab. The application does not send them to the project, an AI service or a health provider.','Les renseignements personnels des formulaires et des lettres restent dans votre onglet. L’application ne les transmet ni au projet, ni à un service d’IA, ni à un fournisseur de soins.'],
 'about-external':['Read how local fields, downloads, hosting and external links work.','Découvrez le fonctionnement des champs locaux, des téléchargements, de l’hébergement et des liens externes.'],
 'about-privacy-link':['Read the privacy page','Lire la page sur la confidentialité'],
 'privacy-title':['Your privacy','Votre confidentialité'],
 'privacy-intro':['Prepare your request here. You decide when to download, print or send it.','Préparez votre demande ici. Vous choisissez quand la télécharger, l’imprimer ou l’envoyer.'],
 'privacy-local-title':['Details you enter','Les renseignements que vous saisissez'],
 'privacy-local':['Names, dates of birth, health-card numbers, contact details and other request fields stay in this tab’s memory. The application does not send them to __PRODUCT_NAME__, GitHub, an AI service or a health provider. It does not upload documents or submit your request.','Les noms, dates de naissance, numéros de carte Santé, coordonnées et autres champs de demande restent en mémoire dans cet onglet. L’application ne les transmet ni à __PRODUCT_NAME__, ni à GitHub, ni à un service d’IA, ni à un fournisseur de soins. Elle ne téléverse aucun document et n’envoie pas votre demande.'],
 'privacy-storage':['The application has no accounts, advertising or analytics. Facility search and free-text matching run in your browser. What you type into those searches is not saved.','L’application n’a ni compte, ni publicité, ni outil d’analyse. Les recherches d’établissements et en texte libre se font dans votre navigateur. Le texte de ces recherches n’est pas enregistré.'],
 'privacy-saved-title':['What you choose to keep','Ce que vous choisissez de conserver'],
 'privacy-tracker':['My requests saves a request only when you choose Save this request on this device. It keeps the organization, record types, dates, sending method and status in this browser profile. Anyone using that profile may see them. Delete everything in My requests removes that tracker; it does not clear form fields, the inbox or downloaded files.','Mes demandes enregistre une demande seulement lorsque vous choisissez Enregistrer cette demande sur cet appareil. L’organisme, les types de documents, les dates, le mode d’envoi et le statut restent dans ce profil de navigateur. Toute personne utilisant ce profil peut les voir. Tout supprimer dans Mes demandes efface ce suivi, sans effacer les champs, la boîte de dossiers ou les fichiers téléchargés.'],
 'privacy-inbox':['The optional records inbox beta keeps the records you add encrypted on this device with your passphrase. It does not upload them or sync them. Lock the inbox on a shared device. Its Delete everything action removes its local vault; exported copies and device backups remain under your control.','La boîte de dossiers bêta facultative conserve les documents que vous ajoutez, chiffrés sur cet appareil avec votre phrase secrète. Elle ne les téléverse ni ne les synchronise. Verrouillez-la sur un appareil partagé. Son bouton Tout supprimer efface le coffre local; les copies exportées et les sauvegardes de l’appareil restent sous votre contrôle.'],
 'privacy-clear-title':['Clear fields and keep copies','Effacer les champs et conserver les copies'],
 'privacy-clear':['Use Clear fields, Start over or reload the page to clear the application’s copy. Changing the request choices or example also clears its personal fields. Your browser and device have their own settings for autofill, history and backups.','Utilisez Effacer les champs, Recommencer ou rechargez la page pour effacer la copie de l’application. Changer les choix de demande ou l’exemple efface aussi ses champs personnels. Votre navigateur et votre appareil ont leurs propres réglages de remplissage automatique, d’historique et de sauvegarde.'],
 'privacy-copies':['Download and Print create copies only when you choose those actions. Downloaded files and printed pages remain under your control; clearing this page does not delete them. Review the request and use the organization’s stated method to send it yourself.','Le téléchargement et l’impression créent des copies seulement lorsque vous choisissez ces actions. Les fichiers téléchargés et les pages imprimées restent sous votre contrôle; effacer cette page ne les supprime pas. Vérifiez la demande et envoyez-la vous-même selon la méthode indiquée par l’organisme.'],
 'privacy-host-title':['Loading this website','Le chargement du site'],
 'privacy-host':['The public site is hosted on GitHub Pages. Loading it connects your browser to GitHub, which may process technical information such as your IP address and request time under its own privacy policy. The form details you enter are not part of those requests.','Le site public est hébergé par GitHub Pages. Son chargement connecte votre navigateur à GitHub, qui peut traiter des renseignements techniques comme votre adresse IP et l’heure de la requête selon sa propre politique de confidentialité. Les champs que vous remplissez ne font pas partie de ces requêtes.'],
 'privacy-host-policy':['GitHub privacy statement','Déclaration de confidentialité de GitHub'],
 'privacy-links-title':['Official links and problem reports','Les liens officiels et les signalements'],
 'privacy-links':['Opening an official source or portal takes you to another organization’s website, where its privacy policy applies. Personal fields from this page are not added to those links.','Ouvrir une source officielle ou un portail vous mène au site d’un autre organisme, où sa politique de confidentialité s’applique. Les champs personnels de cette page ne sont pas ajoutés à ces liens.'],
 'privacy-reports':['Report a problem opens a public GitHub issue form. The link includes only the page or entry identifier and a standard message. Anything you choose to post there may be public. Describe the incorrect link or public detail; do not include personal names, health details, completed forms or screenshots containing personal information.','Signaler un problème ouvre un formulaire public sur GitHub. Le lien contient seulement l’identifiant de la page ou de l’entrée et un message standard. Tout ce que vous choisissez d’y publier peut être public. Décrivez le lien ou le renseignement public à corriger; n’ajoutez aucun nom personnel, renseignement de santé, formulaire rempli ou capture d’écran contenant des renseignements personnels.'],
 'privacy-report':['Report a website privacy problem','Signaler un problème de confidentialité du site'],
 'about-data-quality':['See data quality and coverage','Voir la qualité et la couverture des données'],
 'about-quality-title':['How we keep details current','Comment nous tenons les renseignements à jour'],
 'about-quality':['Entries link to official sources and show the date of their last check. A team confirmation has its own date. Entries without checked access details provide directory links. Report a broken link or an incorrect detail so it can be reviewed.','Les entrées renvoient aux sources officielles et indiquent la date de la dernière vérification. Une confirmation de l’équipe porte sa propre date. Les entrées sans modalités d’accès vérifiées fournissent les liens du répertoire. Signalez un lien brisé ou un détail incorrect pour qu’il soit examiné.'],
 'about-legal':['This is general information, not legal advice.','Ces renseignements sont généraux et ne constituent pas un avis juridique.'],
 'about-open-title':['Open source and open data','Code et données ouverts'],
 'about-open':['The public site code and registry data are available on GitHub. Official source pages remain the work of their respective organizations.','Le code du site et les données du registre sont disponibles sur GitHub. Les pages sources officielles demeurent l’œuvre de leurs organismes respectifs.'],
 'about-source':['View the public repository','Consulter le dépôt public'],'about-contact-title':['Contact','Nous joindre'],
 'about-contact':['A project contact method will be added here. For a website or directory issue, use Report a problem.','Un moyen de joindre le projet sera ajouté ici. Pour un problème du site ou du répertoire, utilisez Signaler un problème.'],
 'about-report':['Report a problem','Signaler un problème'],'report-problem':['Report a problem','Signaler un problème']};
 for(const[id,values]of Object.entries(copy))$(id).textContent=choose(...values).replaceAll('__PRODUCT_NAME__',brand);
 $('about-data-quality').href='./data-quality.html#'+language();$('about-report').href=issueUrl('about');$('privacy-report').href=issueUrl('privacy');$('report-problem').href=issueUrl(current);
}
for(const id of ['flow','journeys','registry','requests','settings','about','privacy'])$('tab-'+id).addEventListener('click',()=>view(id));
$('about-privacy-link').addEventListener('click',()=>{view('privacy');$('privacy-title').focus();});
function setLanguage(value){document.documentElement.lang=value==='fr'?'fr':'en';window.history?.replaceState(null,'','#'+language());translate();$('language').dispatchEvent(new Event('change'));}
$('language').addEventListener('click',event=>{event.preventDefault();setLanguage(language()==='fr'?'en':'fr');});
document.documentElement.lang=/^#(?:fr$|lang=fr(?:&|$)|requests\/[a-z0-9-]+\/followup\?lang=fr$)/.test(window.location?.hash||'')?'fr':'en';
// Keep one navigation landmark: header on desktop, footer on phones.
if(window.matchMedia){const desktop=window.matchMedia('(min-width: 960px)'),nav=$('main-navigation'),footer=nav.nextElementSibling;const placeNavigation=()=>{if(desktop.matches)$('masthead').insertBefore(nav,$('language').parentElement);else footer.before(nav);};desktop.addEventListener('change',placeNavigation);placeNavigation();}
$('brand-home').addEventListener('click',event=>{event.preventDefault();window.NavigatorFlow?.reset();view('flow');});
function icon(name){const source=window.OpenDossierIcons?.[name];if(!source||typeof DOMParser==='undefined')return null;const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;if(svg.localName!=='svg')return null;const n=document.importNode(svg,true);n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');n.setAttribute('class','record-icon');return n;}
window.NavigatorProduct={view,translate,setLanguage,issueUrl,addReviewStatus,addProblemLink,icon};
translate();view('flow');
})();
