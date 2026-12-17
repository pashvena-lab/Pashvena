(function(){
  const lineOf=(id,ci)=>bag.find(x=>x.id===id&&(x.ci||0)===ci);
  function steppers(){
    document.querySelectorAll('button.btn-dark[onclick^="add(\'"]').forEach(b=>{
      if(b.closest(".modal,#bag,.wiz")) return;
      const m=/^add\('([^']+)',(\d+)\)$/.exec(b.getAttribute("onclick")||""); if(!m) return;
      const l=lineOf(m[1],+m[2]); if(!l) return;
      const d=document.createElement("div"); d.className="qstep "+b.className.replace(/\bbtn(-dark)?\b/g,"").trim();
      d.innerHTML=`<button type="button" aria-label="One less" onclick="cardQty('${m[1]}',${m[2]},-1)">−</button><span>${l.qty}<small>in bag</small></span><button type="button" aria-label="One more" onclick="cardQty('${m[1]}',${m[2]},1)">+</button>`;
      b.replaceWith(d);
    });
  }
  window.cardQty=function(id,ci,d){
    if(d>0){ if(stockLeft(id)<1) return toast(stockMsg(id)); window.__pvQuiet=1; try{ add(id,ci); } finally { window.__pvQuiet=0; } return; }
    const i=bag.findIndex(x=>x.id===id&&(x.ci||0)===ci); if(i<0) return;
    bag[i].qty--; if(bag[i].qty<1){ bag.splice(i,1); toast("Removed from bag"); }
    mem.set("bag",bag); render(); if(typeof PD!=="undefined"&&PD) try{renderPD()}catch(e){}
  };
  const fx=window.pvBagFx; window.pvBagFx=function(){ if(window.__pvQuiet){ const n=document.getElementById("count"); n&&n.animate&&n.animate([{transform:"scale(1)"},{transform:"scale(1.5)"},{transform:"scale(1)"}],{duration:350}); return; } return fx.apply(this,arguments); };
  const r1=render; render=function(){ const x=r1.apply(this,arguments); try{steppers()}catch(e){} return x; };
  // product page "add" with quantity also gets the bag effect
  const aq=addQty; addQty=function(id,ci,q,n){ const before=bag.reduce((a,x)=>a+x.qty,0); let pre=null; const r=aq.apply(this,arguments); if(!n&&bag.reduce((a,x)=>a+x.qty,0)>before) try{ pvBagFx2(id,ci,null); }catch(e){} return r; };
  setTimeout(()=>{try{steppers()}catch(e){}},400);
})();
