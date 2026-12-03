/* A memory-only opt-in. No storage, network or persisted beta preference. */
(() => {
 'use strict';
 let enabled=false;
 const choose=(en,fr)=>document.documentElement.lang==='fr'?fr:en;
 function node(tag,text,id){const n=document.createElement(tag);n.textContent=text;if(id)n.id=id;return n;}
 function render(){
  const root=document.getElementById('view-settings');if(!root)return;
  root.replaceChildren();const heading=node('div','');heading.className='view-heading';heading.append(node('h1',choose('Settings','Réglages'),'settings-title'));root.append(heading);
  const offline=node('section','');offline.id='settings-offline';root.append(offline);window.NavigatorOffline?.render(offline);
  const card=node('div','');card.className='card settings-card';card.append(node('h2',choose('Records inbox · beta','Boîte de dossiers · bêta')));
  card.append(node('p',choose('Keep PDFs and images on this device, protected with your passphrase. This early version is optional.','Conservez des PDF et des images sur cet appareil, protégés par votre phrase secrète. Cette première version est facultative.')));
  card.append(node('p',choose('Your passphrase cannot be recovered. Keep copies of your original files.','Votre phrase secrète ne peut pas être récupérée. Gardez une copie de vos fichiers originaux.')));
  const button=node('button',enabled?choose('Disable inbox beta','Désactiver la boîte bêta'):choose('Enable inbox beta for this visit','Activer la boîte bêta pour cette visite'),'settings-inbox-toggle');button.type='button';button.setAttribute('aria-pressed',String(enabled));button.onclick=()=>{enabled=!enabled;render();document.getElementById('settings-inbox-toggle').focus();};card.append(button);
  if(enabled){const link=node('a',choose('Open records inbox','Ouvrir la boîte de dossiers'),'settings-inbox-open');link.className='source-link';link.href='./inbox.html#beta-'+(document.documentElement.lang==='fr'?'fr':'en');card.append(link);}
  root.append(card);
 }
 document.getElementById('language').addEventListener('change',render);
 window.addEventListener('pagehide',()=>{enabled=false;});
 window.addEventListener('pageshow',event=>{if(event.persisted){enabled=false;render();}});
 window.NavigatorSettings={render};render();
})();
