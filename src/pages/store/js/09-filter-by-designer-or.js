/* Filter by designer or collection */
function byOpts(){const live=PRODUCTS.filter(isLive),d={},c={};live.forEach(p=>{const r=credOf(p);if(r.des){const k="d:"+(p.designer||"pashvena");(d[k]||={v:k,name:r.des,n:0}).n++}if(r.c){const k="c:"+r.c.id;(c[k]||={v:k,name:r.coll,n:0}).n++}});
  const srt=o=>Object.values(o).sort((a,b)=>a.name.localeCompare(b.name));return{d:srt(d),c:srt(c)}}
function byLabel(v){const o=byOpts(),x=[...o.d,...o.c].find(x=>x.v===v);return x?(v[0]==="c"?"Collection by ":"Designed by ")+x.name:v}
function byMatch(p){const r=credOf(p);return FILT.by.some(v=>v[0]==="c"?r.c&&r.c.id===v.slice(2):!!r.des&&(p.designer||"pashvena")===v.slice(2))}
function byGroupsHTML(){const o=byOpts(),g=(t,L)=>L.length?`<div class="fgroup"><h4>${t}</h4>${L.map(x=>`<label class="fopt"><input type="checkbox" name="by" value="${esc(x.v)}" ${(FILT.by||[]).includes(x.v)?"checked":""}> ${esc(x.name)} <small>${x.n}</small></label>`).join("")}</div>`:"";
  return g("Designer",o.d)+g("Collection",o.c)}
