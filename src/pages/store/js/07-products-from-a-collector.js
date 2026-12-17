/* products from a collector belong to their collection, even if they didn't pick it */
function collAssign(){if(!COLLS.length)return;for(const p of PRODUCTS){if(p.coll||p.collection!=="designer")continue;const d=String(p.designer||"").toLowerCase();if(!d)continue;const c=COLLS.find(c=>(c.keys||[]).includes(d)||(c.owners||[]).includes(d));if(c)p.coll=c.id}}
(function(){const r0=render;render=function(){try{collAssign()}catch(e){}return r0.apply(this,arguments)};const l0=loadColls;loadColls=async function(){const x=await l0.apply(this,arguments);try{collAssign()}catch(e){}return x}})();
