/* Luxe theme (black + gold). Preview with ?theme=luxe */
(function(){const on=/[?&]theme=luxe/.test(location.search)||document.documentElement.dataset.theme==="luxe";if(!on)return;
  document.documentElement.classList.add("luxe");
  const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cinzel:wght@500;600&display=swap";document.head.appendChild(l);
  const orn=`<svg class="orn" viewBox="0 0 240 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M4 12H92"/><path d="M148 12H236"/><path d="M92 12c8-10 18-10 20 0c2 10 12 10 16 0c4-10 14-10 20 0"/><circle cx="120" cy="12" r="3" fill="currentColor"/><path d="M60 12c6-6 14-6 18 0M162 12c4-6 12-6 18 0"/></g></svg>`;
  window.LUXE_ORN=orn;
  const deco=()=>{document.querySelectorAll("#shop .ctitle,#custom .custom-txt .eyebrow,#story .eyebrow,#reviews h2,.how h2,#contact h2,.csec .sechead h2").forEach(h=>{if(h.dataset.orn)return;h.dataset.orn=1;h.insertAdjacentHTML("afterbegin",`<div class="ornw">${orn}</div>`)});
    const b=document.getElementById("bnr");if(b&&!document.getElementById("lxhead")){b.insertAdjacentHTML("beforebegin",`<div id="lxhead"><div class="ornw">${orn}</div><div class="lxscript">The Pashvena Edit</div><div class="lxcaps">Handmade in Kashmir · Winter 2026</div></div>`)}};
  document.addEventListener("DOMContentLoaded",deco);setTimeout(deco,800);setInterval(deco,2000);
})();
