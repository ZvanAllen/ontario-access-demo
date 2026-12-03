/* Fill audited official blank forms in memory. No personal-value network or storage. */
(function(root){
'use strict';
let bundle=root.NAV_STATIC?.forms||{forms:[],templates:{}};
const ready=root.NAV_STATIC?Promise.resolve():fetch('/api/forms',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('forms_unavailable');return r.json();}).then(v=>{bundle=v;}).catch(()=>{});
let templateLoading=null;
async function templateBytes(id){
 if(!/^[a-f0-9]{64}$/.test(id))throw Error('form_template_invalid');
 if(Object.prototype.hasOwnProperty.call(bundle.templates||{},id))return bundle.templates[id];
 if(bundle.templates_asset!=='./form-templates.js'||!root.document||!root.crypto?.subtle)throw Error('form_template_unavailable');
 if(!templateLoading)templateLoading=new Promise((resolve,reject)=>{
  const script=root.document.createElement('script');script.src='./form-templates.js';script.async=true;
  script.onload=()=>{script.remove();resolve();};script.onerror=()=>{script.remove();templateLoading=null;reject(Error('form_template_unavailable'));};
  root.document.head.appendChild(script);
 });
 await templateLoading;
 const encoded=Object.prototype.hasOwnProperty.call(root.NavigatorFormTemplates||{},id)?root.NavigatorFormTemplates[id]:null;
 if(typeof encoded!=='string')throw Error('form_template_unavailable');
 const bytes=Uint8Array.from(root.atob(encoded),c=>c.charCodeAt(0));
 const actual=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(actual!==id)throw Error('form_template_hash_mismatch');
 return bytes;
}
function availableFor(cid,language){return(bundle.forms||[]).filter(f=>f.custodian_id===cid&&f.client_fill_ready==='true'&&(f.language===language||f.language==='bilingual'));}
function stringValue(v){return typeof v==='string'?v:'';}
function wrap(value,width,font,size){const words=value.replace(/\s+/g,' ').trim().split(' '),lines=[];let line='';for(const word of words){if(font.widthOfTextAtSize(word,size)>width)throw Error('form_value_too_long');if(font.widthOfTextAtSize((line+' '+word).trim(),size)>width){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);return lines;}
function valueFor(key,values){
 if(key==='_date_range')return [values.from,values.to].map(stringValue).filter(Boolean).join(' - ');
 if(key==='_records_and_dates'||key==='_record_lines')return [values.records,valueFor('_date_range',values)].filter(Boolean).join('; ');
 if(key==='_requester_name')return stringValue(values.for_whom==='self'?values.name:values.caregiver_name);
 return stringValue(values[key]);
}
function stripAutomaticActions(pdf,lib){
 const visited=new Set(),keys=['OpenAction','AA','A','JavaScript','JS','EmbeddedFiles'];
 function visit(object){if(!object||visited.has(object))return;visited.add(object);if(object instanceof lib.PDFDict){for(const key of keys)object.delete(lib.PDFName.of(key));for(const[,value]of object.entries())visit(value);}else if(object instanceof lib.PDFArray)for(const value of object.asArray())visit(value);}
 for(const[,object]of pdf.context.enumerateIndirectObjects())visit(object);
}
function fitField(field,value,config,font){
 const size=config.font_size||10,widgets=field.acroField.getWidgets();if(!widgets.length)throw Error('form_widget_missing');
 font.encodeText(value); // Unsupported scripts fail safely; the local letter remains available.
 const rects=widgets.map(w=>w.getRectangle()),width=Math.min(...rects.map(r=>Math.abs(r.width)))-4,height=Math.min(...rects.map(r=>Math.abs(r.height)))-4;
 if(config.multiline){const lines=wrap(value,width,font,size);if(lines.length*size*1.3>height)throw Error('form_value_too_long');value=lines.join('\n');field.enableMultiline();}
 else{if(/[\r\n]/.test(value)||font.widthOfTextAtSize(value,size)>width||font.heightAtSize(size)>height)throw Error('form_value_too_long');field.disableMultiline();}
 field.setText(value);field.acroField.setDefaultAppearance('/Helvetica '+size+' Tf 0 g');field.updateAppearances(font);
}
function addFooter(pdf,font,lib,notice){
 const pages=pdf.getPages(),last=pages[pages.length-1],{width,height}=last.getSize(),band=24;
 // Preserve the original layout and every interactive widget; reserve new space
 // below it, including on sources whose existing footer reaches the page edge.
 last.setSize(width,height+band);last.translateContent(0,band);last.resetPosition();
 const annotations=last.node.Annots();if(annotations)for(const ref of annotations.asArray()){
  const annotation=pdf.context.lookup(ref);if(!(annotation instanceof lib.PDFDict))continue;
  const rect=annotation.lookup(lib.PDFName.of('Rect'));if(rect instanceof lib.PDFArray&&rect.size()===4){const v=rect.asArray().map(x=>x.asNumber());annotation.set(lib.PDFName.of('Rect'),pdf.context.obj([v[0],v[1]+band,v[2],v[3]+band]));}
 }
 last.drawText(notice,{x:20,y:8,size:8,font,color:lib.rgb(.2,.2,.2)});
}
async function createPDF(formId,values={}){
 try{
  await ready;
  const spec=(bundle.forms||[]).find(f=>f.form_id===formId&&f.client_fill_ready==='true');
  if(!spec||!root.PDFLib)throw Error('form_unavailable');
  const language=values.language==='fr'?'fr':values.language==='en'?'en':root.document?.documentElement?.lang==='fr'?'fr':'en';
  const lib=root.PDFLib,pdf=await lib.PDFDocument.load(await templateBytes(spec.template_id),{updateMetadata:false});
  const form=pdf.getForm();if(form.hasXFA())throw Error('form_unavailable');
  stripAutomaticActions(pdf,lib);
  const font=await pdf.embedFont(lib.StandardFonts.Helvetica);
  const mapping=typeof spec.field_mapping==='string'?JSON.parse(spec.field_mapping):spec.field_mapping;
  for(const[key,config]of Object.entries(mapping)){
   if(config.when==='other'&&values.for_whom==='self'||config.when==='self'&&values.for_whom!=='self')continue;
   let value=valueFor(key,values);if(!value)continue;
   const choice=config.by_record_type?config.by_record_type[values.record_type]:config;
   if(!choice)throw Error('form_record_type_unsupported');
   const fields=choice.fields,limit=config.max_chars||200;
   if(value.length>limit)throw Error('form_value_too_long');
   if(config.date_format&&!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('form_date_invalid');
   if(config.date_format==='MDY'&&/^\d{4}-\d{2}-\d{2}$/.test(value))value=value.slice(5,7)+'/'+value.slice(8,10)+'/'+value.slice(0,4);
   if(config.date_format==='DMY'&&/^\d{4}-\d{2}-\d{2}$/.test(value))value=value.slice(8,10)+'/'+value.slice(5,7)+'/'+value.slice(0,4);
   if(key==='_record_lines'){
    const width=Math.min(...fields.map(name=>Math.abs(form.getTextField(name).acroField.getWidgets()[0].getRectangle().width)))-4;
    const lines=wrap(value,width,font,config.font_size||10);if(lines.length>fields.length)throw Error('form_value_too_long');
    for(let i=0;i<lines.length;i++)fitField(form.getTextField(fields[i]),lines[i],config,font);
   }else{
    for(const name of fields)fitField(form.getTextField(name),value,config,font);
   }
   if(choice.checkbox)form.getCheckBox(choice.checkbox).check();
  }
  form.updateFieldAppearances(font);
  const notice=language==='fr'?'Ces renseignements sont généraux et ne constituent pas un avis juridique.':'This is general information, not legal advice.';
  addFooter(pdf,font,lib,notice);
  return await pdf.save({useObjectStreams:false,updateFieldAppearances:false});
 }catch{throw new Error('form_export_failed');}
}
root.NavigatorForms={ready,availableFor,createPDF};
})(typeof window==='undefined'?globalThis:window);
