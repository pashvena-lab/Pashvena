/* Speed: after saving a product, update the list on this device instead of downloading every product again */
var LAST_LOCAL_SAVE=0;
(function(){const s0=Backend.saveProduct.bind(Backend);Backend.saveProduct=async function(p){const x=await s0(p);try{const n=normalize(p),i=PRODUCTS.findIndex(q=>q.id===p.id);i>=0?PRODUCTS[i]=n:PRODUCTS.push(n);LAST_LOCAL_SAVE=Date.now();Backend.live&&prodCache.set(PRODUCTS)}catch(e){}return x};
  const d0=Backend.removeProduct&&Backend.removeProduct.bind(Backend);if(d0)Backend.removeProduct=async function(p){const x=await d0.apply(null,arguments);try{const id=p&&p.id||p;PRODUCTS=PRODUCTS.filter(q=>q.id!==id);LAST_LOCAL_SAVE=Date.now();Backend.live&&prodCache.set(PRODUCTS)}catch(e){}return x};
  const l0=loadProducts;loadProducts=async function(){if(Date.now()-LAST_LOCAL_SAVE<6e4&&PRODUCTS.length){PLOADING=!1;try{render()}catch(e){}return}return l0.apply(this,arguments)}})();
