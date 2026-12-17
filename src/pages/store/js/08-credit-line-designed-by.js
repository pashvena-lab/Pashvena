/* Credit line: "Designed by X", "Collection by Y", or both */
function credOf(e){const c=e&&e.coll&&typeof collById==="function"&&collById(e.coll),d=String(e&&e.designer||"").toLowerCase(),own=c&&((c.keys||[]).includes(d)||(c.owners||[]).includes(d));
  return{des:e&&e.collection==="designer"&&!own?designerNameOf(e):"",coll:c?(c.by||c.name):"",c}}
function credHTML(e,links){const r=credOf(e),p=[];if(r.des)p.push(`Designed by ${links?`<a href="#designer" onclick="event.preventDefault();closeProduct();openDesigners('${esc(e.designer||"")}')">${esc(r.des)}</a>`:`<b>${esc(r.des)}</b>`}`);
  if(r.coll)p.push(`Collection by ${links?`<a href="#shop" onclick="event.preventDefault();closeProduct();go('shop','C:${esc(e.coll)}')">${esc(r.coll)}</a>`:`<b>${esc(r.coll)}</b>`}`);return p.join(" · ")}
