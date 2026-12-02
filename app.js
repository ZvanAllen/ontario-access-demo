(() => {
'use strict';
const $ = id => document.getElementById(id);
const state = {language:'en', answers:[], selected:null, citation:0, evaluation:null, budget:null, view:'replay', presentation:false, languageFallback:null};
const words = {
 en:{brand:'HEALTH RECORDS · LOCAL PROTOTYPE',privacy:'Research prototype. Check details with the organization before sending a request.',mode:'Replay only · no new inference',presentation:'Presentation mode',exitPresentation:'Exit presentation',replayTab:'Saved answers',safetyTab:'Safety checks',evaluationTab:'What evaluation caught',kicker:'FROM QUESTION TO EVIDENCE',title:'A clearer route to health records.',intro:'Four real answers, selected by the owner. Explore the citations behind each one.',count:'4 SAVED ANSWERS',scenario:'Choose a saved question',languageNote:'EN shows saved English answers; FR shows saved French answers. Each keeps its original citations.',saved:'SAVED REPLAY',original:'Original answer',reviewNote:'Owner selection, AI source review and hosted checking are separate. Replaying this answer makes no model calls.',hint:'Select a numbered citation to see its exact answer span and the cited source.',evidence:'Evidence',evidenceIntro:'Native citations connect these words to the saved public passages.',nativeSpan:'Exact native-cited answer span',citation:'Citation',sourceUnavailable:'This citation’s source is unavailable.',sourceOffset:'The provider returned answer offsets, not source-text offsets. The complete cited passage is shown below.',retrieved:'Retrieved',sourceDate:'Source date',unknown:'Unavailable',openSource:'Open official source',pathway:'Historical pathway snapshot',registry:'Saved with this answer; separate from the current facility registry.',recipient:'Recipient',channel:'Channel',destination:'Destination',fees:'Fees',aiReviewer:'AI reviewer',humanVerifier:'Human verifier',verifiedAt:'Human verification date',trace:'Behind the scenes',native:'Native API generation',transportNote:'Recorded HTTP transport, not model-only inference time.',tokens:'Generation tokens',inOut:'input / output',wall:'End-to-end wall',wallNote:'includes local safety and pacing steps',wallUnavailable:'No isolated complete per-answer measurement was recorded.',providerWall:'Provider-call wrapper',providerNote:'Not end-to-end; excludes launcher pacing.',stage:'Recorded stage',model:'Model',duration:'Native API time',usage:'Token usage',embed:'Retrieve',rerank:'Rerank',generate:'Generate with citations',badge:'Hosted support check',notRun:'Not run',billed:'Billed units',cached:'Cached tokens',stageNote:'Retained events only. No pipeline is running during replay. Billed units are shown separately from ordinary token counts.',safetyKicker:'LOCAL SAFETY CHECKS',safetyTitle:'A boundary before any model call.',safetyIntro:'These demonstrations use deterministic rules. Nothing is sent to a model.',safetyZero:'0 API CALLS',inputLabel:'Synthetic example only — never enter personal information',privacyExample:'Use fictitious identifier',clinicalExample:'Use clinical question',check:'Check locally',storage:'The input is cleared after checking. It is not saved in browser storage or server files.',emptyTitle:'A safe place to stop',emptyCopy:'Use a fictional example to see a privacy block or clinical abstention.',privacyBlocked:'Stopped before any model call',clinicalBlocked:'Clinical question: no model call',replayOnly:'Use a saved answer',notStored:'Input not stored',noProvider:'0 provider calls',evaluationKicker:'SMALL TESTS · REAL FINDINGS',evaluationTitle:'What evaluation caught.',evaluationIntro:'Development checks: small samples, single reviewer, not a benchmark.',evidenceFiles:'Recorded evidence',footer:'Local replay · EN / FR',recordedNative:'Recorded native generation',retainedRequests:'retained requests',loadFailure:'Saved evidence could not be verified. No model call was made. Check the local launch and retained files.',checking:'Checking locally…',safetyError:'The local check could not complete. No model call was made. The input has been cleared.',aiDate:'AI review date',wordBoundary:'Saved text remains unchanged.',zero:'No new model calls'},
 fr:{brand:'DOSSIERS DE SANTÉ · PROTOTYPE LOCAL',privacy:'Prototype de recherche. Vérifiez les détails auprès de l’organisme avant d’envoyer une demande.',mode:'Relecture uniquement · aucune nouvelle inférence',presentation:'Mode présentation',exitPresentation:'Quitter la présentation',replayTab:'Réponses enregistrées',safetyTab:'Contrôles de sécurité',evaluationTab:'Ce que l’évaluation a révélé',kicker:'DE LA QUESTION AUX SOURCES',title:'Un chemin plus clair vers les dossiers de santé.',intro:'Quatre réponses réelles, sélectionnées par le propriétaire. Explorez les sources de chacune.',count:'4 RÉPONSES ENREGISTRÉES',scenario:'Choisir une question enregistrée',languageNote:'EN affiche les réponses enregistrées en anglais; FR, celles en français. Chacune conserve ses citations d’origine.',saved:'RÉPONSE ENREGISTRÉE',original:'Réponse originale',reviewNote:'La sélection du propriétaire, la revue des sources par IA et le contrôle hébergé sont distincts. La relecture ne fait aucun appel au modèle.',hint:'Sélectionnez une citation numérotée pour voir le passage exact de la réponse et sa source.',evidence:'Sources',evidenceIntro:'Les citations natives relient ces mots aux passages publics enregistrés.',nativeSpan:'Passage exact de la réponse cité nativement',citation:'Citation',sourceUnavailable:'La source de cette citation est indisponible.',sourceOffset:'Le fournisseur a fourni des positions dans la réponse, pas dans la source. Le passage source cité est présenté en entier ci-dessous.',retrieved:'Récupéré le',sourceDate:'Date de la source',unknown:'Indisponible',openSource:'Ouvrir la source officielle',pathway:'Instantané historique du parcours',registry:'Enregistré avec cette réponse; distinct du registre actuel des établissements.',recipient:'Destinataire',channel:'Canal',destination:'Destination',fees:'Frais',aiReviewer:'Réviseur IA',humanVerifier:'Vérificateur humain',verifiedAt:'Date de vérification humaine',trace:'Dans les coulisses',native:'Génération : API native',transportNote:'Durée HTTP enregistrée, pas le temps d’inférence seul.',tokens:'Jetons de génération',inOut:'entrée / sortie',wall:'Durée de bout en bout',wallNote:'includes local safety and pacing steps',wallUnavailable:'Aucune durée complète et isolée par réponse n’a été enregistrée.',providerWall:'Appel avec contrôles locaux',providerNote:'Pas une durée de bout en bout ; exclut les pauses entre appels.',stage:'Étape enregistrée',model:'Modèle',duration:'Durée API native',usage:'Jetons',embed:'Recherche',rerank:'Reclassement',generate:'Génération avec citations',badge:'Contrôle de support hébergé',notRun:'Non exécuté',billed:'Unités facturées',cached:'Jetons en cache',stageNote:'Événements enregistrés seulement. Aucun traitement de génération ne s’exécute pendant la relecture. Les unités facturées sont distinctes du nombre total de jetons.',safetyKicker:'CONTRÔLES LOCAUX',safetyTitle:'Une limite avant tout appel au modèle.',safetyIntro:'Ces démonstrations utilisent des règles déterministes. Rien n’est envoyé à un modèle.',safetyZero:'0 APPEL API',inputLabel:'Exemple fictif uniquement — aucune information personnelle',privacyExample:'Utiliser un identifiant fictif',clinicalExample:'Utiliser une question clinique',check:'Vérifier localement',storage:'La saisie est effacée après vérification. Elle n’est conservée ni dans le navigateur ni dans les fichiers du serveur.',emptyTitle:'Savoir s’arrêter',emptyCopy:'Utilisez un exemple fictif pour voir un blocage de confidentialité ou une abstention clinique.',privacyBlocked:'Arrêt avant tout appel au modèle',clinicalBlocked:'Question clinique : aucun appel',replayOnly:'Utiliser une réponse enregistrée',notStored:'Saisie non conservée',noProvider:'0 appel au fournisseur',evaluationKicker:'PETITS TESTS · CONSTATS RÉELS',evaluationTitle:'Ce que l’évaluation a révélé.',evaluationIntro:'Vérifications de développement : petits échantillons, un seul réviseur, pas un banc d’essai.',evidenceFiles:'Éléments enregistrés',footer:'Relecture locale · EN / FR',recordedNative:'Génération native enregistrée',retainedRequests:'requêtes enregistrées',loadFailure:'Les éléments enregistrés n’ont pas pu être vérifiés. Aucun appel au modèle n’a été effectué. Vérifiez le lancement local et les fichiers.',checking:'Vérification locale…',safetyError:'Le contrôle local n’a pas pu aboutir. Aucun appel au modèle. La saisie a été effacée.',aiDate:'Date de revue IA',wordBoundary:'Le texte enregistré reste inchangé.',zero:'Aucun nouvel appel au modèle'}
};
function t(key){return words[state.language][key] || words.en[key] || key;}
function localized(value){return typeof value==='object' && value!==null ? value[state.language] || value.en || '' : value || '';}
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined && text!==null)node.textContent=String(text);if(cls)node.className=cls;return node;}
function clear(node){node.replaceChildren();return node;}
function line(parent,tag,text,cls){const n=el(tag,text,cls);parent.append(n);return n;}
function seconds(value){return typeof value==='number' && Number.isFinite(value) ? value.toFixed(3)+' s' : t('unknown');}
function number(value){return typeof value==='number' ? new Intl.NumberFormat(state.language).format(value) : t('unknown');}
function date(value){if(!value)return t('unknown');const d=new Date(value);return Number.isNaN(d.getTime())?t('unknown'):d.toLocaleDateString(state.language==='fr'?'fr-CA':'en-CA',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'})+' UTC';}
function sourceIds(c){return [...new Set(c.passage_ids || (c.sources || []).map(s=>s.id || (s.document || {}).id).filter(Boolean))];}
function citationsFor(a){return a.native_citations || (a.citations || []).map(c=>({...c,text:Array.from(a.text).slice(c.start,c.end).join('')}));}
function safeLink(url){try{const u=new URL(url);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch{return null;}}
function current(){return state.answers.find(a=>a.id===state.selected);}
function translate(){
 document.documentElement.lang=state.language;
 const map={'brand-sub':'brand','privacy-banner':'privacy','replay-state':'mode','tab-replay':'replayTab','tab-safety':'safetyTab','tab-evaluation':'evaluationTab','replay-kicker':'kicker','replay-title':'title','replay-intro':'intro','answer-count':'count','scenario-label':'scenario','language-note':'languageNote','saved-label':'saved','evidence-title':'evidence','evidence-intro':'evidenceIntro','trace-title':'trace','safety-kicker':'safetyKicker','safety-title':'safetyTitle','safety-intro':'safetyIntro','safety-zero':'safetyZero','safety-input-label':'inputLabel','privacy-example':'privacyExample','clinical-example':'clinicalExample','run-safety':'check','safety-storage':'storage','evaluation-kicker':'evaluationKicker','evaluation-title':'evaluationTitle','evaluation-intro':'evaluationIntro','footer-note':'footer'};
 for(const [id,key] of Object.entries(map))$(id).textContent=t(key);
 $('presentation').textContent=t(state.presentation?'exitPresentation':'presentation');
 renderOptions();if(current())renderAnswer();if(state.evaluation)renderEvaluation();renderBudget();
 if(!$('safety-result').dataset.state)renderSafetyEmpty();
}
function renderBudget(){const b=state.budget;$('usage').textContent=window.NAV_STATIC?t('zero'):b?`${state.language==='fr'?'Budget mensuel':'Monthly budget'}: ${number(b.committed_cad)} / ${number(b.monthly_cap_cad)} CAD`:t('unknown');}
function languageAnswers(){return state.answers.filter(a=>a.language===state.language);}
function selectLanguageAnswer(){
 const previous=current(),available=languageAnswers(),pair={'request82':'tuesday:01','tuesday:01':'request82'};
 const counterpart=previous && available.find(a=>a.id===pair[previous.id]);
 const next=previous?.language===state.language?previous:counterpart || available[0];
 state.languageFallback=previous && next && previous.language!==state.language && !counterpart ? previous.title : null;
 if(next?.id!==state.selected)state.citation=0;
 state.selected=next?.id || null;
}
function renderLanguageNotice(){
 const notice=$('language-change-notice'),a=current();notice.hidden=!state.languageFallback || !a;
 notice.textContent=notice.hidden?'':state.language==='fr'
  ? `Aucune réponse en français n’est enregistrée pour « ${localized(state.languageFallback)} ». L’exemple « ${localized(a.title)} » est affiché à la place.`
  : `No saved English answer is available for “${localized(state.languageFallback)}”. Showing “${localized(a.title)}” instead.`;
}
function renderOptions(){const selected=state.selected,available=languageAnswers();clear($('scenario'));for(const a of available){const option=el('option',`${a.language.toUpperCase()} · ${localized(a.title)}`);option.value=a.id;$('scenario').append(option);}$('scenario').value=selected || ''; $('scenario').disabled=available.length===0;$('answer-count').textContent=state.language==='fr'?`${available.length} RÉPONSES EN FRANÇAIS`:`${available.length} ENGLISH ANSWERS`;renderLanguageNotice();}
function renderTextWithCitations(parent,text,citations,selected,onSelect){
 clear(parent);const chars=Array.from(text);const bounds=new Set([0,chars.length]);
 for(const c of citations){bounds.add(c.start);bounds.add(c.end);}
 const points=[...bounds].filter(n=>Number.isInteger(n)&&n>=0&&n<=chars.length).sort((a,b)=>a-b);
 for(let i=1;i<points.length;i++){
  const start=points[i-1],end=points[i],active=citations[selected];
  const part=el('span',chars.slice(start,end).join(''));
  part.dataset.answerText='true';if(active && start>=active.start && end<=active.end)part.className='native-selected';parent.append(part);
  citations.forEach((c,index)=>{if(c.end===end){const b=el('button',index+1,'citation-marker'+(index===selected?' active':''));b.type='button';b.dataset.citation=String(index);b.setAttribute('aria-label',`${t('citation')} ${index+1}: ${c.text}`);b.setAttribute('aria-pressed',String(index===selected));b.addEventListener('click',()=>onSelect(index));parent.append(b);}});
 }
}
function selectCitation(index,focus=false){state.citation=index;renderTextWithCitations($('answer-text'),current().text,citationsFor(current()),index,n=>selectCitation(n));renderEvidence();if(focus)$('evidence-title').focus();}
function reviewLabel(a){
 if(state.language!=='fr')return a.label;
 return a.hosted_badge.status==='passed'?'Revu par le propriétaire; contrôle hébergé réussi':'Revu par le propriétaire; contrôle hébergé non exécuté';
}
function renderAnswer(){
 const a=current();if(!a)return;state.citation=Math.min(state.citation,Math.max(0,citationsFor(a).length-1));
 $('question').textContent=a.question;$('answer-language').textContent=`${t('original')} · ${a.language.toUpperCase()}`;
 $('answer-text').lang=a.language;$('question').lang=a.language;
 $('review-badge').textContent=reviewLabel(a);$('review-badge').title=a.label;$('review-badge').dataset.state=a.hosted_badge.status;
 $('review-explainer').textContent=t('reviewNote');$('citation-hint').textContent=`${citationsFor(a).length} ${a.native_citations?(state.language==='fr'?'citations natives':'native citations'):'citations'}. ${t('hint')}`;
 renderTextWithCitations($('answer-text'),a.text,citationsFor(a),state.citation,n=>selectCitation(n));
 renderEvidence();renderPathways();renderTrace();
 const gen=(a.metrics.stages || {}).generate || {};$('last-latency').textContent=`${t('recordedNative')}: ${seconds(gen.native_transport_seconds)}`;
}
function renderEvidence(){
 const a=current(),citations=citationsFor(a),c=citations[state.citation];
 $('citation-count').textContent=`${state.citation+1} / ${citations.length}`;
 clear($('citation-selector'));citations.forEach((cite,index)=>{const b=el('button',index+1,index===state.citation?'active':'');b.type='button';b.setAttribute('aria-label',`${t('citation')} ${index+1}`);b.setAttribute('aria-pressed',String(index===state.citation));b.addEventListener('click',()=>selectCitation(index));$('citation-selector').append(b);});
 const box=clear($('evidence-content'));if(!c)return;
 line(box,'div',t('nativeSpan'),'answer-span-label');const quote=line(box,'blockquote',null,'answer-span');quote.append(el('mark',Array.from(a.text).slice(c.start,c.end).join('')));quote.lang=a.language;
 line(box,'p',t('sourceOffset'),'source-note');
 for(const id of sourceIds(c)){
  const p=a.source_details.find(s=>s.id===id);if(!p){line(box,'p',t('sourceUnavailable'));continue;}
  const card=line(box,'section',null,'source-card');line(card,'h3',(p.title || '').replace(/SearchClose Icon$/, '').trim());const meta=line(card,'div',null,'source-meta');
  line(meta,'span',p.organization);line(meta,'span',p.language.toUpperCase());line(meta,'span',`${t('retrieved')}: ${date(p.retrieved_at)}`);line(meta,'span',`${t('sourceDate')}: ${date(p.source_date)}`);
  const passage=line(card,'div',p.text,'source-text');passage.lang=p.language;passage.dataset.passage=id;
  const href=safeLink(p.url);if(href){const link=line(card,'a',t('openSource')+' ↗','source-link');link.href=href;link.target='_blank';link.rel='noopener noreferrer';}
  line(card,'p',id,'source-note');
 }
}
function renderPathways(){
 const container=clear($('pathways')),box=line(container,'details');line(box,'summary',t('pathway'));line(box,'p',t('registry'),'small muted');for(const p of current().pathways || []){
  const card=line(box,'section',null,'pathway');
  const dl=line(card,'dl');const item=(label,value)=>{line(dl,'dt',label);line(dl,'dd',value || t('unknown'));};
  item(t('recipient'),p.recipient || p.organization);
  const channelNames=state.language==='fr'?{'telephone inquiry':'renseignements par téléphone','email inquiry':'renseignements par courriel','web navigation':'navigation Web'}:{};
  const channels=(p.channels || []).map(c=>channelNames[c] || c).join(' · ');item(t('channel'),channels);
  const destinations=(p.destinations || []).map(d=>d.value).filter(Boolean);item(t('destination'),destinations.join(' · '));
  const fees=(p.fees || []).map(f=>f.text || '').filter(Boolean);item(t('fees'),fees.length?fees.join(' '):t('unknown'));
  const ai=p.ai_review || {};line(card,'p',`${t('aiReviewer')}: ${ai.reviewer || t('unknown')} · ${t('aiDate')}: ${date(ai.reviewed_at)}\n${t('humanVerifier')}: ${p.verifier || t('unknown')} · ${t('verifiedAt')}: ${date(p.verified_at)}`,'provenance');
 }
}
function metric(parent,title,value,note){const m=line(parent,'div',null,'metric');line(m,'span',title);line(m,'strong',value);if(note)line(m,'small',note);}
function usageText(stage){if(!stage || !stage.available)return t('notRun');const tokens=stage.tokens;if(tokens && typeof tokens.input_tokens==='number')return `${number(tokens.input_tokens)} / ${number(tokens.output_tokens)}`;return t('unknown');}
function renderTrace(){
 const a=current(),m=a.metrics,stages=m.stages || {},gen=stages.generate || {},box=clear($('trace-content')),grid=line(box,'div',null,'metric-grid');
 metric(grid,t('native'),seconds(gen.native_transport_seconds),t('transportNote'));
 metric(grid,t('tokens'),gen.tokens?`${number(gen.tokens.input_tokens)} / ${number(gen.tokens.output_tokens)}`:t('unknown'),t('inOut'));
 metric(grid,t('wall'),seconds(m.end_to_end_wall_seconds),t('wallNote'));
 metric(grid,t('providerWall'),seconds(gen.provider_call_wall_seconds),t('providerNote'));
 line(box,'p',t('wallUnavailable'));
 const scroll=line(box,'div',null,'trace-scroll'),table=line(scroll,'table',null,'stage-table'),head=line(table,'thead'),tr=line(head,'tr');
 [t('stage'),t('model'),t('duration'),t('usage')].forEach(s=>line(tr,'th',s));const body=line(table,'tbody');
 const modelNames={embed:'Embed v5',rerank:'Rerank v5',generate:'Command A',badge:'Command A'};
 for(const key of ['embed','rerank','generate','badge']){const stage=stages[key]||{},row=line(body,'tr');[t(key),modelNames[key],stage.available?seconds(stage.native_transport_seconds):t('notRun'),usageText(stage)].forEach(s=>line(row,'td',s));}
 line(box,'p',t('stageNote'));
 for(const key of ['embed','rerank','generate','badge']){const stage=stages[key];if(!stage || !stage.available)continue;const billed=stage.billed_units;const components=[];if(billed)for(const [name,value] of Object.entries(billed))components.push(`${name}: ${number(value)}`);line(box,'p',`${t(key)} — ${t('billed')}: ${components.join('; ') || t('unknown')} · ${t('cached')}: ${number(stage.cached_tokens)}`,'small');}
}
function renderSafetyEmpty(){const box=clear($('safety-result'));line(box,'span','↳','result-symbol');line(box,'h2',t('emptyTitle'));line(box,'p',t('emptyCopy'),'muted');}
function view(name){state.view=name;for(const key of ['journeys','replay','safety','evaluation','registry','about']){ $('view-'+key).hidden=key!==name;$('tab-'+key).classList.toggle('active',key===name);if(key===name)$('tab-'+key).setAttribute('aria-current','page');else $('tab-'+key).removeAttribute('aria-current');}}
function renderEvaluation(){
 const box=clear($('evaluation-cards'));for(const c of state.evaluation.cards || []){
  const card=line(box,'article',null,'card evaluation-card');line(card,'span',c.date || t('unknown'),'date');line(card,'h2',localized(c.title));line(card,'p',localized(c.summary));line(card,'p',localized(c.limitations),'limitation');
  if(c.evidence_paths && c.evidence_paths.length){const d=line(card,'details');line(d,'summary',t('evidenceFiles'));const list=line(d,'ul');for(const path of c.evidence_paths)line(list,'li',path);}
 }
}
async function fetchJSON(path,options){if(window.NAV_STATIC){const key={'/api/demo':'demo','/api/evaluation':'evaluation','/api/status':'status'}[path];if(!key||options)throw new Error('static_read_only');return window.NAV_STATIC[key];}const r=await fetch(path,{cache:'no-store',...options});if(!r.ok)throw new Error('local_request_failed');return r.json();}
async function checkSafety(event){
 event.preventDefault();const text=$('safety-input').value;$('safety-input').value='';$('run-safety').disabled=true;const box=clear($('safety-result'));line(box,'p',t('checking'));
 try{const result=await fetchJSON('/api/safety',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,language:state.language})});
  if(result.model_calls!==0 || result.persisted!==false)throw new Error('unexpected_safety_result');
  clear(box);box.dataset.state=result.status;line(box,'span','↳','result-symbol');line(box,'h2',t(result.status==='privacy_block'?'privacyBlocked':result.status==='clinical_abstention'?'clinicalBlocked':'replayOnly'));line(box,'p',result.message);const facts=line(box,'div',null,'result-facts');line(facts,'span',t('noProvider'));line(facts,'span',t('notStored'));
 }catch{clear(box);delete box.dataset.state;line(box,'p',t('safetyError'));}finally{$('run-safety').disabled=false;}
}
$('language').addEventListener('change',()=>{state.language=$('language').value==='fr'?'fr':'en';selectLanguageAnswer();delete $('safety-result').dataset.state;translate();});
$('scenario').addEventListener('change',()=>{const next=languageAnswers().find(a=>a.id===$('scenario').value);if(!next)return;state.selected=next.id;state.citation=0;state.languageFallback=null;renderLanguageNotice();renderAnswer();});
$('presentation').addEventListener('click',()=>{state.presentation=!state.presentation;document.body.classList.toggle('presentation',state.presentation);$('presentation').setAttribute('aria-pressed',String(state.presentation));$('presentation').textContent=t(state.presentation?'exitPresentation':'presentation');});
for(const name of ['journeys','replay','safety','evaluation','registry','about'])$('tab-'+name).addEventListener('click',()=>view(name));
$('privacy-example').addEventListener('click',()=>{$('safety-input').value=state.language==='fr'?'Mon numéro de carte Santé est 0000-000-000.':'My health card number is 0000-000-000.';});
$('clinical-example').addEventListener('click',()=>{$('safety-input').value=state.language==='fr'?'Que signifient ces résultats?':'What do these test results mean?';});
$('safety-form').addEventListener('submit',checkSafety);
if(window.NAV_STATIC){$('tab-safety').hidden=true;$('safety-input').disabled=true;$('run-safety').disabled=true;$('privacy-example').disabled=true;$('clinical-example').disabled=true;}
translate();
const ready=Promise.allSettled([
 fetchJSON('/api/demo').then(data=>{if(data.mode!=='replay_only'||data.model_calls!==0||data.answers.length!==4)throw new Error('invalid_replay');state.answers=data.answers;selectLanguageAnswer();renderOptions();renderAnswer();$('load-status').hidden=true;$('replay-grid').hidden=false;}).catch(()=>{$('load-status').textContent=t('loadFailure');}),
 fetchJSON('/api/evaluation').then(data=>{state.evaluation=data;renderEvaluation();}).catch(()=>{$('evaluation-cards').textContent=t('loadFailure');}),
 fetchJSON('/api/status').then(data=>{state.budget=data;renderBudget();}).catch(()=>{$('usage').textContent=t('unknown');})
]);
window.NavigatorDemo={state,ready,renderTextWithCitations,sourceIds,selectCitation,translate,view};
})();
