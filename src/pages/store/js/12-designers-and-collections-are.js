/* Designers and Collections are their own pages (from the menu), not sections at the bottom of home */
(function(){const g0=go;go=function(e){const b=document.body;b.classList.toggle("vw-des",e==="designer");b.classList.toggle("vw-colls",e==="collsec");
  const x=g0.apply(this,arguments);if(e==="designer"||e==="collsec")window.scrollTo({top:0});return x};
  if(/^#designer/.test(location.hash))document.body.classList.add("vw-des");if(/^#collsec/.test(location.hash))document.body.classList.add("vw-colls");
  window.addEventListener("hashchange",()=>{if(!/^#(designer|collsec)/.test(location.hash))document.body.classList.remove("vw-des","vw-colls")})})();
