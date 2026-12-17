
/* ===== Panel privado del equipo: se abre con clave (o si quien abre la página es editor/propietario) ===== */
/* ===== Clave del panel (solo guarda la huella cifrada, nunca la clave) ===== */
const CLAVE={sal:"qk-kallpa-2026",it:150000,huella:"592ff3365e59b016fd82f32014c1e73e9b4ec385dbb635bdc1c3068dacb66a42"};
async function derivar(p){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveBits"]);const b=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(CLAVE.sal),iterations:CLAVE.it,hash:"SHA-256"},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function claveModal(ok){
  if(document.getElementById("qkClave"))return;
  const d=document.createElement("div");d.id="qkClave";
  d.style.cssText="position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(6,19,15,.82);padding:16px";
  d.innerHTML='<form style="background:var(--surface);color:var(--fg);border-radius:16px;padding:24px;max-width:360px;width:100%;box-shadow:0 20px 60px #0008" autocomplete="off"><h3 style="font-family:var(--head);font-size:22px;margin:0 0 6px">Zona del equipo</h3><p style="margin:0 0 14px;color:var(--muted);font-size:15px">Escribe la clave para administrar la página.</p><label style="display:block;font-size:14px;margin-bottom:6px" for="qkPw">Clave</label><input id="qkPw" type="password" autocomplete="current-password" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:var(--bg);color:var(--fg);box-sizing:border-box"><p id="qkMsg" role="alert" style="min-height:20px;margin:8px 0;color:#b3261e;font-size:14px"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" id="qkNo" class="btn ghost sm" style="color:var(--fg)">Cancelar</button><button type="submit" class="btn sm">Entrar</button></div></form>';
  document.body.appendChild(d);
  const pw=d.querySelector("#qkPw"),msg=d.querySelector("#qkMsg");pw.focus();
  const cerrar=()=>{d.remove();if(location.hash==="#panel")history.replaceState(null,"",location.pathname+location.search)};
  d.querySelector("#qkNo").onclick=cerrar;
  d.addEventListener("keydown",e=>{if(e.key==="Escape")cerrar()});
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();
    let t={n:0,hasta:0};try{t=JSON.parse(localStorage.getItem("qk_try")||"{}")}catch(x){}
    if(t.hasta&&Date.now()<t.hasta){msg.textContent="Demasiados intentos. Espera unos minutos.";return}
    try{
      if(await derivar(pw.value)===CLAVE.huella){try{localStorage.removeItem("qk_try")}catch(x){}ok();return}
    }catch(x){msg.textContent="Este navegador no permite verificar la clave aquí.";return}
    t.n=(t.n||0)+1;if(t.n>=5){t={n:0,hasta:Date.now()+5*60000};msg.textContent="Demasiados intentos. Espera 5 minutos."}else msg.textContent="Clave incorrecta.";
    try{localStorage.setItem("qk_try",JSON.stringify(t))}catch(x){}pw.value=""};
}
function LocalDb(){
  const K="qk_db_",subs={};
  const read=n=>{try{return JSON.parse(localStorage.getItem(K+n)||"{}")}catch(e){return{}}};
  const write=(n,o)=>{try{localStorage.setItem(K+n,JSON.stringify(o))}catch(e){}(subs[n]||[]).forEach(f=>f())};
  const nid=()=>"d"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const snap=n=>({docs:Object.entries(read(n)).map(([id,d])=>({id,data:()=>d}))});
  return{collection:n=>({
    onSnapshot(cb){(subs[n]=subs[n]||[]).push(()=>cb(snap(n)));cb(snap(n));return()=>{}},
    doc(id){id=id||nid();return{
      async set(d){const o=read(n);o[id]=d;write(n,o)},
      async update(d){const o=read(n);o[id]=Object.assign({},o[id]||{},d);write(n,o)},
      async delete(){const o=read(n);delete o[id];write(n,o)}}},
    async add(d){const o=read(n);o[nid()]=d;write(n,o)}})};
}
(async()=>{
  const user=await window.claude?.use?.("user");
  const esOwner=user?((await user.isOwner())||(await user.canEdit())):false;
  const dbAny=window.claude?.use?await window.claude.use("db"):null;
  const aplicar=snap=>{const d=snap.docs.find(x=>x.id==="content");CONTENT=d?d.data():{};pintar(mergeCfg(CONFIG,CONTENT));if(window.__qkRender)window.__qkRender()};
  if(dbAny)dbAny.collection("site").onSnapshot(aplicar,()=>{});
  let db=esOwner?dbAny:null;
  const enLinea=!!db;
  const okSes=()=>{try{return sessionStorage.getItem("qk_ok")==="1"}catch(e){return false}};
  const permitido=esOwner||okSes();
  $("fab").hidden=false;
  const pedir=()=>claveModal(()=>{try{sessionStorage.setItem("qk_ok","1")}catch(e){}location.hash="#panel";location.reload()});
  [$("fab"),$("lnkEquipo")].forEach(a=>a&&a.addEventListener("click",e=>{if(!permitido){e.preventDefault();pedir()}}));
  if(!permitido){if(location.hash==="#panel")pedir();window.addEventListener("hashchange",()=>{if(location.hash==="#panel")pedir()});return}
  if(!esOwner&&location.hash!=="#panel"){window.addEventListener("hashchange",()=>{if(location.hash==="#panel")location.reload()});return}
  if(!db){db=LocalDb();db.collection("site").onSnapshot(aplicar)}
  const assets=(enLinea&&window.claude?.use)?await window.claude.use("assets"):null;
  $("panel").hidden=false;$("navPanel").hidden=false;$("fab").hidden=false;
  $("pSalir").onclick=()=>{try{sessionStorage.removeItem("qk_ok")}catch(e){}history.replaceState(null,"",location.pathname+location.search);location.reload()};
  if(!enLinea)$("pLocal").hidden=false;

  const ESTADOS=["Nuevo","Interesado","Cotizado","Reservado","Pagado","Viajó","Perdido"];
  const RES_EST=["Pendiente","Abonada","Pagada","Cancelada"];
  const OR=["Quito","Ambato","Píllaro"];
  const S={contacts:[],reservas:[],preguntas:[],posts:{}};
  let tab="resumen",filtro="";
  const col=n=>db.collection(n);
  const norm=t=>{let d=String(t||"").replace(/\D/g,"");if(d.startsWith("593"))d="0"+d.slice(3);return d};
  const waTo=(tel,m)=>"https://wa.me/"+(norm(tel).replace(/^0/,"593"))+"?text="+encodeURIComponent(m);
  const hoyISO=()=>new Date().toISOString().slice(0,10);
  const flash=m=>{$("pEstado").textContent=m;setTimeout(()=>{if($("pEstado"))$("pEstado").textContent=""},3500)};

  const sus=(n,fn)=>col(n).onSnapshot(s=>{fn(s);setTimeout(render,0)},e=>{$("pBody").innerHTML=`<p class="note">No se pudieron leer los datos (${esc(e.code||"error")}).</p>`});
  sus("contacts",s=>S.contacts=s.docs.map(d=>({id:d.id,...d.data()})));
  sus("reservas",s=>S.reservas=s.docs.map(d=>({id:d.id,...d.data()})));
  sus("preguntas",s=>S.preguntas=s.docs.map(d=>({id:d.id,...d.data()})));
  sus("posts",s=>{S.posts={};s.docs.forEach(d=>S.posts[d.id]=d.data())});

  const TABS=[["resumen","Resumen"],["contenido","Contenido de la página"],["contactos","Contactos"],["reservas","Reservas"],["preguntas","Preguntas"],["redes","Redes y horarios"]];
  $("ptabs").innerHTML=TABS.map(([k,l])=>`<button role="tab" data-t="${k}" aria-selected="${k===tab}">${l}</button>`).join("");
  $("ptabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tab=b.dataset.t;$("ptabs").querySelectorAll("button").forEach(x=>x.setAttribute("aria-selected",x.dataset.t===tab));render()});

  /* motor de ayuda: lee mensajes de WhatsApp y crea contacto + reserva */
  const campo=(t,k)=>{const m=new RegExp("^\\s*"+k+":\\s*(.+)$","im").exec(t);return m?m[1].trim():""};
  async function importar(texto,telManual){
    const cod=campo(texto,"Código"),nom=campo(texto,"Nombre"),telCampo=campo(texto,"Teléfono"),pre=campo(texto,"Pregunta");
    const phones=(texto.match(/(?:\+?593|0)9\d{8}/g)||[]).map(norm);
    const tel=norm(telManual)||norm(telCampo)||phones[0]||"";
    const ya=tel&&S.contacts.find(c=>norm(c.tel)===tel);
    const base={nombre:nom||ya?.nombre||"Sin nombre",tel,ciudad:ya?.ciudad||"",salida:campo(texto,"Salida")||ya?.salida||"",interes:campo(texto,"Experiencia")||ya?.interes||"",fuente:"Sitio web · WhatsApp",estado:cod?"Reservado":(ya?.estado||"Nuevo"),notas:[ya?.notas,campo(texto,"Notas"),pre&&("Pregunta: "+pre)].filter(Boolean).join(" | "),ultimo:new Date().toISOString(),creado:ya?.creado||new Date().toISOString()};
    const ref=tel?col("contacts").doc("c"+tel):col("contacts").doc();
    await ref.set(base);
    if(pre)await col("preguntas").add({texto:pre,nombre:base.nombre,tel,respondida:false,creado:new Date().toISOString()});
    if(cod){const pax=+campo(texto,"Personas")||1,tot=+(campo(texto,"Total estimado").replace(/[^\d.]/g,""))||0;
      await col("reservas").doc(cod).set({codigo:cod,nombre:base.nombre,tel,producto:campo(texto,"Experiencia"),salida:campo(texto,"Salida"),fecha:campo(texto,"Fecha"),personas:pax,total:tot,abono:0,estado:"Pendiente",creado:new Date().toISOString()})}
    flash(cod?`Reserva ${cod} y contacto guardados.`:(pre?"Pregunta y contacto guardados.":"Contacto guardado."));
  }

  const csvCell=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const csv=()=>["Nombre,Teléfono,Ciudad,Salida,Interés,Fuente,Estado,Notas"].concat(S.contacts.map(c=>[c.nombre,c.tel,c.ciudad,c.salida,c.interes,c.fuente,c.estado,c.notas].map(csvCell).join(","))).join("\n");
  async function salvar(nombre,texto){let ok=false;try{await navigator.clipboard.writeText(texto);ok=true}catch(_){}
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([texto],{type:"text/plain"}));a.download=nombre;document.body.append(a);a.click();a.remove()}catch(_){}
    flash(ok?"Copiado al portapapeles.":"Descarga iniciada.")}
  const respaldoHTML=`<div class="panel" style="margin-top:22px"><h3 style="font-size:18px;margin-bottom:8px">Respaldo</h3><p class="note">Copia tus contactos para Excel o guarda una copia completa. Para restaurar, pega la copia completa y pulsa Restaurar.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><button class="btn sm" id="bCsv">Copiar contactos (CSV)</button><button class="btn sm" id="bJson">Copiar respaldo completo</button></div><label>Restaurar respaldo<textarea id="bRes" rows="3"></textarea></label><button class="btn sm ghost" style="color:var(--fg)" id="bRestore">Restaurar</button></div>`;
  const SEG={Nuevo:n=>`Hola ${n}, gracias por escribir a Páramos Quimbana-Kallpa. ¿Para qué fecha y desde qué ciudad (Quito, Ambato o Píllaro) quieres tu salida?`,
    Interesado:n=>`Hola ${n}, te escribo de Quimbana-Kallpa. ¿Pudiste revisar las experiencias? Aún tenemos cupos para la temporada. ¿Te armo una reserva?`,
    Cotizado:n=>`Hola ${n}, ¿cómo vas con la cotización? Puedo apartar tu cupo hoy con un abono. ¿Te envío los datos?`,
    Reservado:n=>`Hola ${n}, tu reserva está registrada. Te comparto los datos de pago del abono para confirmar tu cupo.`,
    Pagado:n=>`Hola ${n}, te esperamos. Recuerda: impermeable, capas térmicas, botas, protector solar, agua y una muda seca. Te confirmo el clima 24 horas antes.`,
    "Viajó":n=>`Hola ${n}, gracias por vivir el páramo con nosotros. ¿Nos cuentas cómo te fue y si autorizas publicar tu comentario? Te ayudamos a volver con un descuento para tu grupo.`,
    Perdido:n=>`Hola ${n}, ¿sigue en pie tu idea de visitar el páramo? Tenemos nuevas fechas si te interesa.`};

  const POSTS=[
   ["2026-12-17","10:00","Instagram","Reel (video vertical)","Se abre la temporada en el páramo.\nDel 28 de diciembre al 10 de enero: caminatas y acampadas en Quimbana-Kallpa, Píllaro.\nSalidas desde Quito, Ambato y Píllaro. Escríbenos al 0962733694.\n#PuertaALosLlanganates #QuimbanaKallpa #Ecuador"],
   ["2026-12-18","10:00","Instagram","Carrusel de 3 láminas","Tres puntos de salida, un mismo páramo.\nQuito 06:00 · $65\nAmbato 06:30 · $45\nPíllaro 07:30 · $25\nFull Day con guías, acceso, almuerzo e hidratación. Reserva por WhatsApp 0962733694."],
   ["2026-12-18","19:00","Facebook","Reel","Ven al páramo que cuida el agua. Salidas desde Quito, Ambato y Píllaro. Reserva por WhatsApp 0962733694."],
   ["2026-12-21","18:00","TikTok","Video corto (cierre)","El páramo es vida.\nAgua, neblina y silencio a 4.000 metros. Reserva tu salida.\n#paramo #ecuador #llanganates #senderismo"],
   ["2026-12-23","10:00","Instagram","Carrusel + historia","Qué llevar al páramo:\n1. Impermeable\n2. Capas térmicas\n3. Botas con agarre\n4. Protector solar\n5. Agua y una muda seca\nTe confirmamos el clima 24 horas antes."],
   ["2026-12-25","10:00","Instagram","Foto de la laguna","Esta Navidad, regálate un día entre nubes. Lagunas Aluleo y Angascocha, Píllaro."],
   ["2026-12-28","18:00","TikTok","Video corto","Parte del páramo de hoy: [pega aquí el pronóstico real]. Salimos temprano y cuidamos al grupo. Escríbenos."],
   ["2026-12-30","10:00","Instagram","Reel","Último fin de año con cupos: empieza el año en el páramo. Full Day y Full Camping. 0962733694."],
   ["2026-12-31","10:00","Instagram","Historia + foto","Cerramos el año agradeciendo al páramo. El 2027 empieza con una caminata entre lagunas."],
   ["2027-01-02","19:00","Facebook","Reel","Sale desde Quito a las 06:00. Transporte, guías, almuerzo e hidratación por $65."],
   ["2027-01-04","18:00","TikTok","Video vertical","El sombrero con orejas de oso te espera. Quimbana-Kallpa, Píllaro."],
   ["2027-01-06","10:00","Instagram","Carrusel","Preguntas que nos hacen: ¿llueve?, ¿hace frío?, ¿puedo ir con niños? Respuestas en nuestro sitio."],
   ["2027-01-08","10:00","Instagram","Reel","¿Vives en Píllaro? El Full Day sale a las 07:30 y cuesta $25. Reserva por WhatsApp."],
   ["2027-01-09","19:00","Facebook","Foto + recordatorio","Últimos cupos de la temporada. Escríbenos hoy al 0962733694."]
  ];

  function render(){
    const el=$("pBody");if(!el)return;
    if(tab==="resumen"){
      const cnt=e=>S.contacts.filter(c=>c.estado===e).length;
      const cobr=S.reservas.reduce((a,r)=>a+(+r.abono||0),0),tot=S.reservas.filter(r=>r.estado!=="Cancelada").reduce((a,r)=>a+(+r.total||0),0);
      const pend=S.posts,hoyP=POSTS.filter(p=>p[0]===hoyISO()&&!(pend[p[0]+p[1]+p[2]]?.hecho));
      el.innerHTML=`<p class="note" id="pEstado"></p><div class="kpis"><div><b>${S.contacts.length}</b><span>contactos</span></div>${["Interesado","Cotizado","Reservado","Pagado"].map(e=>`<div><b>${cnt(e)}</b><span>${e}</span></div>`).join("")}<div><b>${money(tot)}</b><span>reservas (total)</span></div><div><b>${money(cobr)}</b><span>abonado</span></div></div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:10px">Pega aquí un mensaje de WhatsApp</h3><p class="note">Copia el mensaje de una reserva, pregunta o comentario que llegó del sitio. Se crea el contacto y la reserva sin teclear nada.</p>
      <label>Mensaje<textarea id="iTxt" rows="5"></textarea></label><label>Teléfono (si el mensaje no lo trae)<input id="iTel" placeholder="09xxxxxxxx"></label><button class="btn sm" id="iGo">Guardar en el directorio</button></div>
      <h3 style="font-size:18px;margin:26px 0 10px">Para publicar hoy</h3>${hoyP.length?hoyP.map(p=>`<div class="post"><div class="meta"><b>${p[1]}</b> ${p[2]} · ${p[3]}</div><p>${esc(p[4])}</p></div>`).join(""):'<p class="note">Nada programado para hoy. Mira la pestaña Redes y horarios.</p>'}${respaldoHTML}`;
      $("bCsv").onclick=()=>salvar("contactos-quimbana-kallpa.csv",csv());
      $("bJson").onclick=()=>salvar("respaldo-quimbana-kallpa.json",JSON.stringify({contacts:S.contacts,reservas:S.reservas,preguntas:S.preguntas,posts:S.posts}));
      $("bRestore").onclick=async()=>{try{const d=JSON.parse($("bRes").value);for(const n of ["contacts","reservas","preguntas"])for(const r of(d[n]||[])){const {id,...rest}=r;await col(n).doc(id).set(rest)}for(const [id,v] of Object.entries(d.posts||{}))await col("posts").doc(id).set(v);flash("Respaldo restaurado.")}catch(e){flash("No se pudo restaurar: revisa que pegaste la copia completa.")}};
      $("iGo").onclick=async()=>{const t=$("iTxt").value.trim();if(!t)return;try{await importar(t,$("iTel").value);$("iTxt").value=""}catch(e){flash("No se pudo guardar: "+(e.code||e.message))}};
    }
    if(tab==="contactos"){
      const L=S.contacts.filter(c=>!filtro||c.estado===filtro).sort((a,b)=>(b.ultimo||"")>(a.ultimo||"")?1:-1);
      el.innerHTML=`<p class="note" id="pEstado"></p><div class="panel" style="margin-bottom:18px"><h3 style="font-size:18px;margin-bottom:10px">Nuevo contacto</h3>
      <div class="grid3"><label>Nombre<input id="cN"></label><label>WhatsApp<input id="cT" type="tel"></label><label>Ciudad<input id="cC"></label>
      <label>Sale desde<select id="cS">${OR.map(o=>`<option>${o}</option>`).join("")}</select></label><label>Interés<select id="cI"><option>Full Day</option><option>Full Camping</option><option>Arriería</option></select></label>
      <label>Cómo llegó<select id="cF"><option>Instagram</option><option>Facebook</option><option>TikTok</option><option>WhatsApp</option><option>Recomendación</option><option>Afiche</option></select></label></div>
      <label>Notas<input id="cNo"></label><button class="btn sm" id="cGo">Guardar contacto</button></div>
      <label style="max-width:240px">Filtrar por estado<select id="cFil"><option value="">Todos</option>${ESTADOS.map(e=>`<option ${e===filtro?"selected":""}>${e}</option>`).join("")}</select></label>
      <div class="tablewrap"><table class="mini"><tr><th>Contacto</th><th>Salida · interés</th><th>Estado</th><th>Seguimiento</th></tr>
      ${L.length?L.map(c=>`<tr><td><b>${esc(c.nombre)}</b><br>${esc(c.tel||"sin teléfono")}<br><span class="note">${esc(c.fuente||"")}${c.notas?" · "+esc(c.notas):""}</span></td><td>${esc(c.salida||"")}<br>${esc(c.interes||"")}</td>
      <td><select data-est="${esc(c.id)}">${ESTADOS.map(e=>`<option ${e===c.estado?"selected":""}>${e}</option>`).join("")}</select></td>
      <td>${c.tel?`<a class="btn sm" target="_blank" rel="noopener" href="${waTo(c.tel,(SEG[c.estado]||SEG.Nuevo)(c.nombre.split(" ")[0]))}">Escribir</a>`:""} <button class="btn sm ghost" data-del="${esc(c.id)}" style="color:var(--fg)">Quitar</button></td></tr>`).join(""):`<tr><td colspan="4" class="note">Aún no hay contactos. Pega un mensaje en Resumen o crea uno arriba.</td></tr>`}</table></div>`;
      $("cGo").onclick=async()=>{const n=$("cN").value.trim();if(!n)return flash("Escribe el nombre.");const t=norm($("cT").value),d={nombre:n,tel:t,ciudad:$("cC").value,salida:$("cS").value,interes:$("cI").value,fuente:$("cF").value,estado:"Nuevo",notas:$("cNo").value,creado:new Date().toISOString(),ultimo:new Date().toISOString()};try{await(t?col("contacts").doc("c"+t).set(d):col("contacts").add(d));flash("Contacto guardado.")}catch(e){flash("No se pudo guardar: "+(e.code||e.message))}};
      $("cFil").onchange=e=>{filtro=e.target.value;render()};
      el.querySelectorAll("[data-est]").forEach(s=>s.onchange=()=>col("contacts").doc(s.dataset.est).update({estado:s.value,ultimo:new Date().toISOString()}));
      el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(b.dataset.ok){col("contacts").doc(b.dataset.del).delete()}else{b.dataset.ok=1;b.textContent="Confirmar"}});
    }
    if(tab==="reservas"){
      const L=S.reservas.sort((a,b)=>(b.creado||"")>(a.creado||"")?1:-1);
      el.innerHTML=`<p class="note" id="pEstado"></p><div class="panel" style="margin-bottom:18px"><h3 style="font-size:18px;margin-bottom:10px">Nueva reserva manual</h3><div class="grid3">
      <label>Nombre<input id="rN"></label><label>WhatsApp<input id="rT"></label><label>Experiencia<select id="rE"><option>Full Day</option><option>Full Camping</option><option>Arriería</option></select></label>
      <label>Sale desde<select id="rS">${OR.map(o=>`<option>${o}</option>`).join("")}</select></label><label>Fecha<input id="rF" type="date"></label><label>Personas<input id="rP" type="number" min="1" value="2"></label>
      <label>Total ($)<input id="rTo" type="number" min="0" step="0.01"></label><label>Abono ($)<input id="rA" type="number" min="0" step="0.01" value="0"></label></div><button class="btn sm" id="rGo">Guardar reserva</button></div>
      <div class="tablewrap"><table class="mini"><tr><th>Código</th><th>Cliente</th><th>Salida</th><th>Total</th><th>Abono</th><th>Saldo</th><th>Estado</th></tr>
      ${L.length?L.map(r=>`<tr><td>${esc(r.codigo||r.id)}</td><td><b>${esc(r.nombre)}</b><br>${esc(r.tel||"")}</td><td>${esc(r.producto||"")}<br>${esc(r.salida||"")} · ${esc(r.fecha||"")} · ${esc(r.personas||"")} pax</td><td>${money(+r.total||0)}</td>
      <td><input type="number" min="0" step="0.01" value="${+r.abono||0}" data-ab="${esc(r.id)}" style="width:90px;margin:0"></td><td>${money((+r.total||0)-(+r.abono||0))}</td>
      <td><select data-re="${esc(r.id)}">${RES_EST.map(e=>`<option ${e===r.estado?"selected":""}>${e}</option>`).join("")}</select></td></tr>`).join(""):`<tr><td colspan="7" class="note">Sin reservas todavía. Se crean al pegar el mensaje de WhatsApp en Resumen.</td></tr>`}</table></div>`;
      $("rGo").onclick=async()=>{const n=$("rN").value.trim();if(!n)return flash("Escribe el nombre.");const pr=PROD[{"Full Day":"fd","Full Camping":"fc","Arriería":"ar"}[$("rE").value]].s[$("rS").value];const pax=+$("rP").value||1;const tot=$("rTo").value!==""?+$("rTo").value:(pr?.p?pr.p*pax:0);const cod="QK-M"+Date.now().toString(36).toUpperCase().slice(-5);try{await col("reservas").doc(cod).set({codigo:cod,nombre:n,tel:norm($("rT").value),producto:$("rE").value,salida:$("rS").value,fecha:$("rF").value,personas:pax,total:tot,abono:+$("rA").value||0,estado:"Pendiente",creado:new Date().toISOString()});flash("Reserva guardada.")}catch(e){flash("No se pudo guardar: "+(e.code||e.message))}};
      el.querySelectorAll("[data-ab]").forEach(i=>i.onchange=()=>col("reservas").doc(i.dataset.ab).update({abono:+i.value||0}));
      el.querySelectorAll("[data-re]").forEach(s=>s.onchange=()=>col("reservas").doc(s.dataset.re).update({estado:s.value}));
    }
    if(tab==="preguntas"){
      const L=S.preguntas.sort((a,b)=>(b.creado||"")>(a.creado||"")?1:-1);
      el.innerHTML=`<p class="note">Las preguntas que llegan por el sitio se guardan aquí al pegar el mensaje en Resumen. Las más repetidas conviene sumarlas a las preguntas frecuentes: pídemelo y las publico.</p>
      ${L.length?L.map(q=>`<div class="post"><div class="meta"><b>${esc(q.nombre)}</b> ${esc(q.tel||"")} <span class="pill ${q.respondida?"ok":"warn"}">${q.respondida?"Respondida":"Pendiente"}</span></div><p>${esc(q.texto)}</p><div><button class="btn sm ghost" style="color:var(--fg)" data-q="${esc(q.id)}">${q.respondida?"Marcar pendiente":"Marcar respondida"}</button></div></div>`).join(""):'<div class="empty">Sin preguntas todavía.</div>'}`;
      el.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const q=S.preguntas.find(x=>x.id===b.dataset.q);col("preguntas").doc(q.id).update({respondida:!q.respondida})});
    }
    if(tab==="contenido"){
      const C=CONTENT||{};
      const L=(k,f)=>(C[k]||[]).map((x,i)=>`<div class="post" style="grid-template-columns:1fr auto;align-items:center"><span>${f(x)}</span><button class="btn sm ghost" style="color:var(--fg)" data-rm="${k}:${i}">Quitar</button></div>`).join("")||'<p class="note">Sin elementos.</p>';
      const subir=(id,acc)=>assets?`<label>Subir archivo<input id="${id}" type="file" accept="${acc}"></label>`:"";
      el.innerHTML=`<p class="note" id="pEstado"></p><p class="note">${enLinea?"Lo que cambies aquí se ve al instante en la página para quienes la abren con su cuenta. Para que lo vea cualquier persona con el enlace, pídele a Claude “publicar los cambios”.":"Modo sin servidor: estos cambios solo se ven en este navegador. Para dejarlos fijos para todos, agrégalos en la sección CONFIG del código."}</p>
      <div class="g2">
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Aviso destacado</h3><p class="note">Aparece en una franja dorada arriba de la página. Déjalo vacío para quitarlo.</p><label>Mensaje<input id="kAv" value="${esc(C.aviso||"")}" placeholder="Ej.: Salida del sábado confirmada con buen clima"></label><button class="btn sm" id="kAvOk">Guardar aviso</button></div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Próximas fechas</h3><div class="row2"><label>Fecha<input id="kFd" type="date"></label><label>Experiencia<select id="kFp"><option>Full Day</option><option>Full Camping</option><option>Arriería vivencial</option></select></label></div><div class="row2"><label>Salida<select id="kFs">${OR.map(o=>`<option>${o}</option>`).join("")}</select></label><label>Nota<input id="kFn"></label></div><button class="btn sm" id="kFok">Agregar fecha</button>${L("fechas",f=>esc(f.fecha)+" · "+esc(f.producto)+" · "+esc(f.salida))}</div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Fotos</h3>${subir("kFoF","image/*")}<label>O dirección (https://…)<input id="kFoU"></label><label>Descripción<input id="kFoA"></label><button class="btn sm" id="kFoOk">Agregar foto</button>${L("galeria",g=>esc(g.alt||g.url))}</div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Videos</h3>${subir("kVdF","video/mp4,video/webm")}<label>O dirección (https://…)<input id="kVdU"></label><label>Título<input id="kVdT"></label><button class="btn sm" id="kVdOk">Agregar video</button>${L("videos",v=>esc(v.titulo||v.url))}</div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Comentarios autorizados</h3><p class="note">Publica solo comentarios que la persona autorizó.</p><div class="row2"><label>Nombre<input id="kCn"></label><label>Salida<select id="kCs">${OR.map(o=>`<option>${o}</option>`).join("")}</select></label></div><label>Comentario<textarea id="kCt" rows="2"></textarea></label><button class="btn sm" id="kCok">Publicar comentario</button>${L("comentarios",c=>esc(c.nombre)+": "+esc(c.texto))}</div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Preguntas frecuentes</h3><label>Pregunta<input id="kQq"></label><label>Respuesta<textarea id="kQa" rows="2"></textarea></label><button class="btn sm" id="kQok">Agregar pregunta</button>${L("faq",f=>esc(f.q))}</div>
      <div class="panel"><h3 style="font-size:18px;margin-bottom:8px">Pago y QR</h3><label>Enlace de pago en línea (https://…)<input id="kPl" value="${esc(C.pagoLink||"")}"></label><label>Dirección pública de la página (para el QR)<input id="kSu" value="${esc(C.siteUrl||"")}" placeholder="https://…"></label><button class="btn sm" id="kAjOk">Guardar ajustes</button></div>
      </div>`;
      const guardar=async fn=>{const c=JSON.parse(JSON.stringify(CONTENT||{}));fn(c);try{await col("site").doc("content").set(c);flash("Guardado.")}catch(e){flash("No se pudo guardar: "+(e.code||e.message))}};
      const okUrl=u=>/^(https:\/\/|img\/|vid\/|\/_blob\/)/.test(u);
      const archivo=async(fid,uid)=>{let url=$(uid).value.trim();const f=$(fid)?.files[0];if(f&&assets){try{url=(await assets.upload(f)).url}catch(e){flash("No se pudo subir: "+(e.message||e.code));return null}}return okUrl(url)?url:(flash("Elige un archivo o escribe una dirección https://"),null)};
      $("kAvOk").onclick=()=>guardar(c=>{c.aviso=$("kAv").value.trim()});
      $("kFok").onclick=()=>{if(!$("kFd").value)return flash("Elige una fecha.");guardar(c=>(c.fechas=c.fechas||[]).push({fecha:$("kFd").value,producto:$("kFp").value,salida:$("kFs").value,nota:$("kFn").value.trim()}))};
      $("kFoOk").onclick=async()=>{const url=await archivo("kFoF","kFoU");if(url)guardar(c=>(c.galeria=c.galeria||[]).push({url,alt:$("kFoA").value.trim()}))};
      $("kVdOk").onclick=async()=>{const url=await archivo("kVdF","kVdU");if(url)guardar(c=>(c.videos=c.videos||[]).push({url,titulo:$("kVdT").value.trim()}))};
      $("kCok").onclick=()=>{if(!$("kCt").value.trim())return flash("Escribe el comentario.");guardar(c=>(c.comentarios=c.comentarios||[]).push({nombre:$("kCn").value.trim()||"Visitante",salida:$("kCs").value,texto:$("kCt").value.trim()}))};
      $("kQok").onclick=()=>{if(!$("kQq").value.trim()||!$("kQa").value.trim())return flash("Escribe pregunta y respuesta.");guardar(c=>(c.faq=c.faq||[]).push({q:$("kQq").value.trim(),a:$("kQa").value.trim()}))};
      $("kAjOk").onclick=()=>{const pl=$("kPl").value.trim(),su=$("kSu").value.trim();if((pl&&!/^https:\/\//.test(pl))||(su&&!/^https:\/\//.test(su)))return flash("Las direcciones deben empezar con https://");guardar(c=>{c.pagoLink=pl;c.siteUrl=su})};
      el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.rm.split(":");guardar(c=>{(c[k]||[]).splice(+i,1)})});
    }
    if(tab==="redes"){
      el.innerHTML=`<p class="note" id="pEstado"></p><div class="panel" style="margin-bottom:18px"><h3 style="font-size:18px;margin-bottom:10px">Mejores horas para publicar</h3>
      <div class="tablewrap"><table class="mini"><tr><th>Red</th><th>Horas que recomienda el estudio</th><th>Plan para probar</th></tr>
      <tr><td>Instagram</td><td>Todos los días a las 10:00; viernes es el mejor día</td><td>Lun a sáb a las 10:00</td></tr>
      <tr><td>TikTok</td><td>17:00 a 19:00 todos los días; lunes es el mejor día</td><td>Lunes y jueves a las 18:00</td></tr>
      <tr><td>Facebook (reels)</td><td>Viernes y sábado</td><td>Viernes y sábado a las 19:00</td></tr></table></div>
      <p class="note" style="margin-top:10px">Fuente: <a href="https://metricool.com/es/mejor-hora-para-publicar-en-redes-sociales/" target="_blank" rel="noopener">Metricool, 2026</a>. El artículo no dice a qué país ni zona horaria corresponden los datos, así que tómalos como punto de partida. Después de tres semanas, compara con las estadísticas de tus propias cuentas y ajusta las horas.</p></div>
      <p class="note">Las publicaciones no se envían solas: copia el texto, súbelo en la red y marca “Hecho”.</p>
      ${POSTS.map(p=>{const id=p[0]+p[1]+p[2],h=S.posts[id]?.hecho;return `<div class="post ${h?"done":""}"><div class="meta"><b>${p[0]} · ${p[1]}</b> ${p[2]} · ${p[3]} ${p[0]===hoyISO()?'<span class="pill warn">Hoy</span>':""}${h?'<span class="pill ok">Hecho</span>':""}</div><p>${esc(p[4])}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-cp="${esc(id)}">Copiar texto</button><button class="btn sm ghost" style="color:var(--fg)" data-ok="${esc(id)}">${h?"Desmarcar":"Marcar hecho"}</button></div></div>`}).join("")}`;
      el.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>{const p=POSTS.find(x=>x[0]+x[1]+x[2]===b.dataset.cp);navigator.clipboard?.writeText(p[4]).then(()=>flash("Texto copiado."),()=>flash("Selecciona el texto y cópialo."))});
      el.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>col("posts").doc(b.dataset.ok).set({hecho:!S.posts[b.dataset.ok]?.hecho}));
    }
  }
  window.__qkRender=render;
  render();
})();
