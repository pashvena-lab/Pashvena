(function(){
  let lastEl=null; addEventListener("pointerdown",e=>{lastEl=e.target},true); addEventListener("click",e=>{lastEl=e.target},true);
  function srcImg(id,ci){
    const near=lastEl&&lastEl.closest&&lastEl.closest(".modal,.wiz,#pd,.pd,.card,.pcard,article,li,[data-id]");
    const vis=el=>{const r=el.getBoundingClientRect();return r.width>30&&r.height>30&&r.bottom>0&&r.top<innerHeight};
    const scope=near||document;
    const im=[...scope.querySelectorAll("img")].find(i=>i.complete&&i.naturalWidth>40&&vis(i));
    if(im) return {src:im.currentSrc||im.src,r:im.getBoundingClientRect()};
    const th=near&&[...near.querySelectorAll(".thumb,.pdimg,.gallery,figure,svg")].find(vis);
    if(th) return {node:th.cloneNode(true),r:th.getBoundingClientRect()};
    try{const p=byId(id),c=colourOf(p,ci),m=(c.media||[])[0]||(p.media||[])[0]||p.img||p.image; const src=typeof m==="string"?m:(m&&(m.src||m.url||m.thumb)); if(src) return {src,r:null};}catch(e){}
    return null;
  }
  function bagEl(){
    let b=document.getElementById("pvbagfx"); if(b) return b;
    b=document.createElement("div"); b.id="pvbagfx";
    b.innerHTML='<i class="h h1"></i><i class="h h2"></i><i class="back"></i><div class="body"><div class="logo">Pashvena</div><div class="by">by Mehvish</div><div class="rule"></div><div class="mono">KASHMIR</div></div>';
    document.body.appendChild(b); return b;
  }
  let busy=0;
  window.pvBagFx=function(id,ci){
    if(busy) return; busy=1;
    let sc0=document.getElementById("pvscrim"); if(!sc0){sc0=document.createElement("div");sc0.id="pvscrim";document.body.appendChild(sc0);} sc0.classList.add("on");
    const s=srcImg(id,ci), b=bagEl(); b.className=""; b.style.transform=""; b.style.opacity="";
    void b.offsetWidth; b.classList.add("in");
    const br=()=>b.getBoundingClientRect();
    setTimeout(()=>{
      let fly=null;
      if(s){ if(s.node){ fly=document.createElement("div"); fly.appendChild(s.node); s.node.style.cssText="width:100%;height:100%;display:block;pointer-events:none"; fly.style.overflow="hidden"; } else { fly=document.createElement("img"); fly.src=s.src; } fly.className="pvfly";
        const r=s.r&&s.r.width?s.r:{left:innerWidth/2-60,top:innerHeight*0.25,width:120,height:150};
        const w=Math.min(r.width,170), h=Math.min(r.height,210);
        Object.assign(fly.style,{left:(r.left+(r.width-w)/2)+"px",top:(r.top+(r.height-h)/2)+"px",width:w+"px",height:h+"px"});
        document.body.appendChild(fly); void fly.offsetWidth;
        const bb=br(), tx=bb.left+bb.width/2-(r.left+r.width/2), ty=bb.top+40-(r.top+r.height/2), sc=Math.min(100/w,120/h);
        fly.style.transform=`translate(${tx}px,${ty}px) scale(${sc}) rotate(-8deg)`;
        setTimeout(()=>{ fly.style.transition="transform .35s ease-in,opacity .35s"; fly.style.transform+=" translateY(150px)"; b.classList.add("bump"); },870);
      } else b.classList.add("bump");
      setTimeout(()=>{
        setTimeout(()=>fly&&fly.remove(),150);
        const c=document.querySelector('.icbtn[aria-label="Cart"]'); const cr=c&&c.getBoundingClientRect(), bb=br();
        b.classList.add("go");
        b.style.transform="translateY(110%)"; sc0.classList.remove("on");
        setTimeout(()=>{ b.className=""; b.style.transform=""; b.style.opacity=""; busy=0;
          const n=document.getElementById("count"); if(n&&n.animate) n.animate([{transform:"scale(1)"},{transform:"scale(1.6)"},{transform:"scale(1)"}],{duration:450}); },580);
      }, s?1350:700);
    },380);
  };
  const add0=add;
  add=function(id,ci=0){
    const before=bag.reduce((n,x)=>n+x.qty,0), s=null;
    let pre=null; try{ pre=srcImg(id,ci); }catch(e){}
    const r=add0.apply(this,arguments);
    if(bag.reduce((n,x)=>n+x.qty,0)>before){ try{ const keep=lastEl; requestAnimationFrame(()=>{ if(pre){ lastEl=null; window.__pvPre=pre; } pvBagFx2(id,ci,pre); }); }catch(e){} }
    return r;
  };
  window.pvBagFx2=function(id,ci,pre){ const o=srcImg; if(pre){ srcImg=()=>pre; } try{ pvBagFx(id,ci); } finally { srcImg=o; } };
})();
