(function(){
  const c0=asChips; asChips=function(){const c=c0(); return ["📦 Track my order",...c.filter(x=>!/track/i.test(x))];};
  const a0=asAsk;
  asAsk=function(t){
    t=String(t||"").trim(); if(!t) return;
    const q=t.toLowerCase(), num=(t.replace(/[\s-]/g,"").match(/\d{5,15}/)||[])[0];
    const wantTrack=/track|where is my|my order|parcel|courier|mera order|kahan|status/.test(q);
    if(num&&(wantTrack||AS.wantTrack||/^\s*[\d\s-]+\s*$/.test(t))){
      AS.wantTrack=0; AS.log.push({me:1,html:esc(t)}); const i=AS.log.push({html:"🔎 Checking your parcel…"})-1; asRender();
      cvFetch("awb="+num).then(d=>{
        const s=d.summary||{}, ev=(d.events||[]).slice().sort((x,y)=>dkey2(y.date)-dkey2(x.date)), last=ev[0];
        const msg=last&&typeof window.cvPlain==="function"?window.cvPlain(last):null;
        AS.log[i]={html:`Here's your parcel <b>${esc(num)}</b> 📦<div class="astrk"><b>${/deliver/i.test(last?.status||s.status||"")&&!/out for/i.test(last?.status||"")?"🎉 Delivered":/out for deliver/i.test(last?.status||"")?"🛵 Out for delivery":"🚚 On the way"}</b>${msg?`<span>${esc(msg[1])}</span><br>`:""}<small>${esc(last?.date||s.statusDate||"")}${s.destination?" · going to "+esc(tc2(s.destination)):""}</small><br><button class="aslink" onclick="asClose();openTrackLookup('${esc(num)}');setTimeout(()=>{const f=document.querySelector('input[name=awb]');if(f)f.form.requestSubmit()},50)">See full tracking & expected delivery →</button></div>`};
        asRender();
      }).catch(x=>{AS.log[i]={html:esc(x.message||"We couldn't find that tracking number.")+"<br><br>"+asHuman("Tracking number "+num,"Our team can check it for you.")}; asRender();});
      return;
    }
    if(wantTrack){ AS.wantTrack=1; AS.log.push({me:1,html:esc(t)}); AS.log.push({html:"Sure! 📦 Please type your <b>tracking number</b> (we sent it to you on WhatsApp), e.g. 14920564."}); asRender(); return; }
    AS.wantTrack=0; return a0(t);
  };
  window.dkey2=d=>{const m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(d||"");return m?+(m[3].padStart(4,"20")+m[2].padStart(2,"0")+m[1].padStart(2,"0")):0;};
  window.tc2=x=>String(x||"").toLowerCase().replace(/\b([a-z])/g,c=>c.toUpperCase());
})();
