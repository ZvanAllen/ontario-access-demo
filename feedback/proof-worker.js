'use strict';
// Work runs only after Send. No URLs, storage, identifiers, telemetry or imports.
self.onmessage=async ({data})=>{
  const {token,difficulty}=data;
  if(typeof token!=='string'||token.length>512||!Number.isInteger(difficulty)||difficulty<8||difficulty>22){self.postMessage({error:true});return;}
  const encoder=new TextEncoder(),started=Date.now();
  for(let counter=0;counter<2**31;counter++){
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(`${token}:${counter}`)));
    let bits=difficulty,valid=true;
    for(const byte of hash){const used=Math.min(bits,8);if(byte>>>(8-used)){valid=false;break;}bits-=used;if(!bits)break;}
    if(valid){self.postMessage({counter});return;}
    if(counter%512===0&&Date.now()-started>60000){self.postMessage({error:true});return;}
  }
  self.postMessage({error:true});
};
