/* Currency: automatic by visitor's country, with live exchange rates (from /api/rates) */
(function(){
  const EUROZ=["AT","BE","HR","CY","EE","FI","FR","DE","GR","IE","IT","LV","LT","LU","MT","NL","PT","SK","SI","ES","MC","SM","VA","AD","ME","XK"];
  const MAP={US:"USD",PR:"USD",GB:"GBP",IM:"GBP",JE:"GBP",GG:"GBP",AE:"AED",CA:"CAD",AU:"AUD",NZ:"NZD",CH:"CHF",LI:"CHF",SE:"SEK",NO:"NOK",DK:"DKK",PL:"PLN",SA:"SAR",QA:"QAR",KW:"KWD",OM:"OMR",BH:"BHD",SG:"SGD",MY:"MYR",JP:"JPY",IN:"INR"};
  const SYM={USD:"$",EUR:"€",GBP:"£",AED:"AED ",CAD:"CA$",AUD:"A$",NZD:"NZ$",CHF:"CHF ",SEK:"SEK ",NOK:"NOK ",DKK:"DKK ",PLN:"zł ",SAR:"SAR ",QAR:"QAR ",KWD:"KWD ",OMR:"OMR ",BHD:"BHD ",SGD:"S$",MYR:"RM ",JPY:"¥",INR:"₹"};
  const NAME={INR:"₹ INR",USD:"$ USD",EUR:"€ EUR",GBP:"£ GBP",AED:"AED",CAD:"CA$ CAD",AUD:"A$ AUD",NZD:"NZ$ NZD",CHF:"CHF",SEK:"SEK",NOK:"NOK",DKK:"DKK",PLN:"zł PLN",SAR:"SAR",QAR:"QAR",KWD:"KWD",OMR:"OMR",BHD:"BHD",SGD:"S$ SGD",MYR:"RM MYR",JPY:"¥ JPY"};
  currencyFor=function(cc){cc=String(cc||"").toUpperCase(); if(!cc) return "INR"; if(MAP[cc]) return MAP[cc]; if(EUROZ.includes(cc)||(typeof EURO!=="undefined"&&EURO.includes(cc))) return "EUR"; return "USD";};
  Object.assign(SYMBOL,SYM);
  const DEC={KWD:2,OMR:2,BHD:2};
  money=function(v){ const r=RATES[cur]||1, x=v/r, d=DEC[cur]||0; return (SYMBOL[cur]||"")+(d?x.toFixed(d):Math.round(x).toLocaleString(cur==="INR"?"en-IN":"en-US")); };
  function addOptions(){ document.querySelectorAll('select').forEach(sel=>{ if(!sel.querySelector('option[value="INR"]')||!sel.querySelector('option[value="EUR"]')) return;
      Object.keys(RATES).forEach(c=>{ if(!sel.querySelector(`option[value="${c}"]`)){ const o=document.createElement("option"); o.value=c; o.textContent=NAME[c]||c; sel.appendChild(o);} }); sel.value=cur; }); }
  function apply(j){
    if(j&&j.rates) Object.keys(j.rates).forEach(c=>{ if(j.rates[c]>0) RATES[c]=j.rates[c]; });
    if(j&&j.country&&!mem.get("curChosen",false)){ const c=currencyFor(j.country); if(c!==cur&&RATES[c]){ cur=c; mem.set("cur",c); } }
    if(!RATES[cur]){ cur="INR"; mem.set("cur","INR"); }
    addOptions(); try{ render(); if(document.getElementById("bag")?.classList.contains("on")) showBag(); if(typeof PD!=="undefined"&&PD) renderPD(); }catch(e){}
  }
  let cached=null; try{ cached=JSON.parse(localStorage.getItem("pvRates")||"null"); }catch(e){}
  if(cached&&cached.rates) apply(cached);
  if(!cached||Date.now()-(cached.t||0)>6*36e5){
    fetch("/api/rates").then(r=>r.json()).then(j=>{ if(j&&(j.rates||j.country)){ j.t=Date.now(); try{localStorage.setItem("pvRates",JSON.stringify(j))}catch(e){} apply(j); } }).catch(()=>{});
  }
  new MutationObserver(()=>{ clearTimeout(window.__curT); window.__curT=setTimeout(addOptions,200); }).observe(document.body,{childList:true,subtree:true});
})();
