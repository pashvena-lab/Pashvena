/* Edit product: "Show in" lists the collections too */
collPickHTML=function(){return""};
function showInHTML(){const L=COLLS||[],em=W.designer&&typeof emOf==="function"?emOf(W):"",own=em&&L.find(c=>(c.owners||[]).includes(em)),cur=W.coll&&L.some(c=>c.id===W.coll)?"C:"+W.coll:own?"C:"+own.id:W.collection==="designer"?"designer":"";
  return `<label>Show in<select name="collection"><option value="" ${cur===""?"selected":""}>Main shop</option><option value="designer" ${cur==="designer"?"selected":""}>Designer's Collection</option>${L.length?`<optgroup label="Collections">${L.map(c=>`<option value="C:${esc(c.id)}" ${cur==="C:"+c.id?"selected":""}>📚 ${esc(c.name)}${c.by?" (by "+esc(c.by)+")":""}</option>`).join("")}</optgroup>`:""}</select></label>`}
(function(){const w0=wizSave;wizSave=function(){const f=document.querySelector("#wf select[name=collection]"),v=f&&f.value;const x=w0.apply(this,arguments);
  if(f&&W){if(/^C:/.test(v)){W.coll=v.slice(2);W.collection=W.designer?"designer":""}else W.coll=""}return x}})();
