/* Designers list never shows collectors (they live under Collections) */
(function(){const d0=designersList;designersList=function(){const L=d0.apply(this,arguments),C=(typeof COLLS!=="undefined"?COLLS:[]).filter(c=>(c.owners||[]).length),k=new Set(),nm=new Set();
  C.forEach(c=>{(c.keys||[]).forEach(x=>k.add(String(x).toLowerCase()));(c.owners||[]).forEach(x=>k.add(String(x).toLowerCase()));c.by&&nm.add(c.by.trim().toLowerCase())});
  return L.filter(e=>!(k.has(String(e.key).toLowerCase())||(!e.items.length&&nm.has(String(e.name||"").trim().toLowerCase()))))}})();
