/* Orders list: 🗑 on each row */
(function(){const a0=adminOrders;adminOrders=function(){const x=a0.apply(this,arguments);try{const t=document.querySelector("#atab .atable");if(t){const h=t.querySelector("tr");h&&h.insertAdjacentHTML("afterbegin","<th></th>");
  t.querySelectorAll("tr.click").forEach(r=>{const id=((r.getAttribute("onclick")||"").match(/orderDetail\('(.+?)'\)/)||[])[1];if(!id)return;const td=document.createElement("td");
    td.innerHTML=`<button class="sbtn" title="Delete order" style="color:#b3261e;border-color:#e3b4ae;padding:6px 10px" onclick="event.stopPropagation();orderDelete('${esc(id)}')">🗑</button>`;r.insertBefore(td,r.firstChild)})}}catch(e){console.warn(e)}return x}})();
