/* Local text-to-PDF. No fetch, storage, logs, history or automatic exports. */
(function(root){
'use strict';
async function createLetterPDF(text,options={}){
 const lib=options.lib||root?.PDFLib;
 if(!lib||typeof text!=='string'||!text.length||text.length>50000)throw Error('letter_pdf_unavailable');
 try{
  const pdf=await lib.PDFDocument.create(),font=await pdf.embedFont(lib.StandardFonts.Helvetica);
  const content=text.replace(/\r\n?/g,'\n').replace(/\t/g,'    '),size=11,lineHeight=16,width=516;
  // Encode first: unsupported scripts produce a clear fallback, never omitted glyphs.
  font.encodeText(content.replace(/\n/g,''));
  const lines=[];
  for(const paragraph of content.split('\n')){
   if(!paragraph){lines.push('');continue;}
   let line='';
   for(const word of paragraph.match(/\S+|\s+/g)||[]){
    if(font.widthOfTextAtSize(line+word,size)<=width){line+=word;continue;}
    if(line.trim()){lines.push(line.trimEnd());line='';}
    if(!word.trim())continue;
    for(const character of word){if(font.widthOfTextAtSize(line+character,size)>width){lines.push(line);line='';}line+=character;}
   }
   lines.push(line.trimEnd());
  }
  let page=null,y=0;
  for(const line of lines){if(!page||y<48){page=pdf.addPage([612,792]);y=744;}if(line)page.drawText(line,{x:48,y,size,font,color:lib.rgb(0,0,0)});y-=lineHeight;}
  pdf.setTitle('Health records request');pdf.setSubject('');pdf.setAuthor('');pdf.setCreator('');pdf.setProducer('');
  return await pdf.save({useObjectStreams:false});
 }catch{throw Error('letter_pdf_unavailable');}
}
const api={createLetterPDF};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.NavigatorLetterPDF=api;
})(typeof window==='undefined'?null:window);
