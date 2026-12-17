/* Simple studio: WhatsApp instead of the website chat */
function dsWA(t){const n=(typeof myName==="function"&&myName())||"",role=IS_COLL_STUDIO()?"collector":"designer";return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Hi Pashvena, this is ${n} (${role}). ${t||""}`.trim())}`}
dsRequests=function(){$("#atopx").innerHTML="";const q=[["📦","I sent a new product, please check it","I sent a new product on the website. Please check it."],["🧾","Question about an order","I have a question about an order."],["💰","Question about my money","I have a question about my payment."],["🙋","Something else","I need help with something."]];
  $("#atab").innerHTML=`<div class="acard wacard"><div class="wabig">💬</div><h3>Talk to Pashvena on WhatsApp</h3><p>Any question, any time. Tap the green button and send your message.</p>
  <a class="wabtn" href="${dsWA("")}" target="_blank" rel="noopener">Open WhatsApp</a>
  <p class="waor">Or tap one of these. The message is written for you:</p>${q.map(([i,l,t])=>`<a class="waq" href="${dsWA(t)}" target="_blank" rel="noopener"><span>${i}</span>${l}<em>›</em></a>`).join("")}</div>`};
