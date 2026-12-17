/* Ask assistant: after 5 minutes with no activity, clear the chat and close it */
var AS_T=null;
function asIdle(){clearTimeout(AS_T);AS_T=setTimeout(()=>{AS.log=[];asClose();const b=document.getElementById("asbody");b&&(b.innerHTML="")},3e5)}
(function(){const o0=asOpen,a0=asAsk,c0=asClose;asOpen=function(){const x=o0.apply(this,arguments);asIdle();return x};asAsk=function(){const x=a0.apply(this,arguments);asIdle();return x};
  asClose=function(){const x=c0.apply(this,arguments);return x};
  document.addEventListener("input",e=>{if(e.target&&e.target.closest&&e.target.closest("#aspanel"))asIdle()},!0);
  document.addEventListener("pointerdown",e=>{if(e.target&&e.target.closest&&e.target.closest("#aspanel"))asIdle()},!0)})();
