/* Test email: always says exactly what went wrong, in a box that stays on screen */
testEmail=async function(){const cfg={service:$("#ejS").value.trim(),template:$("#ejT").value.trim(),key:$("#ejK").value.trim()};
  const show=(ok,msg)=>{let b=document.getElementById("ejRes");if(!b){b=document.createElement("div");b.id="ejRes";b.style.cssText="margin-top:12px;padding:12px 14px;border-radius:8px;font-size:14px;line-height:1.45;word-break:break-word";const k=$("#ejK");(k.closest(".acard")||k.parentElement).appendChild(b)}
    b.style.background=ok?"#e8f5ec":"#fdecea";b.style.color=ok?"#1d5e33":"#8a1c14";b.textContent=msg};
  if(!cfg.service||!cfg.template||!cfg.key)return show(!1,"One of the three boxes is empty.");
  let saved="";try{await Backend.put("private","config",{...PRIV||{},emailjs:cfg,updated:Date.now()});saved="Settings saved. "}catch(e){saved="(Settings NOT saved: "+(e.code||e.message)+") "}
  PRIV={...PRIV||{},emailjs:cfg};show(!0,"Sending…");
  try{const r=await fetch("https://api.emailjs.com/api/v1.0/email/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service_id:cfg.service,template_id:cfg.template,user_id:cfg.key,template_params:{to_email:Backend.user.email,to_name:"Mehvish",subject:"Test email from Pashvena",message:"Your email notifications are working.",link:location.origin,store:STORE.name}})});
    const t=await r.text().catch(()=>"");r.ok?show(!0,saved+"✓ Test email sent to "+Backend.user.email+". Check Inbox and Spam."):show(!1,saved+"EmailJS says ("+r.status+"): "+(t||"no details"))}
  catch(e){show(!1,saved+"Couldn't reach EmailJS: "+(e.message||e)+". Check your internet, or an ad-blocker.")}};
