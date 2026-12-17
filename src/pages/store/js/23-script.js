(function(){
  const tc=x=>String(x||"").toLowerCase().replace(/\b([a-z])/g,c=>c.toUpperCase()).replace(/\bDestiantion\b/g,"Destination");
  const dkey=d=>{const m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(d||"");return m?+(m[3].padStart(4,"20")+m[2].padStart(2,"0")+m[1].padStart(2,"0")):0;};
  const cityOf=l=>{const p=String(l||"").split(",").map(x=>x.trim()).filter(x=>x&&!/^\d+$/.test(x)&&!/^\.+$/.test(x));return p.length?p[p.length-1]:"";};
  const toDate=d=>{const m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(d||"");return m?new Date(+m[3].padStart(4,"20"),m[2]-1,+m[1]):null;};
  const nice=d=>{const x=toDate(d);return x?x.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}):esc(d||"");};
  const place=x=>{x=tc(String(x||"").replace(/\bU\s?P\b/i,"Uttar Pradesh").replace(/\bJ\s?&?\s?K\b/i,"Kashmir").trim());return x;};
  function plain(e){
    const t=String(e.status||"").toUpperCase(), city=place(cityOf(e.location));
    let m;
    if(/UNDELIVER|NOT DELIVER|RETURN|RTO/.test(t)) return ["⚠️","There was a delivery problem — we're on it",city];
    if(/OUT FOR DELIVER/.test(t)) return ["🛵","Out for delivery — arriving today",city];
    if(/DELIVERED/.test(t)) return ["🎉","Delivered! Enjoy your Pashvena piece",city];
    if((m=/FOR (?:DESTI\w*\s+)?(.+?)\s+FROM\s+(.+)$/.exec(t))) return ["🚚",`Left ${place(m[2])}, on the way to ${place(m[1])}`,""];
    if((m=/RECEIVED AT\s+([A-Z ]+?)(?:\s+IN\b|$)/.exec(t))) return ["📍",`Reached ${place(m[1])}`,""];
    if(/BOOK/.test(t)) return ["📦","Packed and picked up by courier",city];
    if(/TRANSIT|DISPATCH|FORWARD/.test(t)) return ["🚚","On the way",city];
    return ["📍",tc(e.status),city];
  }
  window.ETA_FIX={"14920564":"2026-12-14"};
  window.cvPlain=e=>plain(e);
  function cvHTML(d){
    const s=d.summary||{}; let ev=(d.events||[]).map((e,i)=>({...e,i}));
    const desc=d.events.length>1&&dkey(d.events[0].date)>=dkey(d.events[d.events.length-1].date);
    ev.sort((x,y)=>dkey(y.date)-dkey(x.date)||(desc?x.i-y.i:y.i-x.i));
    const top=(ev[0]?.status||s.status||"").toLowerCase(), all=(s.status+" "+ev.map(e=>e.status).join(" ")).toLowerCase();
    const step=/delivered/.test(top)&&!/undeliver|not deliver/.test(top)?3:/out for deliver/.test(top)?2:ev.length>1||/dispatch|transit|received|forward/.test(all)?1:0;
    const heads=[["📦","Your order is packed","It's with the courier and will be on its way soon."],["🚚","Your order is on the way","It's travelling to you. We'll keep this page updated."],["🛵","Arriving today!","Your order is out for delivery. Please keep your phone close."],["🎉","Delivered!","Hope you love it. Thank you for shopping with Pashvena."]][step];
    const steps=["Packed","On the way","Out for delivery","Delivered"], pct=[8,40,72,100][step];
    const from=place(s.origin), to=place(s.destination);
    const DAY=864e5, today=new Date(); today.setHours(0,0,0,0);
    const last=toDate(ev[0]?.date||s.statusDate)||today, booked=toDate(s.booked)||last;
    const latestMsg=ev[0]?plain(ev[0])[1].toLowerCase():"", dl=to.toLowerCase();
    let a,b,next=[];
    if(step===2){a=b=today;next=[["🎉","Delivered to your door",today,today]];}
    else if(step<2){
      const atDest=dl&&new RegExp("^reached "+dl).test(latestMsg), toDest=dl&&latestMsg.includes("to "+dl);
      if(atDest){a=new Date(+last+DAY);b=new Date(+last+2*DAY);next=[["🛵","Out for delivery in "+to,a,a],["🎉","Delivered to your door",a,b]];}
      else if(toDest){a=new Date(+last+DAY);b=new Date(+last+2*DAY);next=[["📍","Reaches "+to,a,a],["🛵","Out for delivery",a,b],["🎉","Delivered to your door",a,b]];}
      else{a=new Date(+booked+4*DAY);b=new Date(+booked+6*DAY);next=[...(step===0?[["🚚","Leaves "+(from||"Kashmir"),new Date(+booked+DAY),new Date(+booked+DAY)]]:[]),["📍","Reaches "+(to||"your city"),new Date(+a-DAY),new Date(+b-DAY)],["🛵","Out for delivery",a,b],["🎉","Delivered to your door",a,b]];}
      if(b<today){a=today;b=new Date(+today+DAY);next=next.map(x=>[x[0],x[1],x[2]<today?today:x[2],x[3]<today?b:x[3]]);}
      if(a<today)a=today;
    }
    const fix=(window.ETA_FIX||{})[String(s.awb||"").trim()];
    if(fix&&step<3){const f=new Date(fix+"T00:00:00");a=b=f;const pre=new Date(Math.max(+today,+f-DAY));
      next=next.map(x=>/Delivered|Out for delivery/.test(x[1])?[x[0],x[1],f,f]:[x[0],x[1],new Date(Math.min(+x[2]<+pre?+pre:+x[2],+f)),new Date(Math.min(Math.max(+x[3],+pre),+f))]);}
    const day=x=>x.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
    const rng=(x,y)=>+x===+y?(+x===+today?"Today":day(x)):`${day(x)} – ${day(y)}`;
    const etaHTML=step===3?"":`<div class="tv-eta"><small>${step===2?"Arriving":"Expected delivery"}</small><b>${rng(a,b)}</b></div>`;
    const nextHTML=next.length?`<details class="tv-more"><summary><span>🔮 What happens next</span><i>Tap to see</i></summary><ul class="tv-ev tv-next">${next.map(x=>`<li><span class="tv-dot">${x[0]}</span><div><b>${esc(x[1])}</b><small>Expected ${rng(x[2],x[3])}</small></div></li>`).join("")}</ul><p class="tv-note">Dates are our best estimate and can change with weather or courier delays. This page updates by itself.</p></details>`:"";
    return `<div class="tv">
      <div class="tv-hero"><button type="button" class="tv-sh" onclick="cvShare('${esc(s.awb||"")}')" aria-label="Share">📤 Share</button><div class="tv-ic">${heads[0]}</div><h3>${heads[1]}</h3><p>${heads[2]}</p>
        ${etaHTML}
        ${from||to?`<div class="tv-route"><span>${esc(from)}</span><div class="tv-bar"><i style="width:${pct}%"></i><b style="left:${pct}%">${step===3?"🏠":"🚚"}</b></div><span>${esc(to)}</span></div>`:""}
      </div>
      <ol class="tv-steps">${steps.map((x,i)=>`<li class="${i<step||step===3?"done":i===step?"now":""}"><span>${i<step||step===3?"✓":i+1}</span><small>${x}</small></li>`).join("")}</ol>
      <div class="tv-facts"><div><small>Tracking number</small><b>${esc(s.awb||"")}</b></div><div><small>Sent on</small><b>${nice(s.booked)}</b></div><div><small>Last update</small><b>${nice(s.statusDate||ev[0]?.date)}</b></div></div>
      ${nextHTML}
      ${ev.length?`<h4 class="tv-h">What's happened so far</h4><ul class="tv-ev">${ev.map((e,i)=>{const[p,msg,city]=plain(e);return`<li class="${i?"":"latest"}"><span class="tv-dot">${p}</span><div><b>${esc(msg)}</b><small>${e.seen?esc(new Date(e.seen).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:false}))+", ":""}${nice(e.date)}${e.time&&!e.seen?" · "+esc(e.time):""}${city?" · "+esc(city):""}</small>${i?"":`<em>Latest</em>`}</div></li>`}).join("")}</ul>`:""}
      <button type="button" class="btn btn-dark full tv-share" style="margin-top:14px" onclick="cvShare('${esc(s.awb||"")}')">📤 Share this tracking</button>
      <a class="btn btn-wa full" style="margin-top:10px" target="_blank" rel="noopener" href="https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hi Pashvena, I have a question about my parcel "+(s.awb||"")+".")}">Questions? WhatsApp us</a>
    </div>`;
  }
  async function cvFetch(q){
    const r=await fetch("/api/track?"+q,{cache:"no-store"}); const j=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(j.error||"We couldn't load tracking right now."); return j;
  }
  window.cvFetch=cvFetch; window.cvHTML=cvHTML;
  const awbOf=t=>{const n=String(t.trackNo||"").replace(/\s/g,""); if(/^\d{5,15}$/.test(n)) return "awb="+n; const m=/trackId=([^&#]+)/i.exec(t.trackUrl||""); return m?"tid="+encodeURIComponent(decodeURIComponent(m[1])):"";};

  openTrackLookup=function(e=""){
    try{toggleMob(!1)}catch(x){}
    showModal(`<div class="wiz"><h2>Track your order</h2><p class="sub">Enter the tracking number we sent you on WhatsApp.</p>
      <form class="form" onsubmit="cvLookup(event)"><label>Tracking number<input name="awb" required inputmode="numeric" placeholder="e.g. 14920564" autocomplete="off" value="${esc(/^\d+$/.test(e)?e:"")}"></label>
      <button class="btn btn-dark full" type="submit">Track</button><div class="err" id="cvErr"></div></form><div id="cvOut"></div></div>`);
  };
  window.cvShare=async function(n){
    const url=location.origin+"/#awb/"+n, text="Track my Pashvena order 📦 — live updates here:";
    try{ if(navigator.share){ await navigator.share({title:"Pashvena order tracking",text,url}); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
    showModal(`<div class="wiz"><h2>Share tracking</h2><p class="sub">Anyone with this link can see the parcel updates.</p>
      <div class="frange" style="margin:10px 0"><input readonly value="${esc(url)}" style="flex:1;width:100%" onclick="this.select()"></div>
      <a class="btn btn-wa full" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text+" "+url)}">Share on WhatsApp</a>
      <button class="btn btn-line full" style="margin-top:8px" onclick="navigator.clipboard.writeText('${esc(url)}').then(()=>this.textContent='Copied ✓')">Copy link</button>
      <button class="btn btn-line full" style="margin-top:8px" onclick="openTrackLookup('${esc(n)}');setTimeout(()=>{const f=document.querySelector('input[name=awb]');if(f)f.form.requestSubmit()},50)">← Back to tracking</button></div>`);
  };
  window.cvLookup=async function(ev){
    ev.preventDefault(); const f=ev.target, n=f.awb.value.replace(/\s/g,""), out=$("#cvOut"), err=$("#cvErr"); err.textContent="";
    if(!/^\d{5,15}$/.test(n)){err.textContent="Please enter the tracking number (numbers only).";return;}
    const b=f.querySelector("button"); b.disabled=true; b.textContent="Checking…";
    try{ out.innerHTML=cvHTML(await cvFetch("awb="+n)); out.scrollIntoView({behavior:"smooth",block:"start"});
      clearInterval(window.cvTimer); window.cvTimer=setInterval(async()=>{const o=document.getElementById("cvOut"); if(!o||!o.isConnected||document.hidden){if(!o||!o.isConnected)clearInterval(window.cvTimer);return;}
        try{const open=!!(o.querySelector(".tv-more")||{}).open, d=await cvFetch("awb="+n+"&r="+Math.floor(Date.now()/18e4)); o.innerHTML=cvHTML(d); const m=o.querySelector(".tv-more"); if(m&&open) m.open=true;}catch(x){}},18e4); }
    catch(x){ err.textContent=x.message; }
    finally{ b.disabled=false; b.textContent="Track"; }
  };

  const oldRender=renderTrack;
  renderTrack=function(e){
    oldRender(e);
    const t=TRK&&TRK.t; if(!t) return; const q=awbOf(t); if(!q) return;
    const box=[...document.querySelectorAll("#trk .trk-box")].find(x=>/🚚/.test(x.textContent)); if(!box) return;
    box.insertAdjacentHTML("afterend",'<div id="cvLive"><small style="color:var(--muted)">Loading live courier updates…</small></div>');
    cvFetch(q).then(d=>{const el=$("#cvLive"); if(el) el.innerHTML=cvHTML(d);}).catch(()=>{const el=$("#cvLive"); if(el) el.remove();});
  };
  if(/^#track$/.test(location.hash)) setTimeout(()=>openTrackLookup(),600);
  function cvDirect(){const m=/^#awb\/(\d{5,15})$/.exec(location.hash); if(!m) return; openTrackLookup(); const i=document.querySelector('input[name=awb]'); if(i){const w=i.closest('.wiz'); if(w){w.classList.add('tv-direct'); const h=w.querySelector('h2'); if(h) h.textContent="Order tracking";} i.value=m[1]; i.form.requestSubmit();}}
  setTimeout(cvDirect,600); addEventListener("hashchange",cvDirect);
})();
