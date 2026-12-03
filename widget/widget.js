/* Selection only: no network API, storage, analytics, messages or personal fields. */
(() => {'use strict';
const data=window.OpenDossierWidget,policy=window.NavigatorCompatibility,$=id=>document.getElementById(id);
let lang='en',place='not-sure',record=data.record_types[0].id,notice=null;
const t=(en,fr)=>lang==='fr'?fr:en,fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ready=()=>Boolean(policy&&data.registry?.compatibility?.version===1);
const classify=id=>ready()?policy.classify(data.registry,id,record):{status:'unknown'};
function validatePlace(){
 if(place==='not-sure')return;
 const result=classify(place);
 if(result.status==='unsupported'){notice=result.reason;place='not-sure';$('search').value='';}
}
function destination(){
 validatePlace();
 if(!ready()){$('continue').removeAttribute('href');$('continue').setAttribute('aria-disabled','true');return;}
 $('continue').removeAttribute('aria-disabled');
 const params=new URLSearchParams({lang,record_type:record,custodian_id:place});$('continue').href='../index.html#'+params;
}
function readLink(){
 const params=new URLSearchParams(location.hash.slice(1)),allowed=['lang','record_type','custodian_id'];
 if([...params.keys()].some(key=>!allowed.includes(key)||params.getAll(key).length!==1))return;
 if(params.has('lang')&&!['en','fr'].includes(params.get('lang')))return;
 if(params.has('record_type')&&!data.record_types.some(row=>row.id===params.get('record_type')))return;
 if(params.has('custodian_id')&&params.get('custodian_id')!=='not-sure'&&!data.places.some(row=>row.id===params.get('custodian_id')))return;
 lang=params.get('lang')||lang;record=params.get('record_type')||record;place=params.get('custodian_id')||place;
 validatePlace();
}
function notices(){
 const box=$('compatibility-notice');
 box.hidden=!notice&&ready();
 box.textContent=!ready()?t('The place list could not load. Reload this page.','La liste des lieux n’a pas pu être chargée. Rechargez cette page.'):
  notice?notice[lang]:'';
}
function places(){
 validatePlace();const box=$('places'),unknownBox=$('unknown-list');box.replaceChildren();unknownBox.replaceChildren();
 const query=fold($('search').value.trim()),matches=data.places.filter(p=>fold(p.en+' '+p.fr).includes(query));
 const supported=[],unknown=[];
 for(const row of matches){const status=classify(row.id).status;if(status==='supported')supported.push(row);else if(status==='unknown')unknown.push(row);}
 function choice(p,target){
  const b=document.createElement('button');b.type='button';b.textContent=p[lang];b.dataset.custodian=p.id;b.setAttribute('aria-pressed',String(place===p.id));
  b.addEventListener('click',()=>{if(p.id!=='not-sure'&&classify(p.id).status==='unsupported')return;place=p.id;notice=null;
   for(const old of document.querySelectorAll('#places button,#unknown-list button'))old.setAttribute('aria-pressed',String(old.dataset.custodian===place));destination();notices();});target.append(b);
 }
 choice({id:'not-sure',en:'I’m not sure',fr:'Je ne sais pas'},box);
 for(const row of supported)choice(row,box);for(const row of unknown)choice(row,unknownBox);
 $('count').textContent=t(supported.length+(supported.length===1?' place lists this record.':' places list this record.'),supported.length+(supported.length===1?' lieu indique détenir ce document.':' lieux indiquent détenir ce document.'));
 $('unknown-summary').textContent=t('Other places — record type not yet confirmed','Autres lieux — type de document à confirmer')+' ('+unknown.length+')';
 $('unknown-note').textContent=t('We have not confirmed this record type for these places. You can still choose one.','Nous n’avons pas confirmé ce type de document pour ces lieux. Vous pouvez quand même en choisir un.');
 $('unknown-places').hidden=unknown.length===0;
 if(place!=='not-sure'&&unknown.some(row=>row.id===place))$('unknown-places').open=true;
 destination();notices();
}
function render(){document.documentElement.lang=lang;document.title=data.name+t(' · Find health records',' · Trouver vos dossiers de santé');$('language').textContent=t('Français','English');$('language').lang=t('fr','en');$('title').textContent=t('Find your health records','Trouvez vos dossiers de santé');$('intro').textContent=t('Choose a record type and a place to see how to ask.','Choisissez un document et un lieu pour savoir comment faire votre demande.');$('type-label').textContent=t('What do you need?','De quoi avez-vous besoin ?');$('search-label').textContent=t('Find a hospital or clinic','Trouvez un hôpital ou une clinique');$('search').placeholder=t('Type a place name','Entrez le nom du lieu');$('privacy').textContent=t('Only your selected record type and place are sent to the navigator.','Seuls le type de document et le lieu choisis sont transmis au navigateur.');$('continue').textContent=t('Continue in ','Continuer dans ')+data.name+' →';$('about').textContent=t('About ','À propos de ')+data.name;
 $('record').replaceChildren();for(const r of data.record_types){const option=document.createElement('button');option.type='button';option.textContent=r[lang];option.dataset.record=r.id;option.setAttribute('aria-pressed',String(record===r.id));option.addEventListener('click',()=>{record=r.id;notice=null;validatePlace();$('record-picker').open=false;$('unknown-places').open=false;render();$('record-summary').focus();});$('record').append(option);}$('record-summary').textContent=data.record_types.find(r=>r.id===record)[lang];places();}
 $('continue').addEventListener('click',event=>{destination();if(!ready())event.preventDefault();});
 $('language').addEventListener('click',()=>{lang=lang==='en'?'fr':'en';history.replaceState(null,'','#lang='+lang);render();});
 window.addEventListener('hashchange',()=>{readLink();render();});$('search').addEventListener('input',places);readLink();render();
})();
