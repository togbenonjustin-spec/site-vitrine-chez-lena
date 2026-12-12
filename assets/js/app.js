/* RÉGLAGES DU SITE : le seul fichier à modifier au quotidien. */
window.CONFIG = {
  whatsapp: "2290197089810",

  // Tarifs et durées : laisser "null" tant que la responsable ne les a pas validés.
  // Exemple de format (propositions à vérifier, retirer les // pour activer) :
  // tarifs: { "onglerie": "50 000 FCFA · 4 semaines", "coiffure": "..." },
  tarifs: null,
  rentree: "",                // ex. "Lundi 5 octobre" ; vide = "à confirmer"

  // Base de données (facultatif) : voir supabase/schema.sql
  // N'y mettre QUE la clé publique ("publishable" ou "anon"), jamais la clé "service_role".
  supabase: { url: "", cle: "" },

  // Identifiant du pixel TikTok (vide = aucun traceur, aucun bandeau)
  tiktokPixel: "",

  // Contenus authentiques : les sections apparaissent dès qu'une liste est remplie.
  responsable: null, // { nom: "", mot: "", photo: "assets/img/xxx.webp" }
  temoignages: [],   // { nom: "", formation: "", texte: "" }
  apprenantes: []    // { image: "assets/img/xxx.webp", legende: "" }  (accord de la personne obligatoire)
};

