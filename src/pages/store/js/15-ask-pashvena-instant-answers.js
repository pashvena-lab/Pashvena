/* "Ask Pashvena": instant answers from the live shop, hands real buyers to WhatsApp */
var AS={open:!1,log:[]};
function asCats(){return[...new Set(PRODUCTS.filter(isLive).map(p=>p.cat))]}
function asFind(q){q=q.toLowerCase();let L=PRODUCTS.filter(isLive);
  const syn={shawl:"Shawl",shawls:"Shawl",stole:"Stole",stoles:"Stole",suit:"Suit",suits:"Suit",kurta:"Suit",salwar:"Suit",pheran:"Pheran",pherans:"Pheran",phiran:"Pheran",bag:"Bag",bags:"Bag",cushion:"Home Furnishing",cushions:"Home Furnishing",home:"Home Furnishing",furnishing:"Home Furnishing"};
  let cat=null;for(const w of q.split(/[^a-z]+/))if(syn[w]){cat=syn[w];break}if(!cat)for(const c of asCats())if(q.includes(c.toLowerCase()))cat=c;if(cat)L=L.filter(p=>p.cat===cat);
  const m=q.replace(/,/g,"").match(/(under|below|less than|upto|up to|within|max|budget|<)\s*(rs\.?|₹|inr)?\s*(\d{2,6})(k)?/)||q.replace(/,/g,"").match(/(\d{3,6})(k)?\s*(se kam|tak|ke andar)/);
  let max=null;if(m){const first=m[3]&&!isNaN(m[3]),n=first?m[3]:m[1],k=first?m[4]:m[2];max=Number(n)*(k?1e3:1)}if(max)L=L.filter(p=>priceOf(p)<=max);
  if(/deal|sale|offer|discount|cheap|sasta/.test(q))L=L.filter(p=>typeof isDeal==="function"?isDeal(p):p.mrp>p.price);
  const cols=["maroon","red","black","navy","blue","green","ivory","white","beige","camel","brown","grey","pink","rust","mustard","gold"];const col=cols.find(c=>q.includes(c));
  if(col)L=L.filter(p=>(p.colors||[]).some(c=>(c.name||"").toLowerCase().includes(col))||(p.name||"").toLowerCase().includes(col));
  const kw=q.match(/kani|sozni|tilla|crewel|aari|pashmina|zari|embroider/);if(kw)L=L.filter(p=>[p.name,p.craft,p.fabric,p.desc].join(" ").toLowerCase().includes(kw[0].slice(0,6)));
  return{L:sortP?sortP(L):L,cat,max,col}}
function asCards(L){return `<div class="asc">${L.slice(0,4).map(p=>{const im=(typeof railImgs==="function"&&railImgs(p)[0])||((p.colors||[]).flatMap(c=>c.media||[]).find(m=>m.type!=="video")||{}).url||"";
  return `<button onclick="asClose();openProduct('${esc(p.id)}')">${im?`<img src="${esc(im)}" alt="">`:"<span>🧣</span>"}<b>${esc(p.name)}</b><i>${money(priceOf(p))}</i></button>`}).join("")}</div>`}
