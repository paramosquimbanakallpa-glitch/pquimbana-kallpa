
"use strict";
const TEL="593962733694", TELV="0962733694";
const WA=m=>"https://wa.me/"+TEL+"?text="+encodeURIComponent(m);
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"$"+(Math.round(n*100)/100).toLocaleString("en-US");
const nuevaTab=(el,url)=>{el.href=url;el.target="_blank";el.rel="noopener"};

/* ===== CONTENIDO EDITABLE (el equipo me pide cambios y se republica) ===== */
const CONFIG={
  pagoLink:"",            // enlace de pago en línea (PayPhone, etc.). Vacío = no se muestra el botón.
  fechas:[],              // {fecha:"2027-01-02", producto:"Full Day", salida:"Quito", nota:"Cupos limitados"}
  comentarios:[],         // {nombre:"…", salida:"Quito", texto:"…"} solo con permiso de la persona
  galeria:[
    ["img/laguna-alta.jpg","Laguna entre neblina vista desde lo alto"],
    ["img/valle-cuenca.jpg","Valle verde con ganado y neblina en la montaña"],
    ["img/laguna-cojines.jpg","Laguna con vegetación de almohadillas"],
    ["img/nubes-ladera.jpg","Nubes sobre la ladera del páramo"],
    ["img/mojon-caballos.jpg","Mojón de piedra y caballos con equipo de arriería"],
    ["img/casa-caminante.jpg","Caminante bajando hacia una casa en el valle"],
    ["img/poncho-valle.jpg","Visitante con poncho mirando el valle"],
    ["img/valle-neblina.jpg","Valle con neblina subiendo por la colina"],
    ["img/valle-verde.jpg","Valle verde con neblina"],
    ["img/paramo-vertical.jpg","Pajonal con frailejones al fondo"],
    ["img/laguna-ladera.jpg","Laguna junto a la ladera"],
    ["img/caminantes-valle.jpg","Caminantes sobre el pajonal con vista al valle"],
    ["img/flores-ladera.jpg","Ladera con flores amarillas"],
    ["img/ladera.jpg","Ladera del páramo"],
    ["img/cielo-arbustos.jpg","Cielo azul sobre arbustos de páramo"],
    ["img/pajonal.jpg","Pajonal y cielo de páramo"],
    ["img/laderas.jpg","Laderas con parches de pasto y bosque"],
    ["img/neblina-colina.jpg","Neblina sobre la colina"],
    ["img/vista-valle.jpg","Caminante con vista al valle"]
  ],
  videosReales:[
    ["vid/real2.mp4","img/poster_real2.jpg","Recorrido por el páramo"]
  ],
  videos:[
    ["vid/cierre.mp4","img/poster_cierre.jpg","Cierre: el páramo es vida"]
  ],
  aviso:"",              // mensaje destacado arriba de la página (clima, cupos, cambios)
  siteUrl:"",   // dirección pública para el QR; vacío = la dirección actual de la página
  faq:[
    ["¿Qué incluye el Full Day?","Guías de la zona, acceso a la propiedad, almuerzo e hidratación. El desayuno es una parada opcional que paga cada participante. Desde Quito el valor incluye el transporte de ida y vuelta."],
    ["¿Dónde queda y a qué altura?","En el sector Curiquingue, parroquia Marcos Espinel, Píllaro (Tungurahua), junto a la entrada de los Llanganates. El recorrido va entre 3.600 y 4.200 metros sobre el nivel del mar."],
    ["¿Qué pasa si llueve?","El páramo cambia rápido. Salimos temprano, llevamos una ruta alterna y el guía decide si seguimos, acortamos o reprogramamos. Te confirmamos 24 horas antes."],
    ["¿Pueden ir niños, adultos mayores o personas con discapacidad?","Sí, con aviso al reservar para elegir un ritmo y una ruta adecuados. Si hay problemas cardíacos o respiratorios, consúltalo antes con tu médico."],
    ["¿Cómo reservo y pago?","Llenas el formulario, recibes un código y lo envías por WhatsApp. El asesor confirma fecha y cupo, te indica el abono y los datos de pago por el chat."],
    ["¿Cómo me preparo para la altura?","Hidrátate, sube con calma y avisa a tu guía si sientes dolor de cabeza o náuseas. Lleva ropa por capas porque el frío y el viento cambian en minutos."]
  ]
};
const CLIMA={consulta:"16 dic 2026, 20:13",dias:[
  ["2026-12-16",12.9,8.1,45,19,"Llovizna"],["2026-12-17",12.6,8.2,40,21,"Nublado"],["2026-12-18",12.9,8.2,25,19,"Nublado"],["2026-12-19",11.9,8.1,30,24,"Llovizna"],
  ["2026-12-20",10.1,7.9,15,23,"Nublado"],["2026-12-21",10.2,7.9,20,26,"Nublado"],["2026-12-22",10.4,7.1,15,21,"Nublado"],["2026-12-23",11.8,7.2,15,23,"Nublado"]]};
