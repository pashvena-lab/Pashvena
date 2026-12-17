(function(){
  try{ renderShowroom=function(){const x=document.getElementById("showroom"); if(x) x.remove();}; renderShowroom(); }catch(e){}
  const PR=[["All prices","",""],["Under ₹2,000","","1999"],["₹2,000 – ₹5,000","2000","5000"],["₹5,000 – ₹10,000","5000","10000"],["₹10,000 – ₹25,000","10000","25000"],["Above ₹25,000","25000",""]];
  const isOn=r=>String(FILT.min||"")===r[1]&&String(FILT.max||"")===r[2];
  window.setPR=function(i,inDrawer){const r=PR[i]; if(inDrawer){const f=document.getElementById("ff"); if(f){f.min.value=r[1]; f.max.value=r[2]; document.querySelectorAll(".fpch button").forEach((b,j)=>b.classList.toggle("on",j===i));} return;}
    FILT.min=r[1]; FILT.max=r[2]; render(); };
  function chips(){
    const af=document.getElementById("activeF"); if(!af) return;
    let row=document.getElementById("pchips");
    const tb=af.parentNode.querySelector(".toolbar");
    if(!row){row=document.createElement("div"); row.id="pchips"; row.className="pchips";}
    if(tb&&row.parentNode!==tb) tb.appendChild(row); else if(!tb&&!row.parentNode) af.parentNode.insertBefore(row,af);
    row.innerHTML="<b>Price:</b>"+PR.map((r,i)=>`<button type="button" class="${isOn(r)?"on":""}" onclick="setPR(${i})">${r[0]}</button>`).join("");
  }
  const r0=render; render=function(){const x=r0.apply(this,arguments); try{chips()}catch(e){} return x;};
  const o0=openFilters; openFilters=function(){const x=o0.apply(this,arguments);
    try{const h=[...document.querySelectorAll("#fdrawer .fgroup h4")].find(h=>/Price/.test(h.textContent));
      if(h) h.insertAdjacentHTML("afterend",`<div class="fpch">${PR.map((r,i)=>`<button type="button" class="${isOn(r)?"on":""}" onclick="setPR(${i},1)">${r[0]}</button>`).join("")}</div>`);}catch(e){}
    return x;};
  setTimeout(()=>{try{chips()}catch(e){}},300);
})();