function asWA(q){const t=`Hi Pashvena! ${q?`"${q}" `:""}`.trim();return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(t)}`}
function asHuman(q,msg){return `${msg||"Our team will answer this personally."}<a class="aswa" href="${asWA(q)}" target="_blank" rel="noopener">💬 Ask on WhatsApp</a>`}
function asAnswer(raw){const q=raw.toLowerCase().trim();const z=STORE.zones;
  if(/^(hi|hello|hey|salam|assalam|aoa|hlo|namaste)\b/.test(q))return "Hello! 👋 I can show you products, prices and delivery charges. What are you looking for?";
  if(/deliver|shipping|courier|charges|post|dispatch|kab tak|how long|reach/.test(q)){const my=typeof LOC!=="undefined"&&LOC&&z.find(x=>x.id===LOC.zone);
    return `<b>Delivery charges</b><br>${z.map(x=>`${esc(x.label)}: ${x.fee?money(x.fee):"<b>Free</b>"}`).join("<br>")}${my?`<br><br>For you (${esc(my.label)}): <b>${my.fee?money(my.fee):"Free"}</b>`:""}<br><br>`+asHuman(raw,"For delivery time to your city, our team will confirm.")}
  if(/pay|upi|gpay|phonepe|paytm|card|cod|cash/.test(q))return `<b>Payment</b><br>In India: ${STORE.payIndia.join(", ")}.<br>Outside India: ${STORE.payWorld.join(", ")}.${/cod|cash/.test(q)?"<br><br>"+asHuman(raw,"For cash on delivery, please ask our team."):""}`;
  if(/how (to|do i|can i) (order|buy)|order kaise|kaise kharid|place.*order/.test(q))return "<b>How to order</b><br>1. Open a product and pick a colour.<br>2. Tap <b>Add to bag</b>, then open the 🛍 bag.<br>3. Enter your address and pay by UPI or card.<br><br>Prefer to order on chat?"+`<a class="aswa" href="${asWA("I want to place an order")}" target="_blank" rel="noopener">💬 Order on WhatsApp</a>`;
  if(/track|where is my|status of.*order|mera order/.test(q))return asHuman(raw,"Send us your order number and we'll tell you where it is.");
  if(/return|exchange|refund|replace|wapas/.test(q))return asHuman(raw,"For returns and exchanges, our team will help you directly.");
  if(/custom|design my|my own design|stitch|tailor|apna design/.test(q))return `Yes, we make pieces to your own design. <button class="aslink" onclick="asClose();openCustomRequest()">✨ Start a custom design</button>`;
  if(/designer|collection/.test(q)){const d=typeof designersList==="function"?designersList():[],c=typeof liveColls==="function"?liveColls():[];
    return `${d.length?`<b>Designers:</b> ${d.map(x=>esc(x.name)).join(", ")}<br>`:""}${c.length?`<b>Collections:</b> ${c.map(x=>esc(x.by||x.name)).join(", ")}<br>`:""}<button class="aslink" onclick="asClose();${c.length&&/collection/.test(q)?"openCollections()":"openDesigners()"}">Open ${/collection/.test(q)&&c.length?"Collections":"Designers"} →</button>`}
  if(/available|in stock|stock|size/.test(q)&&typeof PD!=="undefined"&&PD&&byId(PD.id)){const p=byId(PD.id);return `${esc(p.name)}: ${p.stock===0?"<b>sold out</b> right now.":"<b>available</b>."}${p.size?"<br>Size: "+esc(p.size):""}<br><br>`+asHuman(`About ${p.name}: ${raw}`,"For measurements or more photos, ask our team.")}
  const f=asFind(q);if(f.cat||f.max||f.col||/show|price|cost|kitna|kitne|rate|under|below|deal|sale|kani|sozni|tilla|crewel|pashmina|shawl|suit|stole|pheran/.test(q)){
    if(!f.L.length)return `I couldn't find ${f.cat?esc(f.cat).toLowerCase()+"s":"pieces"}${f.max?" under "+money(f.max):""}${f.col?" in "+f.col:""} right now.<br><br>`+asHuman(raw,"We may have it in store. Ask our team:");
    return `${f.L.length>4?`Here are a few of ${f.L.length}`:"Here's what we have"}${f.cat?" in "+esc(f.cat)+"s":""}${f.max?" under "+money(f.max):""}:${asCards(f.L)}${f.L.length>4?`<button class="aslink" onclick="asClose();go('shop','${esc(f.cat||"All")}')">See all →</button>`:""}`}
  return asHuman(raw,"I'm not sure about that one.")}
function asChips(){return["Show me suits","Shawls under ₹5,000","Delivery charges","How to order","Payment options","Talk to a person"]}
function asRender(){const b=document.getElementById("asbody");if(!b)return;b.innerHTML=AS.log.map(m=>`<div class="asm ${m.me?"me":""}">${m.html}</div>`).join("")+`<div class="aschips">${asChips().map(c=>`<button onclick="asAsk(this.textContent)">${esc(c)}</button>`).join("")}</div>`;b.scrollTop=b.scrollHeight}
function asAsk(t){t=String(t||"").trim();if(!t)return;AS.log.push({me:1,html:esc(t)});
  const a=/^talk to a person$/i.test(t)?asHuman("","Our team is happy to help, usually within a few hours."):asAnswer(t);AS.log.push({html:a});asRender()}
function asOpen(){AS.open=!0;let p=document.getElementById("aspanel");if(!p){p=document.createElement("div");p.id="aspanel";p.setAttribute("role","dialog");p.setAttribute("aria-label","Ask Pashvena");
  p.innerHTML=`<div class="ash"><div><b>Ask Pashvena</b><small>Instant answers · our team on WhatsApp</small></div><button onclick="asClose()" aria-label="Close">✕</button></div><div class="asb" id="asbody"></div><form class="asf" onsubmit="event.preventDefault();const i=this.q;asAsk(i.value);i.value=''"><input name="q" placeholder="e.g. black suit under 15000" autocomplete="off"><button aria-label="Send">➤</button></form>`;document.body.appendChild(p)}
  if(!AS.log.length)AS.log.push({html:"Hi! I'm the Pashvena assistant. Ask me about products, prices or delivery, or tap a question below."});p.classList.add("on");asRender()}
function asClose(){AS.open=!1;const p=document.getElementById("aspanel");p&&p.classList.remove("on")}
(function(){const b=document.createElement("button");b.id="asfab";b.setAttribute("aria-label","Ask Pashvena");b.innerHTML="💬<span>Ask</span>";b.onclick=()=>AS.open?asClose():asOpen();document.body.appendChild(b)})();