const PROD={
  fd:{n:"Full Day · Lagunas Aluleo y Angascocha",s:{Quito:{p:65,h:"06:00"},Ambato:{p:45,h:"06:30"},"Píllaro":{p:25,h:"07:30"}}},
  fc:{n:"Full Camping · Aluleo (2 días)",s:{Quito:{p:null,h:"09:30, Parque La Carolina"}}},
  ar:{n:"Arriería vivencial",s:{"Píllaro":{p:null,h:"a coordinar"},Quito:{p:null,h:"a coordinar"},Ambato:{p:null,h:"a coordinar"}}}
};

/* ===== Sitio público ===== */
$("waTop").href=WA("Hola, quiero información de Páramos Quimbana-Kallpa.");
(function countdown(){
  const t=new Date("2026-12-28T00:00:00-05:00"),h=new Date(),d=Math.ceil((t-h)/864e5);
  $("countdown").textContent=d>0?`Temporada de fin de año: faltan ${d} días (28 dic al 10 ene).`:"Temporada de fin de año abierta hasta el 10 de enero.";
})();
$("rProd").innerHTML=Object.entries(PROD).map(([k,v])=>`<option value="${k}">${esc(v.n)}</option>`).join("");
function actualizarOrigenes(){
  const p=PROD[$("rProd").value];$("rOri").innerHTML=Object.keys(p.s).map(o=>`<option>${esc(o)}</option>`).join("");calc();
}
function calc(){
  const p=PROD[$("rProd").value],o=p.s[$("rOri").value]||{},n=Math.max(1,+$("rPax").value||1);
  if(o.p!=null){$("rTot").textContent=money(o.p*n);$("rNota").textContent=`${n} × ${money(o.p)} · salida ${o.h}. Valor estimado; el asesor confirma.`}
  else{$("rTot").textContent="A cotizar";$("rNota").textContent=`Salida ${o.h||"a coordinar"}. El valor depende del tamaño del grupo y la fecha.`}
}
["rProd"].forEach(i=>$(i).addEventListener("change",actualizarOrigenes));
["rOri","rPax"].forEach(i=>$(i).addEventListener("input",calc));
document.querySelectorAll("[data-pick]").forEach(a=>a.addEventListener("click",()=>{$("rProd").value=a.dataset.pick;actualizarOrigenes()}));
actualizarOrigenes();
const hoy=new Date();$("rFecha").min=hoy.toISOString().slice(0,10);
function codigo(){const d=new Date(),y=String(d.getFullYear()).slice(2),m=String(d.getMonth()+1).padStart(2,"0"),dd=String(d.getDate()).padStart(2,"0");return `QK-${y}${m}${dd}-${Math.random().toString(36).slice(2,6).toUpperCase()}`}
$("fReserva").addEventListener("submit",e=>{
  e.preventDefault();
  const p=PROD[$("rProd").value],o=p.s[$("rOri").value]||{},n=Math.max(1,+$("rPax").value||1),cod=codigo();
  const msg=["RESERVA QUIMBANA-KALLPA",`Código: ${cod}`,`Nombre: ${$("rNom").value.trim()}`,`Teléfono: ${$("rTel").value.trim()||"(escribo desde este número)"}`,`Experiencia: ${p.n}`,`Salida: ${$("rOri").value}`,`Fecha: ${$("rFecha").value||"por definir"}`,`Personas: ${n}`,`Total estimado: ${o.p!=null?money(o.p*n):"a cotizar"}`,`Notas: ${$("rNot").value.trim()||"ninguna"}`].join("\n");
  try{localStorage.setItem("qk_cod",cod)}catch(_){}
  $("pCod").value=cod;
  window.open(WA(msg),"_blank","noopener");
});
try{const c=localStorage.getItem("qk_cod");if(c)$("pCod").value=c}catch(_){}
$("bComp").addEventListener("click",()=>{window.open(WA(`Hola, envío mi comprobante de pago. Código de reserva: ${$("pCod").value.trim()||"(sin código)"}. Adjunto la foto del comprobante.`),"_blank","noopener")});
function pintar(C){
if(C.pagoLink&&/^https:\/\//.test(C.pagoLink)){$("pagoLinkBox").hidden=false;$("pagoLink").href=C.pagoLink}
$("fechas").innerHTML=C.fechas.length?`<div class="tablewrap"><table><tr><th>Fecha</th><th>Experiencia</th><th>Salida</th><th>Nota</th></tr>${C.fechas.map(f=>`<tr><td>${esc(f.fecha)}</td><td>${esc(f.producto)}</td><td>${esc(f.salida)}</td><td>${esc(f.nota||"")}</td></tr>`).join("")}</table></div>`:`<p style="margin:0;color:#c9d3c8">Estamos armando las salidas de la temporada del 28 de diciembre al 10 de enero. Escríbenos tu fecha y ciudad de salida y te confirmamos.</p><p style="margin-top:14px"><a class="btn sm" href="${WA("Hola, quiero saber las fechas de salida de la temporada de fin de año.")}" target="_blank" rel="noopener">Preguntar fechas</a></p>`;
$("gal").innerHTML=C.galeria.map(([s,a])=>`<button type="button" data-src="${esc(s)}" data-alt="${esc(a)}" aria-label="Ampliar: ${esc(a)}"><img src="${esc(s)}" alt="${esc(a)}" loading="lazy"></button>`).join("");
const vfig=([s,p,t])=>`<figure><video controls preload="${p?"none":"metadata"}" playsinline ${p?`poster="${esc(p)}"`:""}><source src="${esc(s)}" type="video/mp4"></video><figcaption>${esc(t)}</figcaption></figure>`;
$("vidsReal").innerHTML=C.videosReales.map(vfig).join("");
$("vids").innerHTML=C.videos.map(vfig).join("");
$("faq").innerHTML=C.faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
$("coms").innerHTML=C.comentarios.length?`<div class="cards">${C.comentarios.map(c=>`<div class="panel"><p style="margin:0 0 12px">“${esc(c.texto)}”</p><b style="font-family:var(--head);font-size:14px">${esc(c.nombre)}</b><span class="note"> · salida desde ${esc(c.salida)}</span></div>`).join("")}</div>`:`<div class="empty">Aún no publicamos comentarios. Si ya viviste el páramo con nosotros, escribe el primero abajo.</div>`;
  $("aviso").hidden=!C.aviso;$("aviso").textContent=C.aviso?("Aviso del equipo: "+C.aviso):"";
  pintarQR(C);
}
const mergeCfg=(b,x)=>Object.assign({},b,{
  aviso:x.aviso!=null?x.aviso:b.aviso,pagoLink:x.pagoLink||b.pagoLink,siteUrl:x.siteUrl||b.siteUrl,
  fechas:b.fechas.concat(x.fechas||[]),comentarios:b.comentarios.concat(x.comentarios||[]),
  galeria:b.galeria.concat((x.galeria||[]).map(g=>[g.url,g.alt||""])),
  videosReales:b.videosReales.concat((x.videos||[]).map(v=>[v.url,v.poster||"",v.titulo||""])),
  faq:b.faq.concat((x.faq||[]).map(f=>[f.q,f.a]))});
let CONTENT={};
$("gal").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("lbImg").src=b.dataset.src;$("lbImg").alt=b.dataset.alt;$("lb").showModal()});
$("lb").addEventListener("click",e=>{if(e.target===$("lb")||e.target===$("lbImg"))$("lb").close()});
$("fPregunta").addEventListener("submit",e=>{e.preventDefault();window.open(WA(`PREGUNTA QUIMBANA-KALLPA\nNombre: ${$("qNom").value.trim()||"visitante"}\nPregunta: ${$("qTxt").value.trim()}`),"_blank","noopener")});
const qrObj=t=>{const q=qrcode(0,"M");q.addData(t);q.make();return q};
const qrSvg=t=>{const q=qrObj(t);const n=q.getModuleCount(),m=4,c=6;let d="";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))d+=`M${k+m},${r+m}h1v1h-1z`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+2*m} ${n+2*m}" role="img" aria-label="Código QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0f2a22" shape-rendering="crispEdges"/></svg>`};
const qrPng=(t,nombre)=>{const q=qrObj(t),n=q.getModuleCount(),m=4,sc=10,z=(n+2*m)*sc,c=document.createElement("canvas");c.width=c.height=z;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,z,z);x.fillStyle="#0f2a22";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*sc,(r+m)*sc,sc,sc);
  c.toBlob(b=>{if(!b)return;const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=nombre;document.body.append(a);a.click();a.remove()})};
