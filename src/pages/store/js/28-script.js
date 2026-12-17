(function(){
  const HANG='<svg viewBox="0 0 24 24" fill="none"><path d="M12 5.2a1.9 1.9 0 1 1 1.9 1.9c-.9 0-1.9.6-1.9 1.6v.8m0 0L3.4 15.6c-.9.7-.4 2.1.7 2.1h15.8c1.1 0 1.6-1.4.7-2.1L12 9.5Z" stroke="#561c24" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FR={id:null,ci:0,tried:[]};
  const pic=(p,ci)=>{try{const m=(colourOf(p,ci).media||[]).find(x=>x&&x.type!=="video"&&x.url);return m?m.url:"";}catch(e){return ""}};
  const wearPic=(p,ci)=>p.modelImg||pic(p,ci);
  function buttons(){
    document.querySelectorAll("article.card .thumb").forEach(t=>{
      if(t.querySelector(".frbtn")) return;
      const m=/openProduct\('([^']+)',(\d+)\)/.exec(t.getAttribute("onclick")||""); if(!m) return;
      const p=byId(m[1]); if(!p||!wearPic(p,+m[2])) return;
      const b=document.createElement("button"); b.type="button"; b.className="frbtn"+(FR.id===m[1]?" on":""); b.setAttribute("aria-label","Try in fitting room"); b.innerHTML=HANG;
      b.onclick=ev=>{ev.stopPropagation(); frTry(m[1],+m[2],t);};
      t.appendChild(b);
    });
  }
  function panel(){
    let el=document.getElementById("frp"); if(el) return el;
    el=document.createElement("div"); el.id="frp"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Fitting room");
    el.innerHTML=`<div class="frh"><div>Fitting room<small>See the full look</small></div><button type="button" aria-label="Close" onclick="frClose()">✕</button></div>
      <div class="frstage" onclick="document.getElementById('frp').classList.toggle('big')"><i class="stand"></i></div><div class="frinfo"></div><div class="frstrip"></div>`;
    document.body.appendChild(el); return el;
  }
  window.frTry=function(id,ci,from){
    const p=byId(id); if(!p) return; const src=wearPic(p,ci), el=panel(), first=!el.classList.contains("on");
    FR.id=id; FR.ci=ci; FR.tried=[id,...FR.tried.filter(x=>x!==id)].slice(0,8);
    el.classList.add("on");
    const st=el.querySelector(".frstage");
    const swap=()=>{ st.querySelectorAll("img").forEach(i=>{i.classList.add("out"); setTimeout(()=>i.remove(),500);});
      const im=new Image(); im.alt="Full look"; im.className="in"; im.src=src; st.insertBefore(im,st.querySelector(".stand"));
      let tag=st.querySelector(".frtag"); if(!tag){tag=document.createElement("span");tag.className="frtag";st.appendChild(tag);} tag.textContent=p.modelImg?"Full look":"On display"; };
    // garment flies from the card into the fitting room
    const cardImg=from&&(from.querySelector("img")||from), r=cardImg&&cardImg.getBoundingClientRect();
    if(r&&r.width&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const f=document.createElement("div"); f.className="frfly"; f.innerHTML=`<img src="${esc(pic(p,ci)||src)}" alt="">`;
      Object.assign(f.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"}); document.body.appendChild(f);
      setTimeout(()=>{ const t=st.getBoundingClientRect(); Object.assign(f.style,{left:t.left+t.width*.2+"px",top:t.top+t.height*.15+"px",width:t.width*.6+"px",height:t.height*.7+"px",opacity:".2",borderRadius:"40px"}); }, first?120:20);
      setTimeout(()=>{ f.remove(); swap(); }, first?820:720);
    } else swap();
    el.querySelector(".frinfo").innerHTML=`<b>${esc(p.name)}</b><span>${money(priceOf(p,ci))}</span>
      <div class="row"><button type="button" class="add" onclick="add('${p.id}',${ci})">Add to bag</button><button type="button" class="view" onclick="openProduct('${p.id}',${ci})">Details</button></div>`;
    el.querySelector(".frstrip").innerHTML=FR.tried.length>1?FR.tried.map(x=>{const q=byId(x);return q?`<img src="${esc(pic(q,0)||wearPic(q,0))}" class="${x===id?"cur":""}" alt="" onclick="frTry('${x}',0)">`:""}).join(""):"";
    document.querySelectorAll(".frbtn").forEach(b=>b.classList.toggle("on",b.parentNode.getAttribute("onclick")?.includes("'"+id+"'")));
  };
  window.frClose=function(){ const el=document.getElementById("frp"); if(el){el.classList.remove("on","big");} FR.id=null; document.querySelectorAll(".frbtn.on").forEach(b=>b.classList.remove("on")); };
  const r2=render; render=function(){ const x=r2.apply(this,arguments); try{buttons()}catch(e){} return x; };
  setTimeout(()=>{try{buttons()}catch(e){}},500);
  new MutationObserver(()=>{ clearTimeout(window.__frT); window.__frT=setTimeout(()=>{try{buttons()}catch(e){}},120); }).observe(document.body,{childList:true,subtree:true});
})();
