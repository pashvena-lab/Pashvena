/* A poster that isn't 16:9 is shown whole (not cut off) */
(function(){const r0=renderBanners;renderBanners=function(){const x=r0.apply(this,arguments);try{document.querySelectorAll("#bnr .bslide img").forEach(im=>{const chk=()=>{const r=im.naturalWidth/im.naturalHeight;if(r&&Math.abs(r-16/9)>.12){const b=im.parentElement;b.classList.add("bfit");b.style.setProperty("--bimg",`url("${im.src.replace(/"/g,'%22')}")`)}};im.complete?chk():im.addEventListener("load",chk,{once:!0})})}catch(e){}return x}})();
try{BANNERS&&BANNERS.length&&renderBanners()}catch(e){}
