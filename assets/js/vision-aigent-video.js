(function(){
 "use strict";
 var section=document.getElementById("video");
 if(!section)return;
 var video=document.getElementById("va-demo-video");
 var title=document.getElementById("va-video-title");
 var caption=document.getElementById("va-video-caption");
 var controls=section.querySelector(".va-video-langs");
 var buttons=controls.querySelectorAll("button[data-video-lang]");
 var labels={
  en:{
   title:"See VISION AIgent in action",
   group:"Video language",
   en:"Watch VISION AIgent joke, laugh and demonstrate charts, 3D visualizations and TURBO mode. English, 1 min 19 sec.",
   altEn:"VISION AIgent demonstration video in English",
   altRu:"VISION AIgent demonstration video in Russian",
   ru:"Watch VISION AIgent joke, laugh and demonstrate charts, 3D visualizations and TURBO mode. Russian, 1 min 19 sec.",
   fallback:"Your browser does not support embedded video.",
   download:"Download the video"
  },
  ru:{
   title:"Посмотрите VISION AIgent в действии",
   group:"Язык видео",
   en:"VISION AIgent шутит, смеётся и демонстрирует графики, 3D-визуализации и режим TURBO. На английском, 1 мин 19 с.",
   ru:"VISION AIgent шутит, смеётся и демонстрирует графики, 3D-визуализации и режим TURBO. На русском, 1 мин 19 с.",
   altEn:"Демонстрационное видео VISION AIgent на английском языке",
   altRu:"Демонстрационное видео VISION AIgent на русском языке",
   fallback:"Ваш браузер не поддерживает встроенное видео.",
   download:"Скачать видео"
  },
  bg:{
   title:"Вижте ВИЖЪН AIgent в действие",
   group:"Език на видеото",
   en:"ВИЖЪН AIgent се шегува, смее и показва графики, 3D визуализации и режим TURBO. На английски, 1 мин 19 сек.",
   ru:"ВИЖЪН AIgent се шегува, смее и показва графики, 3D визуализации и режим TURBO. На руски, 1 мин 19 сек.",
   altEn:"Демонстрационно видео на ВИЖЪН AIgent на английски",
   altRu:"Демонстрационно видео на ВИЖЪН AIgent на руски",
   fallback:"Вашият браузър не поддържа вградено видео.",
   download:"Изтеглете видеото"
  }
 };
 function isRu(l){return /^ru(?:$|[-_])/i.test(l||"");}
 function siteLang(){
  var m=document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  if(m){
   try{
    var p=decodeURIComponent(m[1]).split("/");
    if(p.length===3&&p[2])return p[2];
   }catch(e){}
  }
  return "";
 }
 function browserLang(){return navigator.language||(navigator.languages&&navigator.languages[0])||"";}
 function defaultVideo(){
  var selected=siteLang();
  if(isRu(selected)||isRu(document.documentElement.lang))return "ru";
  return isRu(browserLang())?"ru":"en";
 }
 var currentVideo="",currentUI="",manual=false;
 var fallbackText=document.getElementById("va-video-fallback");
 var fallbackLink=document.getElementById("va-video-download");
 function setText(el,value){
  if(el.textContent!==value)el.textContent=value;
 }
 function render(lang,force){
  if(lang!=="en"&&lang!=="ru")lang="en";
  var selected=siteLang();
  var ui=isRu(selected)?"ru":selected==="bg"?"bg":selected?"en":lang;
  var t=labels[ui]||labels.en;
  if(lang!==currentVideo){
   var src="assets/video/vision-aigent-ad-"+lang+"-v2.mp4";
   if(video.getAttribute("src")===src){
    video.lang=lang;
    currentVideo=lang;
    force=true;
   }else{
   video.pause();
   video.poster="assets/video/vision-aigent-ad-"+lang+"-v2-poster.jpg";
   video.src=src;
   video.lang=lang;
   video.load();
   fallbackLink.href=src;
   currentVideo=lang;
   force=true;
   }
  }
  if(force||ui!==currentUI){
   setText(title,t.title);
   setText(caption,t[lang]);
   video.setAttribute("aria-label",lang==="ru"?t.altRu:t.altEn);
   controls.setAttribute("aria-label",t.group);
   for(var i=0;i<buttons.length;i++){
    buttons[i].setAttribute("aria-pressed",buttons[i].getAttribute("data-video-lang")===lang?"true":"false");
   }
   setText(fallbackText,t.fallback+" ");
   setText(fallbackLink,t.download);
   [title,caption].forEach(function(el){
    if(ui==="en"){
     el.removeAttribute("lang");
     el.removeAttribute("translate");
     el.classList.remove("notranslate");
    }else{
     el.setAttribute("lang",ui);
     el.setAttribute("translate","no");
     el.classList.add("notranslate");
    }
   });
   currentUI=ui;
  }
 }
 for(var b=0;b<buttons.length;b++){
  buttons[b].addEventListener("click",function(){
   manual=true;
   render(this.getAttribute("data-video-lang"),false);
  });
 }
 render(defaultVideo(),true);
 controls.hidden=false;

 var lastSite=siteLang();
 function syncSite(){
  var next=siteLang();
  if(next===lastSite)return;
  lastSite=next;
  var lang=currentVideo;
  if(!manual&&video.paused&&!video.currentTime){
   lang=isRu(next)?"ru":(next?"en":defaultVideo());
  }
  render(lang,false);
 }
 document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest(".lang-menu button[data-code]")){
   setTimeout(syncSite,900);
  }
 });
 new MutationObserver(syncSite).observe(document.documentElement,{attributes:true,attributeFilter:["lang","class"]});
})();
