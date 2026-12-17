/* Checkout: account required; an order only counts as placed once payment is done/verified */
(function(){
  const paidOnline=o=>/paid online/i.test(o.payStatus||"");
  const payInfo=o=>paidOnline(o)?["ok","✓ Paid"]:/to be verified/i.test(o.payStatus||"")?["wait","⏳ Payment being verified"]:["no","Waiting for payment"];
  window.payInfo=payInfo;
  // 1) must be signed in to buy
  const r0=review; review=function(ev){ if(!Backend.user){ ev&&ev.preventDefault&&ev.preventDefault(); try{saveDraft()}catch(e){} authNext=()=>openBag(); openAuth("login"); toast("Please sign in or create an account to place your order",3500); return; } return r0.apply(this,arguments); };
  const sb=showBag; showBag=function(){ const x=sb.apply(this,arguments);
    try{ if(!Backend.user&&bag.length){ const f=document.querySelector("#bagBody form#f")||document.querySelector("#bagBody form"); const btn=document.getElementById("placeBtn");
        if(f&&btn&&!document.getElementById("loginwall")){
          [...f.children].forEach(c=>c.style.display="none");
          f.insertAdjacentHTML("afterbegin",`<div class="loginwall" id="loginwall"><span class="lwt">Sign in to order</span><p>Create a free account or sign in, so your orders show up in <strong>My orders</strong> and you can track them anytime, just like Amazon.</p><button type="button" class="btn btn-dark full" onclick="authNext=()=>openBag();openAuth('login')">Sign in / Create account</button></div>`);
          document.querySelectorAll("#bagBody p, #bagBody .note").forEach(n=>{ if(/checking out as a guest/i.test(n.textContent)) n.remove(); }); } } }catch(e){}
    return x; };
  const oa=openAuth; openAuth=function(){ const x=oa.apply(this,arguments); try{ if(document.getElementById("bag")?.classList.contains("on")&&bag.length){ document.querySelectorAll('#modal button[onclick*="guest()"]').forEach(b=>b.remove()); const h=document.querySelector("#modal .auth p"); h&&(h.textContent="Sign in or create a free account to place your order."); } }catch(e){} return x; };
  // 2) UPI: transaction ID is required, no "pay later"
  upiPaid=function(e){ e.preventDefault(); const t=String(new FormData(e.target).get("utr")||"").replace(/\s/g,"");
    if(!/^[A-Za-z0-9]{8,22}$/.test(t)){ toast("Please enter the UPI transaction ID / UTR from your UPI app after paying",4000); e.target.utr&&e.target.utr.focus(); return; }
    Object.assign(PAYORDER,{pay:"UPI",payStatus:"Paid · to be verified",utr:t}); finalizeOrder(PAYORDER); };
  const su=showUpiPay; showUpiPay=function(){ const x=su.apply(this,arguments); try{
      document.querySelectorAll('#bagBody .linkbtn').forEach(b=>{ if(/pay later/i.test(b.textContent)) b.remove(); });
      const i=document.querySelector('#bagBody input[name="utr"]'); if(i){ i.required=true; const l=i.closest("label"); l&&l.insertAdjacentHTML("beforebegin",'<p class="note" style="margin:0 0 6px">After paying, copy the <b>transaction ID / UTR</b> from your UPI app and paste it below. Your order is placed once we verify the payment.</p>'); }
      const b=document.querySelector('#bagBody form button[type="submit"]'); b&&(b.textContent="✓ I've paid · Submit payment");
    }catch(e){} return x; };
  // 3) the thank-you screen says the truth about payment
  const fo=finalizeOrder; finalizeOrder=async function(o){ const x=await fo.apply(this,arguments); try{
      const [cls,lab]=payInfo(o), t=document.getElementById("bagTitle"), body=document.getElementById("bagBody"), ok=paidOnline(o);
      if(t) t.textContent=ok?"Order placed":cls==="wait"?"Payment submitted":"Waiting for payment";
      const h=body&&body.querySelector("h3"); if(h&&!ok){ h.insertAdjacentHTML("afterend",`<p style="text-align:center;margin:4px 0 10px;font-size:14px;color:#5b4b44">${cls==="wait"?"Thank you! We've got your payment details. <b>Your order will be confirmed as soon as we verify the payment</b> (usually within a few hours). You'll get a confirmation and can see it in <b>My orders</b>.":"Your order is saved. <b>It will be placed once your payment is complete</b>. We'll send you the payment link."}</p>`); }
      const pill=body&&body.querySelector(".appr"); if(pill){ pill.className="paystate "+cls; pill.textContent=lab; }
      if(body&&Backend.user) body.insertAdjacentHTML("beforeend",`<button class="btn btn-line full" style="margin-top:8px" onclick="closeAll();openAccount('orders')">See My orders</button>`);
    }catch(e){} return x; };
  // 4) My orders: show payment state, and don't call it "placed" until payment is confirmed
  const lo=Backend.listOrders.bind(Backend); Backend.listOrders=async function(all){ const L=await lo(all); if(all) return L;
    return (L||[]).map(o=>{ const [cls,lab]=payInfo(o); const v={...o}; if(o.status==="Pending"&&!paidOnline(o)) v.status=cls==="wait"?"Payment being verified":"Waiting for payment"; v._pay=lab; v._payc=cls; return v; }); };
  const mo=new MutationObserver(()=>{ const box=document.getElementById("myOrders"); if(!box||box._pv===box.innerHTML.length) return;
    const L=(typeof AP!=="undefined"&&AP.myOrders)||[]; box.querySelectorAll(".ocard").forEach((c,i)=>{ const o=L[i]; if(!o||c.querySelector(".paystate")) return; const top=c.querySelector(".top"); top&&top.insertAdjacentHTML("afterend",`<span class="paystate ${o._payc}">${esc(o._pay)}</span>`); });
    box._pv=box.innerHTML.length; });
  mo.observe(document.body,{childList:true,subtree:true});
})();