(()=>{"use strict";
const C=window.CONFIG||{}, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement, base=document.body.dataset.base||"";
let pref=null;try{pref=localStorage.getItem("motion")}catch(e){}
const calm=pref?pref==="off":matchMedia("(prefers-reduced-motion: reduce)").matches;
root.classList.add("js"); if(calm)root.classList.add("calm");
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const waUrl=t=>`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* Provenance (publicité TikTok) */
const q=new URLSearchParams(location.search);
let source=(q.get("utm_source")||(q.get("ttclid")?"tiktok":"")).replace(/[^\w .-]/g,"").slice(0,40);
try{if(source)sessionStorage.setItem("source",source);else source=sessionStorage.getItem("source")||""}catch(e){}

/* Pixel TikTok : chargé seulement après accord */
let pixelOn=false;
const track=(name,data)=>{if(pixelOn&&window.ttq)window.ttq.track(name,data||{})};
function loadPixel(){
  const t=window.ttq=window.ttq||[];window.TiktokAnalyticsObject="ttq";
  ["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"].forEach(m=>t[m]=(...a)=>t.push([m,...a]));
  const id=C.tiktokPixel,src="https://analytics.tiktok.com/i18n/pixel/events.js";
  t._i={[id]:[]};t._i[id]._u=src;t._t={[id]:Date.now()};t._o={[id]:{}};
  document.head.append(el("script",{async:true,src:`${src}?sdkid=${encodeURIComponent(id)}&lib=ttq`}));
  t.page();pixelOn=true;
  const f=document.body.dataset.formation;if(f)track("ViewContent",{content_name:f});
}
if(C.tiktokPixel){
  const ok=store.get("mesure");
  if(ok==="oui")loadPixel();
  else if(ok!=="non"){
    const box=el("div",{className:"consent"},el("p",{},"Acceptez-vous une mesure d’audience TikTok pour évaluer nos publicités ? "),el("div"));
    box.setAttribute("role","region");box.setAttribute("aria-label","Mesure d’audience");
    [["Accepter","oui"],["Refuser","non"]].forEach(([l,v])=>$("div",box).append(el("button",{type:"button",textContent:l,onclick:()=>{store.set("mesure",v);box.remove();if(v==="oui")loadPixel()}})));
    document.body.append(box);
  }
}

/* Menu */
const top=$(".top"),burger=$(".burger");
if(burger){burger.onclick=()=>{const o=top.classList.toggle("open");burger.setAttribute("aria-expanded",o)};
  $$("nav a",top).forEach(a=>a.addEventListener("click",()=>{top.classList.remove("open");burger.setAttribute("aria-expanded",false)}));}

/* Tarifs et rentrée validés */
$$("[data-tarif]").forEach(n=>{const t=C.tarifs&&C.tarifs[n.dataset.tarif];if(t)n.textContent=t});
if(C.rentree)$$("[data-rentree]").forEach(n=>n.textContent=C.rentree);

/* Titres en lettres animées */
$$(".letters").forEach(h=>{h.setAttribute("aria-label",h.textContent);let i=0;
  const f=document.createDocumentFragment();
  h.textContent.split(" ").forEach((w,k,all)=>{const s=el("span",{className:"word"});s.setAttribute("aria-hidden","true");
    [...w].forEach(ch=>{const c=el("i",{textContent:ch});c.style.setProperty("--i",i++);s.append(c)});f.append(s);if(k<all.length-1)f.append(" ")});
  h.replaceChildren(f)});

/* Stories en cube 3D */
const st=$(".stories");
if(st){const slides=$$(".story",st),bars=$$(".bars button",st),stop=$(".story-stop",st);let at=0,timer=0,off=calm,held=false,seen=true,x0=null,swiped=false;
  const place=()=>{slides.forEach((s,k)=>{const n=slides.length;let d=((k-at)%n+n)%n;if(d>n/2)d-=n;
      s.dataset.pos=d===0?"now":d===-1?"prev":d===1?"next":"far";s.inert=d!==0});
    bars.forEach((b,k)=>{b.classList.remove("on");b.classList.toggle("done",k<at);b.setAttribute("aria-current",k===at)});void st.offsetWidth;bars[at].classList.add("on")};
  const run=()=>{clearInterval(timer);const go=!off&&!held&&seen;st.classList.toggle("playing",go);if(go)timer=setInterval(()=>{at=(at+1)%slides.length;place()},4000);
    stop.textContent=off?"Lecture":"Pause"};
  const turn=d=>{at=(at+d+slides.length)%slides.length;place();run()};
  bars.forEach((b,k)=>b.onclick=()=>{at=k;place();run()});
  stop.onclick=()=>{off=!off;run()};
  const cube=$(".cube",st);
  cube.addEventListener("pointerdown",e=>{x0=e.clientX;swiped=false});
  cube.addEventListener("pointerup",e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){swiped=true;turn(d<0?1:-1)}});
  cube.addEventListener("pointercancel",()=>x0=null);
  cube.addEventListener("click",e=>{if(swiped){e.preventDefault();swiped=false;return}if(e.target.closest("a,button"))return;
    const r=cube.getBoundingClientRect();turn(e.clientX-r.left<r.width/3?-1:1)});
  st.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible")){held=true;run()}});st.addEventListener("focusout",()=>{held=false;run()});
  document.addEventListener("visibilitychange",()=>{seen=!document.hidden;run()});
  place();run();
}

/* Galerie et visionneuse */
const grid=$(".grid"),view=$("#view");
if(grid){
  (C.apprenantes||[]).forEach(a=>grid.append(el("li",{},el("button",{type:"button"},el("img",{src:base+a.image,alt:a.legende,loading:"lazy"}),el("span",{textContent:a.legende})))));
  [...grid.children].slice(grid.children.length-(C.apprenantes||[]).length).forEach(l=>l.dataset.cat="apprenantes");
  const empty=$(".empty");
  $$("[data-f]").forEach(b=>b.onclick=()=>{$$("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x===b));let n=0;
    [...grid.children].forEach(l=>{l.hidden=b.dataset.f!=="all"&&l.dataset.cat!==b.dataset.f;if(!l.hidden)n++});if(empty)empty.hidden=n>0});
}
if(view){document.addEventListener("click",e=>{const b=e.target.closest(".grid button");if(!b)return;const im=$("img",b);
    $("img",view).src=im.src;$("img",view).alt=im.alt;$("p",view).textContent=im.alt;view.showModal()});
  $("button",view).onclick=()=>view.close();view.addEventListener("click",e=>{if(e.target===view)view.close()});}

/* Responsable : seulement avec les informations confirmées */
const rs=$("#responsable"),r=C.responsable;
if(rs&&r&&r.nom&&r.mot){rs.hidden=false;const box=$(".boss",rs);
  if(r.photo)box.append(el("img",{src:base+r.photo,alt:r.nom,loading:"lazy"}));
  box.append(el("div",{},el("h3",{textContent:r.nom}),el("p",{textContent:r.mot})))}

/* Témoignages authentiques */
const tm=$("#temoignages");
if(tm&&(C.temoignages||[]).length){tm.hidden=false;C.temoignages.forEach(t=>$(".quotes",tm).append(el("figure",{},el("blockquote",{textContent:t.texte}),el("figcaption",{textContent:`${t.nom}, ${t.formation}`}))))}

/* Messages WhatsApp proposés selon le bouton */
const dlg=$("#wa");
if(dlg){const area=$("textarea",dlg),send=$(".send",dlg),chips=$(".chips",dlg),H="Bonjour Chez Lena, ";
  const lists={
    course:x=>[["Prochaine rentrée",H+`quand commence la prochaine session de la formation ${x} ?`],["Tarif et durée",H+`quels sont le tarif et la durée de la formation ${x} ?`],["Je débute",H+`je n’ai jamais pratiqué. Puis-je suivre la formation ${x} ?`],["Visiter",H+`puis-je passer voir le centre avant de m’inscrire en ${x} ?`]],
    general:()=>[["Les formations",H+"je voudrais des informations sur vos formations."],["Tarifs",H+"quels sont les tarifs et les durées de vos formations ?"],["Rentrée",H+"quand commence la prochaine session ?"],["Une prestation",H+"je souhaite prendre rendez-vous au salon."]],
    visit:()=>[["Itinéraire",H+"je veux visiter le centre. Pouvez-vous m’envoyer votre position ?"],["Horaires",H+"à quelle heure puis-je passer ?"],["Voir un cours",H+"puis-je venir voir comment se passe la formation ?"]]};
  const set=t=>{area.value=t;send.href=waUrl(t);$$("button",chips).forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===t))};
  area.oninput=()=>send.href=waUrl(area.value.trim()||H);
  document.addEventListener("click",e=>{const a=e.target.closest("a[data-wa]");if(!a)return;e.preventDefault();
    const list=lists[a.dataset.wa](a.dataset.x);
    chips.replaceChildren(...list.map(([l,t])=>{const b=el("button",{type:"button",textContent:l,onclick:()=>set(t)});b.dataset.t=t;return b}));
    set(list[0][1]);dlg.showModal()});
  send.onclick=()=>{track("Contact");setTimeout(()=>dlg.close(),300)};
  $(".close",dlg).onclick=()=>dlg.close();dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
}

/* Préinscription */
const form=$("#pre");
if(form){
  const f=form.elements,sets=$$("fieldset",form),marks=$$(".steps li",form),next=$("#next"),back=$("#back"),done=$("#done"),same=f.meme;
  let step=0,started=false,opened=Date.now();
  const digits=v=>v.replace(/\D/g,"").length;
  const rules={nom:v=>v.trim().length>=2||"Écrivez votre nom et votre prénom.",
    telephone:v=>(/^\+?[0-9 ().-]{8,20}$/.test(v.trim())&&digits(v)>=8)||"Écrivez un numéro d’au moins 8 chiffres, par exemple 01 00 00 00 00.",
    whatsapp:v=>same.checked||rules.telephone(v),
    formation:v=>!!v||"Choisissez une formation.",niveau:v=>!!v||"Choisissez votre niveau.",periode:v=>!!v||"Choisissez quand vous voulez commencer.",
    consent:()=>f.consent.checked||"Cochez la case pour que le centre puisse vous répondre."};
  function check(input){const r=rules[input.name];if(!r)return true;const res=r(input.value),msg=res===true?"":res;
    const box=input.closest(".field");$(".err",box).textContent=msg;input.setAttribute("aria-invalid",!!msg);return !msg}
  function go(n,focus){step=n;sets.forEach((s,k)=>s.hidden=k!==n);marks.forEach((m,k)=>{m.className=k<n?"done":k===n?"now":""});back.hidden=!n;
    next.textContent=n<2?"Continuer":"Envoyer ma préinscription sur WhatsApp";if(focus)$("input,select",sets[n]).focus({preventScroll:true})}
  const syncWa=()=>{const box=f.whatsapp.closest(".field");box.hidden=same.checked};
  same.onchange=syncWa;syncWa();
  form.addEventListener("input",e=>{if(!started){started=true;track("FormulaireCommence",{content_name:f.formation.value})}
    if(e.target.getAttribute("aria-invalid")==="true")check(e.target)});
  back.onclick=()=>go(step-1,true);
  $$("a[data-pick]").forEach(a=>a.addEventListener("click",()=>{f.formation.value=a.dataset.pick;go(0)}));
  $$('a[href="#inscription"]').forEach(a=>a.addEventListener("click",()=>track("ClicPreinscription")));

  async function save(row){
    const db=C.supabase||{};if(!db.url||!db.cle)return "off";
    const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);
    const headers={apikey:db.cle,"Content-Type":"application/json",Prefer:"return=minimal"};
    if(db.cle.startsWith("eyJ"))headers.Authorization="Bearer "+db.cle;
    try{const r=await fetch(db.url.replace(/\/$/,"")+"/rest/v1/preinscriptions",{method:"POST",headers,body:JSON.stringify(row),keepalive:true,signal:ctl.signal});
      return r.ok?"ok":r.status===409?"deja":"erreur"}catch(e){return "erreur"}finally{clearTimeout(t)}
  }
  const notes={off:"Le centre recevra votre demande seulement quand vous aurez appuyé sur « Envoyer » dans WhatsApp.",
    ok:"Votre demande de préinscription est enregistrée. Envoyez aussi le message WhatsApp pour être contacté(e) plus vite.",
    deja:"Une demande avec ce numéro a déjà été enregistrée aujourd’hui pour cette formation. Vous pouvez envoyer le message WhatsApp.",
    erreur:"L’enregistrement n’a pas fonctionné. Envoyez le message WhatsApp : c’est lui qui transmettra votre demande."};

  form.addEventListener("submit",async e=>{e.preventDefault();
    const bad=$$("input,select,textarea",sets[step]).filter(i=>!check(i));
    if(bad.length){bad[0].focus();return}
    if(step<2){go(step+1,true);return}
    const v=n=>f[n].value.trim(), wa=same.checked?v("telephone"):v("whatsapp");
    const message=["Bonjour, je souhaite effectuer une préinscription à une formation chez Chez Lena.","",
      `Nom : ${v("nom")}`,`Téléphone : ${v("telephone")}`,`WhatsApp : ${wa}`,`Formation souhaitée : ${v("formation")}`,`Niveau : ${v("niveau")}`,`Début souhaité : ${v("periode")}`,
      v("motivation")&&`Motivation : ${v("motivation")}`,v("complement")&&`Informations complémentaires : ${v("complement")}`,source&&`Découvert via : ${source}`,"",
      "Merci de me contacter pour la suite de mon inscription."].filter(x=>x!==false&&x!==undefined&&x!==null).join("\n").replace(/\n{3,}/g,"\n\n");
    const url=waUrl(message);
    // Champ piège rempli ou envoi trop rapide : probablement un robot, rien n'est enregistré
    const robot=f.site_web.value||Date.now()-opened<3000;
    const useDb=!!(C.supabase&&C.supabase.url&&C.supabase.cle)&&!robot;
    if(!useDb)el("a",{href:url,target:"_blank",rel:"noopener"}).click();
    next.disabled=true;if(useDb)next.textContent="Enregistrement…";
    const state=useDb?await save({nom:v("nom"),telephone:v("telephone"),whatsapp:wa,formation:v("formation"),niveau:v("niveau"),periode:v("periode"),
      motivation:v("motivation")||null,complement:v("complement")||null,source:source||null,consentement:true}):"off";
    track("SubmitForm",{content_name:v("formation")});
    $(".note",done).textContent=notes[state];
    const open=$(".send",done);open.href=url;open.onclick=()=>track("Contact");
    const copy=$(".copy",done);copy.onclick=async()=>{try{await navigator.clipboard.writeText(message);copy.textContent="Message copié"}catch(x){const t=$("textarea",done);t.hidden=false;t.value=message;t.select()}};
    sets.forEach(s=>s.hidden=true);$(".steps",form).hidden=true;$(".step-nav",form).hidden=true;done.hidden=false;done.focus();
    next.disabled=false;
    if(useDb)location.assign(url);
  });
  $(".again",done).onclick=()=>{done.hidden=true;$(".steps",form).hidden=false;$(".step-nav",form).hidden=false;go(2)};
  go(0);
}

/* Son : musique créée en direct, au premier toucher, coupable à tout moment */
const sb=$(".sound");
if(sb){let ac=null,out=null,on=false,loop=0,bar=0;
  const note=(n,at,d,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=440*2**((n-69)/12);
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.03);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g).connect(out);o.start(at);o.stop(at+d+.05)};
  const chords=[[57,61,64,68],[54,57,61,64],[50,54,57,61],[52,56,59,62]];
  const play=()=>{const c=chords[bar++%4],t=ac.currentTime+.05;note(c[0]-12,t,3.6,.09);[0,2,1,3,2,1,3,2].forEach((k,i)=>note(c[k]+12,t+i*.5,.8,i%2?.03:.055))};
  const set=v=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(v&&!ac){ac=new A();out=ac.createGain();out.gain.value=.6;out.connect(ac.destination)}
    on=v;clearInterval(loop);if(on){ac.resume();play();loop=setInterval(play,4000)}else if(ac)ac.suspend();
    sb.classList.toggle("on",on);sb.setAttribute("aria-pressed",on);$("b",sb).textContent=on?"Couper le son":"Activer le son"};
  sb.hidden=false;sb.onclick=()=>set(!on);
  const first=e=>{["click","touchend","keydown"].forEach(t=>removeEventListener(t,first,true));if(!on&&!sb.contains(e.target))set(true)};
  ["click","touchend","keydown"].forEach(t=>addEventListener(t,first,true));
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&on)set(false)});
}
})();
