/* INTERACCIONES. El contenido editable está en data.js. */
(() => {
  "use strict";
  const data = window.PORTFOLIO;
  const $ = (s, root = document) => root.querySelector(s);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const storage = {get(k){try{return localStorage.getItem(k);}catch{return null;}},set(k,v){try{localStorage.setItem(k,v);}catch{/* El sitio también funciona sin almacenamiento. */}}};
  const external = value => {try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}};
  const isDetail = location.pathname.endsWith("proyecto.html");
  const home = isDetail ? "index.html" : "";
  let statusTimer;
  function notify(message){const el=$("#status");el.textContent=message;el.classList.add("visible");clearTimeout(statusTimer);statusTimer=setTimeout(()=>el.classList.remove("visible"),5500);}
  $("#cabecera").className="site-header";
  $("#cabecera").innerHTML='<a class="wordmark" href="index.html" aria-label="Nathalie, inicio"><span class="brand-logo" role="img" aria-label="NaTha"></span></a><button class="menu-toggle" aria-expanded="false" aria-controls="nav">Menú</button><nav id="nav" class="nav" aria-label="Navegación principal">'+[["sobre-mi","Sobre mí"],["marca","Mi marca"],["herramientas","Herramientas"],["proyectos","Proyectos"],["contacto","Contacto"]].map(([id,title])=>'<a href="'+home+'#'+id+'">'+title+'</a>').join("")+'</nav><div class="controls"><button id="music" class="control" aria-label="Reproducir música" aria-pressed="false">♪ Música</button><input id="volume" class="volume" aria-label="Volumen de música" type="range" min="0" max="1" step=".05" value=".22"><button id="theme" class="control" aria-label="Activar modo oscuro" aria-pressed="false">◐ Tema</button><button id="motion" class="control" aria-label="Reducir movimiento" aria-pressed="false">≈ <span class="motion-label">Movimiento</span></button></div>';
  $("#pie").className="site-footer";
  $("#pie").innerHTML='<a class="wordmark" href="index.html"><span class="brand-logo" role="img" aria-label="NaTha"></span></a><span>© '+new Date().getFullYear()+' Nathalie Ramírez · Cochabamba, Bolivia</span><a href="#contenido">Volver arriba ↑</a>';


  const socialItems=[["instagram","Instagram · @nth_rmz"],["tiktok","TikTok · @htn_olv"],["behance","Behance · "+data.behanceName]];
  function renderSocialLinks(container){
    for(const [key,label] of socialItems){
      const url=external(data[key]);
      if(url){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label+" ↗";container.append(a);}
      else if(key==="behance"){const span=document.createElement("span");span.className="social-pending";span.textContent=label+" · enlace pendiente";container.append(span);}
    }
  }
  const footerSocial=document.createElement("nav");
  footerSocial.className="footer-social";footerSocial.setAttribute("aria-label","Mis redes sociales");
  renderSocialLinks(footerSocial);$("#pie").append(footerSocial);

  // Logos originales: azul en claro, blanco en oscuro. Texto provisional si falta el archivo.
  document.querySelectorAll(".brand-logo").forEach(box=>{
    box.innerHTML='<span class="logo-fallback">NaTha</span>';
    for(const variant of ["azul","blanco"]){
      const img=new Image();img.alt="";img.className="logo-"+variant;
      img.addEventListener("load",()=>box.classList.add("has-"+variant));
      img.addEventListener("error",()=>img.remove());
      box.append(img);img.src="assets/img/"+data.logos[variant];
    }
  });
  const menu=$(".menu-toggle"),nav=$("#nav");
  function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}
  menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
  nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu();});
  const theme=$("#theme");
  function applyTheme(dark){document.documentElement.dataset.theme=dark?"dark":"light";theme.setAttribute("aria-pressed",String(dark));theme.setAttribute("aria-label",dark?"Activar modo claro":"Activar modo oscuro");}
  applyTheme((storage.get("nath-theme")|| (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))==="dark");
  theme.addEventListener("click",()=>{const dark=document.documentElement.dataset.theme!=="dark";applyTheme(dark);storage.set("nath-theme",dark?"dark":"light");});
  const motion=$("#motion"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
  function applyMotion(off){document.documentElement.classList.toggle("no-motion",off);motion.setAttribute("aria-pressed",String(off));}
  applyMotion(reduced.matches||storage.get("nath-motion")==="off");
  motion.addEventListener("click",()=>{const off=!document.documentElement.classList.contains("no-motion");applyMotion(off);storage.set("nath-motion",off?"off":"on");});
  reduced.addEventListener("change",()=>applyMotion(reduced.matches||storage.get("nath-motion")==="off"));
  const halo=$("#cursor-halo");let frame=0,x=0,y=0;
  document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||reduced.matches||document.documentElement.classList.contains("no-motion"))return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(()=>{halo.style.left=x+"px";halo.style.top=y+"px";halo.style.opacity="1";frame=0;});},{passive:true});
  document.documentElement.addEventListener("pointerleave",()=>halo.style.opacity="0");
  // Música original incluida. Solo empieza después de hacer clic.
  const audio=new Audio();audio.preload="none";audio.loop=true;audio.volume=.22;
  const music=$("#music");
  function musicState(playing){music.textContent=playing?"Ⅱ Pausar":"♪ Música";music.setAttribute("aria-pressed",String(playing));music.setAttribute("aria-label",playing?"Pausar música":"Reproducir música");}
  audio.addEventListener("pause",()=>musicState(false));audio.addEventListener("play",()=>musicState(true));
  audio.addEventListener("error",()=>{musicState(false);notify("Añade "+data.music+" para activar la música.");});
  music.addEventListener("click",async()=>{if(!audio.paused){audio.pause();return;}if(!audio.getAttribute("src"))audio.src=data.music;try{await audio.play();}catch{musicState(false);notify("No se pudo reproducir. Añade "+data.music+" y vuelve a intentarlo.");}});
  $("#volume").addEventListener("input",e=>audio.volume=Number(e.target.value));
  document.addEventListener("play",e=>{if(e.target.tagName==="VIDEO")audio.pause();},true);
  // Si la imagen aún no existe, permanece el espacio con el nombre del archivo.
  function hydrateImages(root=document){root.querySelectorAll("[data-media]").forEach(box=>{
    const path=box.dataset.media,alt=box.dataset.alt||"Imagen del proyecto";
    const previewUrl=box===$("#actual .current-grid > [data-media]")?external(data.bakeryUrl):"";
    if(previewUrl){
      const frame=document.createElement("iframe");
      frame.title=alt;frame.src=previewUrl;frame.loading="lazy";
      box.classList.add("bakery-preview");box.replaceChildren(frame);
      return;
    }
    box.innerHTML='<div class="media-placeholder"><div class="placeholder-label"><span>ESPACIO PARA TU IMAGEN</span><code>'+esc(path.split("/").pop())+'</code></div></div>';
    const img=new Image();img.alt=alt;img.className="media-image";img.loading=box.classList.contains("portrait")?"eager":"lazy";img.decoding="async";
    img.addEventListener("load",()=>{box.classList.add("media-ready");if(!box.closest("a")){box.tabIndex=0;box.setAttribute("role","button");box.setAttribute("aria-label","Ampliar "+alt);}});img.addEventListener("error",()=>{box.classList.remove("media-ready");img.remove();});
    box.append(img);img.src=path;
  });}
  function media(file,alt,classes=""){return '<div class="'+classes+'" data-media="assets/img/'+esc(file)+'" data-alt="'+esc(alt)+'"></div>';}
  if(!isDetail){
    $("#tools-grid").innerHTML=data.tools.map(([icon,name,desc])=>'<article class="tool" tabindex="0"><img class="tool-icon" src="assets/icons/'+esc(icon)+'.svg" alt="" width="56" height="56"><span>'+esc(name)+'</span><small>'+esc(desc)+'</small></article>').join("");
    $("#projects-grid").innerHTML=data.projects.map((p,i)=>'<article class="project-card" data-category="'+esc(p.category)+'"><a href="proyecto.html?id='+encodeURIComponent(p.id)+'">'+media(p.image,p.title)+'<div class="card-info"><div><h3>'+esc(p.title)+'</h3><p>'+String(i+1).padStart(2,"0")+' / '+esc(p.category)+'</p></div><span class="card-arrow" aria-hidden="true">↗</span></div></a></article>').join("");
    const categories=["Todos",...new Set(data.projects.map(p=>p.category))];
    $("#filters").innerHTML=categories.map((c,i)=>'<button class="filter" aria-pressed="'+(i===0)+'" data-filter="'+esc(c)+'">'+esc(c)+'</button>').join("");
    $("#project-count").textContent=data.projects.length+" proyectos";
    $("#filters").addEventListener("click",e=>{const button=e.target.closest("[data-filter]");if(!button)return;let count=0;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));document.querySelectorAll(".project-card").forEach(card=>{card.hidden=button.dataset.filter!=="Todos"&&card.dataset.category!==button.dataset.filter;if(!card.hidden)count++;});$("#project-count").textContent=count+" proyecto"+(count===1?"":"s");});
    const bakery=external(data.bakeryUrl);
    if(bakery){$("#bakery-link").href=bakery;$("#bakery-link").target="_blank";$("#bakery-link").rel="noopener noreferrer";$("#bakery-link").hidden=false;$("#bakery-pending").hidden=true;}
    const contacts=$("#contact-links");
    if(data.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){const a=document.createElement("a");a.href="mailto:"+data.email;a.textContent=data.email+" ↗";contacts.append(a);}
    renderSocialLinks(contacts);
    if(!contacts.children.length)$("#contact-pending").textContent="Espacio reservado para mi correo y redes sociales.";
    document.querySelectorAll("[data-cv]").forEach(a=>{if(!data.cvReady)a.addEventListener("click",e=>{e.preventDefault();notify("Añade assets/docs/cv-nathalie.pdf y activa cvReady en js/data.js.");});});
  }else{
    const id=new URLSearchParams(location.search).get("id"),p=data.projects.find(p=>p.id===id),main=$("#contenido");
    if(!p){document.title="Proyecto no encontrado — Nathalie Ramírez";main.innerHTML='<h1>Proyecto no encontrado.</h1><p>Selecciona uno de los trabajos del portafolio.</p><a class="button" href="index.html#proyectos">Volver a proyectos</a>';}
    else{
      document.title=p.title+" — Nathalie Ramírez";document.querySelector('meta[name="description"]').content=p.summary;
      const index=data.projects.indexOf(p),previous=data.projects[(index-1+data.projects.length)%data.projects.length],next=data.projects[(index+1)%data.projects.length];
      main.innerHTML='<a class="back-link" href="index.html#proyectos">← Volver a proyectos</a><div class="project-intro"><span class="number">'+esc(p.category)+'</span><h1>'+esc(p.title)+'</h1><p>'+esc(p.summary)+'</p></div>'+media(p.image,p.title,"project-hero")+'<div class="project-meta"><div><small>Área</small>'+esc(p.category)+'</div><div><small>Mi rol</small>'+esc(p.role||"Por completar")+'</div><div><small>Técnica / medio</small>'+esc(p.tools)+'</div></div>'+[["El reto",p.challenge||"[Describe el objetivo, el público y el problema que buscaste resolver.]"],["Proceso creativo",p.process||"[Explica tu investigación, bocetos y decisiones de diseño.]"],["Resultado",p.result||"[Cuenta qué lograste, qué aprendiste y qué mejorarías.]"]].map(([title,text])=>'<section class="story-grid"><h2 style="font-size:30px">'+esc(title)+'</h2><p>'+esc(text)+'</p></section>').join("")+'<div class="project-gallery">'+(p.gallery||[p.id+"-proceso.jpg",p.id+"-resultado.jpg"]).map((file,i)=>media(file,p.title+" · imagen "+(i+1))).join("")+'</div>'+(p.video?'<section class="project-video"><h2 style="font-size:30px">Ver el proyecto</h2><div class="video-placeholder">ESPACIO PARA TU VIDEO<br><code>assets/video/'+esc(p.video)+'</code></div><video controls preload="metadata" hidden aria-label="'+esc(p.title)+'"></video></section>':"")+'<nav class="project-pagination" aria-label="Otros proyectos"><a href="proyecto.html?id='+encodeURIComponent(previous.id)+'">← '+esc(previous.title)+'</a><a href="proyecto.html?id='+encodeURIComponent(next.id)+'">'+esc(next.title)+' →</a></nav>';
      if(p.pdf){
        const section=document.createElement("section");section.className="project-pdf";
        const path="assets/docs/"+p.pdf;
        section.innerHTML='<h2>La revista completa</h2><p>Explora el diseño editorial, página a página.</p><div class="pdf-actions"><a class="button primary" href="'+esc(path)+'" target="_blank" rel="noopener noreferrer">Ver revista ↗</a><a class="button" href="'+esc(path)+'" download>Descargar PDF ↓</a></div><p class="small">Archivo: <code>'+esc(path)+'</code> · PDF completo disponible.</p>';
        main.insertBefore(section,$(".project-pagination",main));
      }
      if(p.video){const video=$("video",main),placeholder=$(".video-placeholder",main);video.addEventListener("loadedmetadata",()=>{video.hidden=false;placeholder.hidden=true;});video.addEventListener("error",()=>{video.hidden=true;placeholder.hidden=false;});video.src="assets/video/"+p.video;}
    }
  }
  hydrateImages();
})();
