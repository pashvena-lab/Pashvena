/* Built-in posters stay alongside the ones added in admin (until admin removes them) */
loadBanners=async function(){try{const idx=await bnrGetDoc("banners");if(!idx){BANNERS=DEFAULT_BANNERS.slice();renderBanners();return}
  let list=(idx.list||[]);if(!idx.withDefaults)list=[...list,...DEFAULT_BANNERS.map(d=>({...d,src:d.img}))];list=list.filter(b=>b.active!==false);
  const imgs=await Promise.all(list.map(b=>b.src?Promise.resolve(b.src):bnrGetDoc("bnr_"+b.id).then(d=>d&&d.img).catch(()=>null)));
  BANNERS=list.map((b,i)=>({...b,img:imgs[i]})).filter(b=>b.img)}catch(e){console.warn("banners",e);BANNERS=DEFAULT_BANNERS.slice()}renderBanners()};
loadBanners();
