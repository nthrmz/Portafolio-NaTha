/* Detalles de interacción NaTha. Sin dependencias externas. */
(() => {
  const $=s=>document.querySelector(s);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const motionOff=()=>reduced.matches||document.documentElement.classList.contains("no-motion");
  const progress=document.createElement("div");progress.className="scroll-progress";progress.setAttribute("aria-hidden","true");document.body.append(progress);
  let scrollFrame=0;
  function updateProgress(){const total=document.documentElement.scrollHeight-innerHeight;progress.style.width=(total>0?scrollY/total*100:0)+"%";scrollFrame=0;}
  addEventListener("scroll",()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateProgress);},{passive:true});
  addEventListener("resize",updateProgress);updateProgress();
  if("IntersectionObserver" in window){
    document.body.classList.add("has-reveal");
    const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}}),{threshold:.08});
    document.querySelectorAll(".section-heading,.about-grid,.identity-intro,.brand-grid,.brand-details,.tools-grid,.future-grid,.current-grid").forEach(el=>{el.classList.add("reveal");revealObserver.observe(el);});
    const navObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){document.querySelectorAll(".nav a").forEach(a=>{if(a.hash==="#"+entry.target.id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});}});},{rootMargin:"-15% 0px -65% 0px"});
    document.querySelectorAll("main>section[id]").forEach(s=>navObserver.observe(s));
  }
  document.querySelectorAll(".tool").forEach(card=>{
    let frame=0;
    card.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||motionOff())return;cancelAnimationFrame(frame);const rect=card.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;frame=requestAnimationFrame(()=>card.style.transform="perspective(700px) rotateX("+(-y*7)+"deg) rotateY("+(x*7)+"deg) translateY(-5px)");});
    card.addEventListener("pointerleave",()=>{cancelAnimationFrame(frame);card.style.transform="";});
  });
  document.addEventListener("pointerdown",e=>{if(motionOff()||e.pointerType!=="mouse"||document.querySelectorAll(".click-ring").length>6)return;const ring=document.createElement("span");ring.className="click-ring";ring.style.left=(e.clientX-8)+"px";ring.style.top=(e.clientY-8)+"px";ring.setAttribute("aria-hidden","true");document.body.append(ring);setTimeout(()=>ring.remove(),700);});
  const palette=$("#palette");
  if(palette){
    const colors=[["Azul marino","#18345D"],["Turquesa","#25BBD5"],["Amarillo","#FEC875"],["Rosa","#F285B6"],["Crema","#FCF5EA"]];
    colors.forEach(([name,color])=>{const b=document.createElement("button");b.className="swatch";b.style.setProperty("--swatch",color);b.setAttribute("aria-label","Copiar "+name+" "+color);b.title="Copiar "+color;const label=document.createElement("span");label.textContent=color;b.append(label);b.addEventListener("click",async()=>{let text;try{await navigator.clipboard.writeText(color);text=name+" copiado: "+color;}catch{text=name+": "+color+" (puedes copiar este código manualmente).";}const status=$("#status");status.textContent=text;status.classList.add("visible");setTimeout(()=>status.classList.remove("visible"),3500);});palette.append(b);});
  }
  // Vista ampliada: accesible con teclado, clic/tap y Escape.
  const dialog=document.createElement("dialog");dialog.className="lightbox";dialog.setAttribute("aria-label","Vista ampliada de imagen");
  dialog.innerHTML='<div class="lightbox-header"><p id="lightbox-caption"></p><button type="button">Cerrar ×</button></div><img alt="">';document.body.append(dialog);
  let lastFocused=null;
  function openImage(img){if(!img||!img.complete||!img.naturalWidth)return;lastFocused=document.activeElement;dialog.querySelector("img").src=img.src;dialog.querySelector("img").alt=img.alt;dialog.querySelector("p").textContent=img.alt;dialog.showModal();}
  dialog.querySelector("button").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{if(lastFocused instanceof HTMLElement)lastFocused.focus();});
  const sheet=$(".brand-sheet");if(sheet){sheet.tabIndex=0;sheet.setAttribute("role","button");sheet.setAttribute("aria-label","Ampliar lámina de identidad NaTha");}
  document.addEventListener("click",e=>{const box=e.target.closest(".media-ready[role=button],.brand-sheet");if(box)openImage(box.querySelector("img"));});
  document.addEventListener("keydown",e=>{const box=e.target.closest?.(".media-ready[role=button],.brand-sheet");if(box&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openImage(box.querySelector("img"));}});
})();

