/* Motion design : défilement, profondeur et micro-interactions (transform et opacity, sans bibliothèque) */
(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,calm=root.classList.contains("calm");
const clamp=v=>Math.max(0,Math.min(1,v));

/* Choix du visiteur : activer ou réduire les animations */
const footer=$("footer");
if(footer){const b=document.createElement("button");b.type="button";b.className="motion-toggle";b.textContent=calm?"Activer les animations":"Réduire les animations";
  b.onclick=()=>{try{localStorage.setItem("motion",calm?"on":"off")}catch(e){}location.reload()};footer.prepend(b)}

const titles=$$(".letters");
if(calm||!("IntersectionObserver" in window)){titles.forEach(t=>t.classList.add("in"));return}

/* Rideau d'ouverture : accueil seulement, une fois par visite */
let wait=0,seen=false;try{seen=sessionStorage.getItem("rideau")}catch(e){}
if(!document.body.dataset.formation&&$(".stories")&&!location.hash&&!seen){
  try{sessionStorage.setItem("rideau","1")}catch(e){}
  const c=document.createElement("div");c.className="curtain";c.setAttribute("aria-hidden","true");
  const logo=$(".brand img").cloneNode();logo.alt="";const p=document.createElement("p");p.textContent="La beauté au bout des doigts";c.append(logo,p);document.body.append(c);
  let done=false;const open=()=>{if(done)return;done=true;c.classList.add("go");setTimeout(()=>c.remove(),900)};
  c.onclick=open;setTimeout(open,1500);wait=1400}

/* Entrées au défilement */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const n=e.target;io.unobserve(n);n.classList.add("in");
  // une fois arrivé, on rend l'élément à son style normal (survol, filtres)
  if(n.classList.contains("fx"))setTimeout(()=>{n.classList.remove("fx","in",...[...n.classList].filter(c=>c.startsWith("fx-")));n.style.removeProperty("--d")},1900)}),{threshold:.01,rootMargin:"0px 0px -6% 0px"});
setTimeout(()=>titles.forEach(t=>io.observe(t)),wait);
const fx=(sel,type,step=.09)=>$$(sel).forEach((n,i)=>{const kind=Array.isArray(type)?type[i%type.length]:type;
  n.classList.add("fx","fx-"+kind);n.style.setProperty("--d",(i%4)*step+"s");io.observe(n)});
fx(".offers .offer",["left","right"]);
fx(".reasons li","flip");
fx(".grid li","zoom");
fx(".place figure","wipe",.18);
fx("details","up",.06);
fx(".contact li","left");
fx(".skills li","right");
fx(".facts div","flip");
fx(".signup .wrap>div,.panel","up",.15);
fx("main section>p,main section .actions,.empty+.actions","up");

/* Phrase qui s'allume */
const man=$(".manifesto p");let words=[];
if(man){man.setAttribute("aria-label",man.textContent);
  words=man.textContent.trim().split(/\s+/).map(w=>{const s=document.createElement("span");s.textContent=w;s.setAttribute("aria-hidden","true");return s});
  man.replaceChildren(...words.flatMap(s=>[s," "]))}

/* Éclats dorés autour de l'ouverture */
const hero=$(".hero,.banner");
if(hero){[[4,8],[88,4],[46,60],[96,52],[2,88],[70,92]].forEach(([x,y],i)=>{const s=document.createElement("span");s.className="star-bit";s.setAttribute("aria-hidden","true");
  s.textContent="✦";s.style.cssText=`left:${Math.min(x,94)}%;top:${y}%;font-size:${14+i%3*8}px;--d:${i*.6}s`;hero.append(s)});hero.style.position="relative"}

/* Tout ce qui suit le défilement, en une seule passe par image */
const bar=document.createElement("div");bar.className="progress";bar.setAttribute("aria-hidden","true");document.body.append(bar);
const curtains=$$(".band,.signup"),steps=$$(".flow li"),depth=$$(".offer figure,.place figure"),ribbons=$(".ribbons"),intro=$(".hero .intro"),bannerImg=$(".banner figure");
let ticking=false,prev=scrollY,rest=0;
function frame(){ticking=false;const H=innerHeight,y=scrollY,max=root.scrollHeight-H;
  bar.style.transform=`scaleX(${max?y/max:0})`;
  curtains.forEach(s=>{const r=s.getBoundingClientRect();s.style.setProperty("--open",clamp((H-r.top)/(H*.6)).toFixed(3))});
  steps.forEach((li,i)=>{const next=steps[i+1];if(!next)return;const k=clamp(1-(next.getBoundingClientRect().top-li.getBoundingClientRect().top-22)/260);
    li.style.transform=`perspective(900px) scale(${1-k*.07}) rotateX(${-k*5}deg)`;li.style.filter=k>.02?`brightness(${1-k*.18})`:""});
  depth.forEach(f=>{const r=f.getBoundingClientRect();if(r.bottom<0||r.top>H)return;f.firstElementChild.style.setProperty("--py",(((r.top+r.height/2)/H-.5)*-22).toFixed(1)+"px")});
  if(man){const r=man.getBoundingClientRect(),k=clamp((H*.85-r.top)/(r.height+H*.3))*words.length;
    words.forEach((w,i)=>{w.classList.toggle("lit",i<k);w.classList.toggle("now",i<k&&i>=k-2&&k<words.length)})}
  if(ribbons){const v=Math.max(-10,Math.min(10,(y-prev)*.2));ribbons.style.transform=`skewX(${-v}deg)`;clearTimeout(rest);rest=setTimeout(()=>ribbons.style.transform="",140)}
  if(intro&&y<H){intro.style.transform=`translateY(${y*-.08}px)`;intro.style.opacity=1-clamp((y-H*.25)/(H*.6))}
  if(bannerImg&&y<H)bannerImg.style.transform=`translateY(${y*.07}px)`;
  prev=y}
const ask=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener("scroll",ask,{passive:true});addEventListener("resize",ask);frame();

/* Souris : inclinaison 3D et boutons aimantés */
if(matchMedia("(pointer:fine)").matches){
  const tilt=(n,deg)=>{n.addEventListener("pointermove",e=>{const r=n.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      n.style.transform=`perspective(1000px) rotateY(${x*deg}deg) rotateX(${-y*deg}deg)`});n.addEventListener("pointerleave",()=>n.style.transform="")};
  $$(".cube").forEach(n=>tilt(n,10));$$(".offer").forEach(n=>tilt(n,6));
  $$(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.12}px ${(e.clientY-r.top-r.height/2)*.25}px`});b.addEventListener("pointerleave",()=>b.style.translate="")});
}
/* Éclats au toucher des boutons */
document.addEventListener("click",e=>{const b=e.target.closest(".btn,.chips button,.filters button");if(!b||!e.clientX)return;
  const host=b.closest("dialog")||document.body;
  for(let k=0;k<12;k++){const s=document.createElement("i");s.className="spark";s.textContent="✦";s.setAttribute("aria-hidden","true");
    const a=k/12*6.283,d=40+Math.random()*50;s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px`;host.append(s);setTimeout(()=>s.remove(),850)}});
})();
