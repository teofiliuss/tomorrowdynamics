(function(){
var LANGS=[["en","English","EN"],["bg","Български","BG"],["de","Deutsch","DE"],["ru","Русский","RU"],["es","Español","ES"],["fr","Français","FR"],["it","Italiano","IT"],["zh-CN","中文","ZH"],["ja","日本語","JA"],["ar","العربية","AR"],["tr","Türkçe","TR"],["ro","Română","RO"],["el","Ελληνικά","EL"],["pl","Polski","PL"],["pt","Português","PT"],["nl","Nederlands","NL"],["uk","Українська","UK"],["hi","हिन्दी","HI"],["ko","한국어","KO"],["he","עברית","HE"]];
function getCookie(){var m=document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);return m?decodeURIComponent(m[1]):"";}
function current(){var c=getCookie();var p=c.split("/");return p.length===3&&p[2]?p[2]:"en";}
function setCookie(v){var d=location.hostname;document.cookie="googtrans="+v+";path=/";if(d&&d.indexOf(".")>0){document.cookie="googtrans="+v+";path=/;domain=."+d;}}
function clearCookie(){document.cookie="googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";var d=location.hostname;if(d)document.cookie="googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=."+d;}
function label(){var cur=current();var l=LANGS.filter(function(x){return x[0]===cur;})[0];var el=document.querySelector(".lang-cur");if(el)el.textContent=l?l[2]:cur.toUpperCase();
 document.querySelectorAll(".lang-menu button[data-code]").forEach(function(b){b.setAttribute("aria-current",b.getAttribute("data-code")===cur?"true":"false");});}
function choose(code){
 if(window.VA_BG&&(code==="bg"||current()==="bg")){
  if(code==="en")clearCookie();else setCookie("/en/"+code);
  location.reload();return;
 }
 if(code==="en"){clearCookie();location.reload();return;}
 var sel=document.querySelector(".goog-te-combo");
 if(sel){sel.value=code;sel.dispatchEvent(new Event("change"));setTimeout(label,800);}
 else{setCookie("/en/"+code);location.reload();}
}
document.addEventListener("DOMContentLoaded",function(){
 var box=document.querySelector(".lang");
 if(box){
  var btn=box.querySelector(".lang-btn"),menu=box.querySelector(".lang-menu");
  LANGS.forEach(function(l){var b=document.createElement("button");b.type="button";b.textContent=l[1];b.lang=l[0];b.setAttribute("data-code",l[0]);b.setAttribute("role","menuitem");
   b.onclick=function(){close();choose(l[0]);};menu.appendChild(b);});
  var n=document.createElement("div");n.className="lang-note";n.textContent="Automatic translation by Google Translate.";menu.appendChild(n);
  function close(){box.classList.remove("open");btn.setAttribute("aria-expanded","false");}
  btn.onclick=function(e){e.stopPropagation();var o=box.classList.toggle("open");btn.setAttribute("aria-expanded",o?"true":"false");};
  menu.onclick=function(e){e.stopPropagation();};
  document.addEventListener("click",close);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
  label();
 }
 var mb=document.querySelector(".menu-btn"),mn=document.querySelector("nav.mobile");
 if(mb&&mn){mb.onclick=function(){var o=mn.classList.toggle("open");mb.setAttribute("aria-expanded",o?"true":"false");};
  mn.addEventListener("click",function(e){if(e.target.tagName==="A"){mn.classList.remove("open");mb.setAttribute("aria-expanded","false");}});}
});
window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:"en",autoDisplay:false},"google_translate_element");setTimeout(label,1500);};
if(window.VA_BG&&current()==="bg"){
 document.documentElement.lang="bg";
 document.querySelectorAll("[data-va]").forEach(function(el){var v=window.VA_BG[el.getAttribute("data-va")];if(v!==undefined)el.textContent=v;});
 document.querySelectorAll("[data-va-alt]").forEach(function(el){var v=window.VA_BG[el.getAttribute("data-va-alt")];if(v!==undefined)el.alt=v;});
 document.querySelectorAll("header.site,footer.site").forEach(function(area){
  var shared={"Vision":"Визия","Projects":"Проекти","Risk & Reward":"Риск и печалба","Discussion":"Дискусия","Partnership":"Партньорство","Partnership & Investment":"Партньорство и инвестиции","Concepts and research in development. Nothing on this site is an offer of securities.":"Концепции и изследвания в процес на разработка. Нищо на този сайт не е предлагане на ценни книжа.","Back to home →":"Обратно към началото →"};
  area.querySelectorAll("a:not(.brand),footer span:not(.notranslate),.foot>span:not(.notranslate)").forEach(function(el){var v=shared[el.textContent.trim()];if(v)el.textContent=v;});
 });
 document.title="VISION AIgent – Вашият личен ИИ агент | Tomorrow Dynamics";
}else{
var s=document.createElement("script");s.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";s.async=true;document.head.appendChild(s);
}
})();

/* Design-study lightbox */
(function(){
 var lb=document.getElementById("lightbox");if(!lb)return;
 var img=lb.querySelector(".lightbox-img"),cap=lb.querySelector(".lightbox-cap"),btn=lb.querySelector(".lightbox-close"),last=null;
 function open(b){last=b;var t=b.querySelector("img");img.src=b.getAttribute("data-full");img.alt=t?t.alt:"";
  var fc=b.parentNode.querySelector("figcaption");cap.innerHTML=fc?fc.innerHTML:(b.getAttribute("data-caption")||"");
  lb.hidden=false;document.body.classList.add("lb-open");btn.focus();}
 function close(){if(lb.hidden)return;lb.hidden=true;document.body.classList.remove("lb-open");img.removeAttribute("src");if(last)last.focus();}
 document.querySelectorAll(".design-open").forEach(function(b){b.addEventListener("click",function(){open(b);});});
 btn.addEventListener("click",close);
 lb.addEventListener("click",function(e){if(e.target===lb||e.target.classList.contains("lightbox-fig"))close();});
 document.addEventListener("keydown",function(e){if(lb.hidden)return;if(e.key==="Escape"){close();}else if(e.key==="Tab"){e.preventDefault();btn.focus();}});
})();
