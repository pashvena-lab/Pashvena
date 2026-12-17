/* Admin: approve access requests from pashvena.com/designer */
var ACCREQS=[];
function accLogin(e){return String(e||"").replace(/@pashvena\.com$/,"")}
(function(){const ad0=adminDesigners;let last=0;adminDesigners=function(){const x=ad0.apply(this,arguments);try{accCardOnDesigners()}catch(e){console.warn(e)}
  if(Date.now()-last>15e3){last=Date.now();Backend.listRequests(!0).then(L=>{ACCREQS=(L||[]).filter(e=>"access"===e.type);accCardOnDesigners()}).catch(e=>console.warn("access reqs",e))}return x}})();
function accCardOnDesigners(){const t=$("#atab");if(!t||!["designers","collections"].includes(adminTab))return;let c=document.getElementById("acccard");if(c)c.remove();
  const L=(ACCREQS||[]).filter(r=>r.status==="New"&&!(TEAM.emails||[]).includes(r.email)).sort((a,b)=>(b.created||0)-(a.created||0));
  c=document.createElement("div");c.className="acard";c.id="acccard";c.style.borderLeft="4px solid var(--gold)";
  c.innerHTML=`<h3>🔔 Waiting for access ${L.length?`<i class="status">${L.length}</i>`:""}</h3>
  ${L.length?L.map(r=>`<div class="ocard" style="margin-bottom:10px"><div><b style="font-size:16px">${esc(r.name||"(no name)")}</b> wants to join as <b>${r.role==="collector"?"📚 Collector":"🎨 Designer"}</b><br>
    <small style="color:var(--muted)">Login: <b>${esc(accLogin(r.email))}</b>${r.phone?" · "+esc(r.phone):""} · ${fmtDate(r.created)}</small>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="sbtn" style="background:var(--maroon);color:#fff;border-color:var(--maroon)" onclick="accApprove('${esc(r.id)}','designer')">✓ Approve as Designer</button>
      <button class="sbtn" style="background:var(--maroon);color:#fff;border-color:var(--maroon)" onclick="accApprove('${esc(r.id)}','collector')">✓ Approve as Collector</button>
      <button class="sbtn" onclick="accDecline('${esc(r.id)}')">✗ Decline</button></div></div></div>`).join(""):'<p class="note" style="text-align:left">No requests. When someone creates a login at <b>pashvena.com/designer</b>, their request appears here.</p>'}`;
  t.insertBefore(c,t.firstChild)}
async function accApprove(id,role){const r=ACCREQS.find(x=>x.id===id);if(!r)return;
  try{await addDesigner(r.name||accLogin(r.email),r.email);
    if(role==="collector"){await loadColls();if(!COLLS.some(c=>(c.owners||[]).includes(r.email))){COLLS.push({id:"c"+Date.now().toString(36),name:(r.name||accLogin(r.email))+"'s Collection",by:r.name||"",desc:"",cover:"",owners:[r.email],active:true,created:Date.now()});await collSave()}}
    await Backend.updateRequest(id,{status:"Approved",approvedAs:role,approved:Date.now()});r.status="Approved";
    const real=!/@pashvena\.com$/.test(r.email),msg=`Hi ${r.name||""}! Your request to join Pashvena as a ${role==="collector"?"Collector":"Designer"} has been approved. You can now log in at pashvena.com/designer with ${real?"your email":"your username "+accLogin(r.email)} and start adding your products. Welcome to Pashvena!`;
    let sent=false;if(real&&typeof sendEmail==="function"){try{sent=await sendEmail({to:r.email,name:r.name,subject:"Your Pashvena "+(role==="collector"?"collector":"designer")+" access is approved",message:msg,link:"https://pashvena.com/designer"})}catch(e){}}
    const ph=String(r.phone||"").replace(/\D/g,"").replace(/^0+/,"").replace(/^(?=\d{10}$)/,"91");
    if(sent)toast("✓ Approved. Email sent to "+r.email,4e3);
    else if(ph){toast("✓ Approved. Opening WhatsApp to tell them",4e3);window.open(`https://wa.me/${ph}?text=${encodeURIComponent(msg)}`,"_blank","noopener")}
    else toast(real?"✓ Approved. Email isn't set up in Settings, so please tell them yourself":"✓ Approved. They used a username (no email), so please tell them yourself",6e3);
  }catch(e){toast("Couldn't approve: "+(e.message||e.code))}adminTab==="collections"?adminCollections():adminDesigners()}
async function accDecline(id){const r=ACCREQS.find(x=>x.id===id);if(!r||!confirm(`Decline ${r.name||accLogin(r.email)}'s request?`))return;try{await Backend.updateRequest(id,{status:"Declined"});r.status="Declined";toast("Request declined")}catch(e){toast("Couldn't update")}adminTab==="collections"?adminCollections():adminDesigners()}
