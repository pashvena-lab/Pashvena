/* Banners: the 3 built-in posters are listed too, so they can be reordered, hidden or deleted */
var BN_DEFAULTS=[{id:"d1",title:"New arrival: Embroidered 3-piece suit, ₹12,999",link:"cat:Suit",src:"/img/banners/new-arrival-suit.jpg?v=2"},{id:"d2",title:"Your design. Pashvena craft. Design your own",link:"custom",src:"/img/banners/design-your-own.jpg"},{id:"d3",title:"Made in Kashmir: suits, shawls, stoles and pherans",link:"cat:All",src:"/img/banners/made-in-kashmir.jpg"}];
bnSaveIdx=async function(){await Backend.put("settings","banners",{list:BNA.map(({id,title,link,active,src})=>({id,title:title||"",link:link||"",active:active!==false,...(src?{src}:{})})),withDefaults:true,updated:Date.now()})};
(function(){const a0=adminBanners;adminBanners=async function(){if(!BNA){try{const idx=await bnrGetDoc("banners");BNA=((idx&&idx.list)||[]).map(b=>({...b}));
    if(!idx||!idx.withDefaults)BN_DEFAULTS.forEach(d=>{if(!BNA.some(b=>b.id===d.id))BNA.push({...d,active:true})});
    const imgs=await Promise.all(BNA.map(b=>b.src?Promise.resolve(b.src):bnrGetDoc("bnr_"+b.id).then(d=>d&&d.img).catch(()=>null)));BNA.forEach((b,i)=>BNIMG[b.id]=imgs[i])}catch(e){BNA=[];toast("Couldn't load posters")}}
  return a0.apply(this,arguments)}})();
