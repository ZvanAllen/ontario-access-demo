/* Display formatting only. Stored/exported dates stay ISO and values stay numeric. */
(function(root){
'use strict';
const locale=language=>language==='fr'?'fr-CA':'en-CA';
function validDay(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const date=new Date(value+'T12:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}
function date(value,language='en'){if(!validDay(value))return String(value??'');return new Intl.DateTimeFormat(locale(language),{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));}
function number(value,language='en',options={}){if(typeof value!=='number'||!Number.isFinite(value))return String(value??'');return new Intl.NumberFormat(locale(language),options).format(value);}
function textDates(value,language='en'){return String(value??'').split(/(https?:\/\/\S+)/g).map(part=>/^https?:\/\//.test(part)?part:part.replace(/\b\d{4}-\d{2}-\d{2}\b/g,value=>date(value,language))).join('');}
const api={date,number,textDates,validDay};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.NavigatorLocale=api;
})(typeof window==='undefined'?null:window);
