(function(){
var PHONE="989122127283",cart=new Map();
var css=".fm-add-cart{display:block;width:100%;margin-top:10px;padding:10px;border:0;border-radius:10px;background:#b51f32;color:#fff;font-weight:700;cursor:pointer}.fm-cart-fab{position:fixed;z-index:9998;left:16px;bottom:18px;border:0;border-radius:999px;padding:14px 18px;background:#101d35;color:#fff;font-weight:700;box-shadow:0 6px 24px #0004;cursor:pointer}.fm-cart-fab b{background:#b51f32;border-radius:50%;padding:2px 7px}.fm-cart-panel{position:fixed;z-index:9999;inset:0;background:#0008;display:none;align-items:flex-end;justify-content:center}.fm-cart-panel.open{display:flex}.fm-cart-box{background:#fff;color:#18243a;width:min(100%,560px);max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px;font-family:inherit}.fm-cart-row{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #eee}.fm-cart-name{flex:1;font-size:14px}.fm-cart-qty{display:flex;align-items:center;gap:7px}.fm-cart-qty button{min-width:32px;border:0;border-radius:8px;padding:7px;background:#eef1f5;color:#18243a;font-weight:700}.fm-cart-remove{border:0;border-radius:8px;padding:7px;background:#fee;color:#a11}.fm-cart-total{font-weight:800;padding:15px 0;border-top:2px solid #ddd;margin-top:12px}.fm-cart-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.fm-cart-actions button{flex:1;min-width:120px;border:0;border-radius:10px;padding:13px 8px;font-weight:700;cursor:pointer}.fm-cart-send{background:#16834b;color:#fff}.fm-cart-close{background:#eef1f5;color:#18243a}.fm-cart-clear{background:#fff0f0;color:#a11}.fm-cart-help{font-size:12px;color:#667;margin-top:6px}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function numPrice(s){var d={"۰":"0","۱":"1","۲":"2","۳":"3","۴":"4","۵":"5","۶":"6","۷":"7","۸":"8","۹":"9","٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"};var x=(s||"").replace(/[۰-۹٠-٩]/g,function(c){return d[c]}).replace(/[^0-9]/g,"");return x?Number(x):null}
function fmt(n){return new Intl.NumberFormat("fa-IR").format(n)}
document.querySelectorAll(".item").forEach(function(item){var name=item.querySelector(".name")?.textContent?.trim(),price=item.querySelector(".price span")?.textContent?.trim()||item.querySelector(".price")?.textContent?.trim()||"";if(!name||item.querySelector(".fm-add-cart"))return;var b=document.createElement("button");b.className="fm-add-cart";b.type="button";b.textContent="افزودن به سبد خرید";b.onclick=function(){var p=cart.get(name)||{name:name,price:price,unit:numPrice(price),qty:0};p.qty++;cart.set(name,p);count();b.textContent="اضافه شد ✓";setTimeout(function(){b.textContent="افزودن به سبد خرید"},900)};(item.querySelector(".price")||item).appendChild(b)});
var fab=document.createElement("button");fab.className="fm-cart-fab";fab.type="button";fab.innerHTML='سبد خرید <b id="fm-cart-count">0</b>';document.body.appendChild(fab);
var overlay=document.createElement("div");overlay.className="fm-cart-panel";overlay.innerHTML='<div class="fm-cart-box" role="dialog" aria-modal="true"><h3>سبد خرید شما</h3><div class="fm-cart-items"></div><div class="fm-cart-total"></div><div class="fm-cart-help">تعداد هر محصول را با + و − تغییر دهید. سفارش برای شما در واتساپ آماده می‌شود.</div><div class="fm-cart-actions"><button class="fm-cart-send">ثبت سفارش در واتساپ</button><button class="fm-cart-clear">خالی کردن سبد</button><button class="fm-cart-close">ادامه خرید</button></div></div>';document.body.appendChild(overlay);
var list=overlay.querySelector(".fm-cart-items"),totalEl=overlay.querySelector(".fm-cart-total");
function count(){var n=0;cart.forEach(function(p){n+=p.qty});document.getElementById("fm-cart-count").textContent=fmt(n)}
function render(){list.innerHTML="";if(!cart.size){list.textContent="سبد خرید خالی است.";totalEl.textContent="";return}var total=0,allPriced=true;cart.forEach(function(p,key){var row=document.createElement("div");row.className="fm-cart-row";var nm=document.createElement("div");nm.className="fm-cart-name";nm.textContent=p.name+(p.price?" — "+p.price:"");var q=document.createElement("div");q.className="fm-cart-qty";var minus=document.createElement("button");minus.type="button";minus.textContent="−";var num=document.createElement("b");num.textContent=fmt(p.qty);var plus=document.createElement("button");plus.type="button";plus.textContent="+";var del=document.createElement("button");del.type="button";del.className="fm-cart-remove";del.textContent="حذف";minus.onclick=function(){p.qty--;if(p.qty<1)cart.delete(key);count();render()};plus.onclick=function(){p.qty++;count();render()};del.onclick=function(){cart.delete(key);count();render()};q.append(minus,num,plus,del);row.append(nm,q);list.append(row);if(p.unit===null)allPriced=false;else total+=p.unit*p.qty});totalEl.textContent=allPriced?"جمع کل: "+fmt(total):"جمع کل پس از تأیید قیمت محصولات بدون قیمت اعلام‌شده مشخص می‌شود."}
fab.onclick=function(){render();overlay.classList.add("open")};overlay.querySelector(".fm-cart-close").onclick=function(){overlay.classList.remove("open")};overlay.onclick=function(e){if(e.target===overlay)overlay.classList.remove("open")};overlay.querySelector(".fm-cart-clear").onclick=function(){cart.clear();count();render()};
overlay.querySelector(".fm-cart-send").onclick=function(){if(!cart.size){alert("سبد خرید خالی است.");return}var lines=[],i=1,total=0,allPriced=true;cart.forEach(function(p){lines.push(i+". "+p.name+" | تعداد: "+p.qty+(p.price?" | قیمت واحد: "+p.price:""));i++;if(p.unit===null)allPriced=false;else total+=p.unit*p.qty});var msg="سلام، لطفاً سفارش زیر را ثبت کنید:\n\n"+lines.join("\n")+"\n\n"+(allPriced?"جمع کل: "+fmt(total):"لطفاً قیمت موارد بدون قیمت را اعلام کنید.")+"\n\nلطفاً موجودی و هزینه ارسال را نیز تأیید بفرمایید.";window.open("https://wa.me/"+PHONE+"?text="+encodeURIComponent(msg),"_blank")};
})();

/* Keep direct contact links only in the dedicated contact section.
   Remove legacy contact/order actions from product-detail dialogs and floating CTAs. */
(function(){
  function cleanLegacyActions(){
    var nodes=document.querySelectorAll('button,a,[role="button"]');
    nodes.forEach(function(el){
      var label=(el.innerText||el.textContent||"").replace(/\s+/g," ").trim();
      if(!label)return;
      var inContact=!!el.closest('footer,[id*="contact" i],[class*="contact" i],[data-section*="contact" i]');
      var dialog=el.closest('[role="dialog"],dialog,[class*="modal" i],[class*="popup" i],[class*="lightbox" i]');
      if(!inContact && dialog && (label==="واتساپ" || label==="تماس برای سفارش")){
        el.remove();
        return;
      }
      if(!inContact && label==="تماس با ما"){
        var pos="";
        try{pos=window.getComputedStyle(el).position}catch(e){}
        if(pos==="fixed" || el.closest('[style*="position: fixed"],[style*="position:fixed"]')) el.remove();
      }
    });
  }
  cleanLegacyActions();
  new MutationObserver(cleanLegacyActions).observe(document.documentElement,{childList:true,subtree:true});
})();
