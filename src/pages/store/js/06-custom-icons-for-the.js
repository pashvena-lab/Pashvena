/* Custom icons for the home category circles, uploaded in /admin → Home icons */
function ccGo(k){const x=((window.CATCFG||{}).extra||[]).find(e=>e.k===k);if(!x)return;const [t,...r]=String(x.to||"").split(":"),v=r.join(":");
  if(t==="cat")go("shop",v);else if(t==="deals")go("shop","Deals");else if(t==="designers")openDesigners();else if(t==="collections")openCollections();else if(t==="custom")openCustomRequest();else if(t==="track")openTrackLookup();
  else if(t==="search"){go("shop","All");FILT.q=v;try{render()}catch(e){}}else if(t==="url"&&/^https?:\/\//.test(v))location.href=v;}
let CATICONS={};
(async function(){try{const d=await bnrGetDoc("caticons");
  CATICONS=(d&&d.icons)||{}; window.CATCFG={hidden:(d&&d.hidden)||[],extra:(d&&d.extra)||[],order:(d&&d.order)||[]};
  if(Object.keys(CATICONS).length||CATCFG.hidden.length||CATCFG.extra.length||CATCFG.order.length){const h=document.getElementById("catc");h&&(h._k="");renderCatCircles()}}catch(e){}})();
