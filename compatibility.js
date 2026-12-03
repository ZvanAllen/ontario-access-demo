/* Explicit record/place compatibility. Missing evidence is never a negative. */
(function(root){
'use strict';
function classify(registry,custodianId,recordType){
 const mappings=registry?.custodian_records||[],rows=registry?.records||[];
 const positive=mappings.some(row=>row.custodian_id===custodianId&&row.record_type_id===recordType);
 if(positive)return{status:'supported',reason:{en:'',fr:''},suggestions:[]};
 const rules=registry?.compatibility?.version===1?registry.compatibility.negatives||[]:[];
 const negative=rules.find(rule=>rule.custodian_ids?.includes(custodianId)&&rule.record_type_ids?.includes(recordType));
 if(!negative)return{status:'unknown',reason:{en:'',fr:''},suggestions:[]};
 const allowed=new Set(rows.filter(row=>row.type!=='regulator'&&(!row.status||row.status==='active')).map(row=>row.custodian_id));
 const suggested=[...(negative.suggestions||[]),...mappings.filter(row=>row.record_type_id===recordType).map(row=>row.custodian_id)];
 const blocked=new Set(rules.filter(rule=>rule.record_type_ids?.includes(recordType)).flatMap(rule=>rule.custodian_ids||[]));
 return{status:'unsupported',reason:{en:negative.reason?.en||'Choose another place for this record type.',fr:negative.reason?.fr||'Choisissez un autre lieu pour ce type de document.'},suggestions:[...new Set(suggested)].filter(id=>id!==custodianId&&allowed.has(id)&&!blocked.has(id))};
}
const api={classify};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.NavigatorCompatibility=api;
})(typeof window==='undefined'?null:window);