let QRURL="",QRWA=WA("Hola, vi el QR de Páramos Quimbana-Kallpa y quiero información de las opciones.");
function pintarQR(C){
  const base=C.siteUrl||(/^https?:/.test(location.protocol)?location.href.split("#")[0]:"");
  QRURL=base?base+"#experiencias":QRWA;
  $("qrOpc").innerHTML=qrSvg(QRURL);$("qrUrl").textContent=base?QRURL:"Sin dirección pública: el QR abre WhatsApp.";
  $("qrWa").innerHTML=qrSvg(QRWA);
}
$("qrCopiar").addEventListener("click",()=>{const b=$("qrCopiar");(navigator.clipboard?navigator.clipboard.writeText(QRURL):Promise.reject()).then(()=>{b.textContent="Enlace copiado"},()=>{b.textContent="Selecciona el enlace de arriba"});setTimeout(()=>b.textContent="Copiar enlace",2500)});
$("qrBajar1").addEventListener("click",()=>qrPng(QRURL,"QR-opciones-quimbana-kallpa.png"));
$("qrBajar2").addEventListener("click",()=>qrPng(QRWA,"QR-whatsapp-quimbana-kallpa.png"));
const DIAS=["dom","lun","mar","mié","jue","vie","sáb"];
const WC=c=>c===0?"Despejado":c<=3?"Parcial":c<=48?"Neblina":c<=57?"Llovizna":c<=67?"Lluvia":c<=82?"Chubascos":"Tormenta";
function pintarClima(dias,nota){
  $("pron").innerHTML=dias.map(([f,hi,lo,pp,g,c])=>{const d=new Date(f+"T12:00:00");return `<div><b>${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}</b><div class="t">${Math.round(hi)}°</div><span class="m">mín ${Math.round(lo)}° · ${esc(c)}</span><br><span class="m">Lluvia ${pp}% · ráfaga ${Math.round(g)} km/h</span></div>`}).join("");
  $("pronNota").textContent=nota;
}
pintarClima(CLIMA.dias,"Última consulta: "+CLIMA.consulta+". Pronóstico general del sector; confirmamos de nuevo 48 y 24 horas antes de tu salida.");
$("bClima").addEventListener("click",async()=>{
  const b=$("bClima");b.disabled=true;b.textContent="Consultando…";
  try{
    const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude=-1.15&longitude=-78.4&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max,weather_code&timezone=America%2FGuayaquil&forecast_days=16");
    if(!r.ok)throw 0;const j=await r.json(),d=j.daily;
    pintarClima(d.time.map((t,i)=>[t,d.temperature_2m_max[i],d.temperature_2m_min[i],d.precipitation_probability_max[i],d.wind_gusts_10m_max[i],WC(d.weather_code[i])]),"Actualizado ahora con Open-Meteo (servicio externo), 16 días.");
  }catch(e){$("pronNota").textContent="Desde aquí no se pudo consultar el pronóstico en vivo. Usa el enlace “Ver pronóstico en vivo”."}
  b.disabled=false;b.textContent="Actualizar ahora";
});
pintar(CONFIG);
$("fComentario").addEventListener("submit",e=>{e.preventDefault();window.open(WA(`COMENTARIO QUIMBANA-KALLPA\nNombre: ${$("cNom").value.trim()||"visitante"}\nSalida: ${$("cSal").value}\nComentario: ${$("cTxt").value.trim()}\n¿Autorizo publicarlo en el sitio? Sí`),"_blank","noopener")});
