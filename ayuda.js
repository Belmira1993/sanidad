/* Belmira · Ayuda en la app (compartido por Sanidad, Compras, Mantenimiento y Logística).
   - Cierra la sesión tras 7 días sin usar la app en el equipo.
   - Reportar un problema: guarda un reporte (texto, pantalla, errores técnicos y, si hay, el PDF) que solo ve Gerencia.
   - Franja automática cuando la app falla por dentro.
   - marcar(): resalta un campo con error y pone al lado un "?" o un candado con la explicación y lo que se puede hacer.
   - verReportes(): lista de reportes para el administrador.
   La base de datos solo deja crear reportes con la función reportar_problema y solo el administrador los lee. */
(function(){"use strict";
const A={sb:null,modulo:"",me:null,ctx:()=>({}),errs:[],ultFranja:0};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ICON={
 q:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>'};
function estilos(){if(document.getElementById("ay-css"))return;const s=document.createElement("style");s.id="ay-css";s.textContent=`
.ay-mark{outline:2px solid var(--warn)!important;outline-offset:1px;background:var(--warn-bg)!important}
.ay-mark.ay-bad{outline-color:var(--bad)!important;background:var(--bad-bg)!important}
.ay-wrap{display:inline-flex;align-items:center;gap:6px;max-width:100%}
.ay-ic{flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--warn-bg);color:var(--warn);vertical-align:middle}
.ay-ic svg{width:19px;height:19px}.ay-ic.ay-bad{background:var(--bad-bg);color:var(--bad)}
.ay-ic:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ay-pop{grid-column:1/-1;margin:8px 0 4px;padding:10px 12px;border:1px solid var(--line);border-left:4px solid var(--warn);border-radius:6px;background:var(--surface);color:var(--ink);font-size:.9rem;line-height:1.4;max-width:560px;font-weight:400}
.ay-pop.ay-bad{border-left-color:var(--bad)}
.ay-pop p{margin:0 0 8px}.ay-pop p:last-child{margin-bottom:0}
.ay-acc{display:flex;flex-wrap:wrap;gap:8px}
.ay-acc button{font:inherit;font-size:.86rem;padding:6px 12px;min-height:34px;border-radius:6px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);cursor:pointer}
.ay-acc button.ay-sec{background:none;border-color:transparent;color:var(--ink-2);text-decoration:underline}
.ay-franja{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:45;display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:8px 10px 8px 14px;border-radius:8px;background:var(--bad-bg);color:var(--ink);border:1px solid var(--bad);font-size:.88rem;box-shadow:0 4px 14px rgb(0 0 0/.18)}
@media (min-width:761px){.ay-franja{bottom:24px}}
.ay-franja button{font:inherit;font-size:.86rem;border:0;background:none;color:var(--bad);font-weight:700;cursor:pointer;padding:6px}
.ay-dlg{border:0;border-radius:10px;padding:0;width:min(560px,calc(100% - 24px));max-height:calc(100% - 24px);background:var(--surface);color:var(--ink);font-family:var(--font)}
.ay-dlg::backdrop{background:rgb(0 0 0/.45)}
.ay-dlg .ay-h{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line)}
.ay-dlg .ay-h h3{margin:0;flex:1;font-size:1.15rem;color:var(--brand)}
.ay-dlg .ay-b{padding:14px 18px;display:flex;flex-direction:column;gap:12px}
.ay-dlg .ay-f{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:12px 18px;border-top:1px solid var(--line)}
.ay-dlg label{display:flex;flex-direction:column;gap:4px;font-size:.88rem;font-weight:600}
.ay-dlg textarea,.ay-dlg input[type=file]{font:inherit;font-weight:400;font-size:.95rem;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink)}
.ay-dlg textarea{min-height:96px;resize:vertical}
.ay-dlg .ay-n{font-size:.82rem;color:var(--ink-2);font-weight:400;margin:0}
.ay-dlg .ay-btn{font:inherit;font-size:.92rem;padding:8px 16px;min-height:40px;border-radius:6px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);cursor:pointer}
.ay-dlg .ay-btn.ay-pri{background:var(--brand);color:var(--brand-ink);border-color:var(--brand)}
.ay-dlg .ay-btn:disabled{opacity:.6;cursor:default}
.ay-dlg .ay-msg{margin:0;font-size:.88rem;color:var(--bad)}.ay-dlg .ay-msg.ok{color:var(--ok)}
.ay-rep{border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-size:.9rem}
.ay-rep.nuevo{border-left:4px solid var(--warn)}
.ay-rep .ay-rh{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;margin-bottom:4px}
.ay-rep .ay-rh b{color:var(--ink)}.ay-rep .ay-rh span{color:var(--ink-2);font-size:.82rem}
.ay-rep p{margin:4px 0;white-space:pre-wrap;word-break:break-word}
.ay-rep details{font-size:.8rem;color:var(--ink-2)}.ay-rep pre{white-space:pre-wrap;word-break:break-all;margin:4px 0;font-size:.76rem}
.ay-rep .ay-acc{margin-top:6px}
.ay-menu{position:absolute;z-index:50;min-width:200px;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 18px rgb(0 0 0/.18);padding:6px}
.ay-menu button{display:block;width:100%;text-align:left;font:inherit;font-size:.92rem;padding:10px 12px;border:0;background:none;color:var(--ink);border-radius:6px;cursor:pointer}
.ay-menu button:hover{background:var(--surface-2)}
`;document.head.appendChild(s)}

/* ---------- Errores técnicos ---------- */
function anotar(tipo,msg,stack){const m=String(msg||"").slice(0,400);if(!m)return null;const e={t:new Date().toISOString(),tipo,m,s:String(stack||"").split("\n").slice(0,4).join("\n").slice(0,600)};A.errs.push(e);if(A.errs.length>8)A.errs.shift();return e}
/* No es falla de la app: sin señal, extensiones del navegador, avisos del navegador */
const ruido=(m,src)=>/ResizeObserver|Script error\.?$|chrome-extension:|moz-extension:|safari-extension:|AbortError|The play\(\) request|Load failed|Failed to fetch|NetworkError|network|timeout|Sin conexión|sin señal|JWT|refresh_token|Auth session missing/i.test(String(m)+" "+String(src||""));
function franja(e){if(!A.sb||!A.me)return;const now=Date.now();if(now-A.ultFranja<60000||document.querySelector(".ay-franja"))return;A.ultFranja=now;
 const d=document.createElement("div");d.className="ay-franja";d.setAttribute("role","alert");d.innerHTML=`<span>Algo falló en esta pantalla.</span><button type="button" data-r>Reportar</button><button type="button" data-x aria-label="Cerrar">✕</button>`;
 d.querySelector("[data-r]").onclick=()=>{d.remove();reportar({auto:e})};d.querySelector("[data-x]").onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),20000)}
window.addEventListener("error",ev=>{if(ev.target&&ev.target!==window)return;const m=ev.message,src=ev.filename||"";if(ruido(m,src))return;if(src&&!src.startsWith(location.origin))return;const e=anotar("error",m,ev.error?.stack||`${src}:${ev.lineno}:${ev.colno}`);if(e)franja(e)});
window.addEventListener("unhandledrejection",ev=>{const r=ev.reason,m=r?.message||r?.msg||(typeof r==="string"?r:"");if(!m||ruido(m)||/^(red|permiso|auth|unavailable|not_granted)$/.test(String(r?.code||"")))return;const e=anotar("promesa",m,r?.stack);if(e)franja(e)});
{const ce=console.error.bind(console);console.error=(...a)=>{try{const x=a.map(v=>v instanceof Error?v.message:typeof v==="string"?v:"").join(" ").trim();if(x&&!ruido(x))anotar("consola",x,a.find(v=>v instanceof Error)?.stack)}catch{}ce(...a)}}

/* ---------- Reportar un problema ---------- */
function dlg(html){estilos();const d=document.createElement("dialog");d.className="ay-dlg";d.innerHTML=html;document.body.appendChild(d);d.addEventListener("close",()=>setTimeout(()=>d.remove(),50));d.showModal();return d}
const extDe=f=>({"application/pdf":"pdf","image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[f?.type]||"");
function reportar(op={}){if(!A.sb||!A.me)return;let arch=op.archivo||null;
 const d=dlg(`<div class="ay-h"><h3>Reportar un problema</h3></div><div class="ay-b">
  ${op.auto?`<p class="ay-n">La app registró el error técnico y la pantalla en la que estabas; se envían con el reporte.</p>`:""}
  <label>¿Qué pasó o qué intentabas hacer?<textarea id="ay-t" placeholder="Ej.: subí la cotización de Agrocampo y no pasó los precios al pedido">${esc(op.texto||"")}</textarea></label>
  <div id="ay-ar"></div>
  <p class="ay-n">Lo revisa Gerencia. Se envía tu nombre, la pantalla, el pedido o registro abierto y el detalle técnico.</p>
  <p class="ay-msg" id="ay-m" role="alert"></p></div>
  <div class="ay-f"><button type="button" class="ay-btn" data-no>Cancelar</button><button type="button" class="ay-btn ay-pri" data-si>Enviar reporte</button></div>`);
 const pintarAr=()=>{const b=d.querySelector("#ay-ar");if(arch){b.innerHTML=`<p class="ay-n">Se adjunta: <b>${esc(arch.name||"archivo")}</b> · <button type="button" class="ay-btn" data-q style="min-height:30px;padding:2px 10px">Quitar</button></p>`;b.querySelector("[data-q]").onclick=()=>{arch=null;pintarAr()}}
  else{b.innerHTML=`<label>Adjuntar el PDF o una foto de la pantalla (opcional)<input type="file" accept="application/pdf,image/*"></label>`;b.querySelector("input").onchange=ev=>{const f=ev.target.files[0];if(!f)return;if(!extDe(f)){msg("Solo PDF o fotos (JPG, PNG).");ev.target.value="";return}if(f.size>10485760){msg("El archivo pesa más de 10 MB; no se puede adjuntar.");ev.target.value="";return}msg("");arch=f;pintarAr()}}};
 const msg=(t,ok)=>{const m=d.querySelector("#ay-m");m.textContent=t;m.className="ay-msg"+(ok?" ok":"")};pintarAr();
 d.querySelector("[data-no]").onclick=()=>d.close();
 d.querySelector("[data-si]").onclick=async ev=>{const b=ev.currentTarget,t=d.querySelector("#ay-t").value.trim();if(!t&&!op.auto){msg("Cuenta en pocas palabras qué pasó.");d.querySelector("#ay-t").focus();return}
  b.disabled=true;b.textContent="Enviando…";msg("");
  try{let ruta=null,aviso="";
   if(arch){if(arch.size>10485760||!extDe(arch))aviso=" (el archivo no se adjuntó: pesa más de 10 MB o no es PDF ni foto)";else{const p=`${A.me.id}/${new Date().toISOString().slice(0,10)}-${Math.random().toString(36).slice(2,8)}.${extDe(arch)}`;const{error}=await A.sb.storage.from("reportes").upload(p,arch,{contentType:arch.type,upsert:false});if(error)aviso=" (el archivo no se pudo adjuntar)";else ruta=p}}
   let cx={};try{cx=A.ctx()||{}}catch{}
   const data={modulo:A.modulo,texto:t.slice(0,2000),nombre:A.me.nombre||"",pagina:location.pathname.split("/").pop()+location.search+location.hash,contexto:JSON.parse(JSON.stringify(cx)),errores:A.errs.slice(-5),
    ...(op.detalle?{detalle:String(op.detalle).slice(0,1500)}:{}),...(op.auto?{auto:true}:{}),...(ruta?{archivo:ruta,archivoNombre:String(arch.name||"").slice(0,120)}:{}),equipo:`${innerWidth}x${innerHeight} · ${navigator.userAgent.slice(0,160)}`};
   const{error}=await A.sb.rpc("reportar_problema",{p:data});if(error)throw error;
   d.querySelector(".ay-b").innerHTML=`<p class="ay-msg ok" style="font-size:1rem">Reporte enviado${aviso}. Gerencia lo revisará.</p>`;d.querySelector(".ay-f").innerHTML=`<button type="button" class="ay-btn ay-pri" data-ok>Listo</button>`;d.querySelector("[data-ok]").onclick=()=>d.close()}
  catch(e){b.disabled=false;b.textContent="Enviar reporte";const m=String(e?.message||e||"");msg(/fetch|network|Failed|Load failed/i.test(m)?"Sin conexión. Intenta de nuevo cuando vuelva la señal.":/muchos/.test(m)?"Ya enviaste muchos reportes hoy. Escríbele a Gerencia directamente.":"No se pudo enviar el reporte: "+m)}};
 setTimeout(()=>d.querySelector("#ay-t").focus(),50)}

/* ---------- "?" y candado junto al campo con problema ---------- */
/* el: campo o bloque a resaltar. o: {tipo:"ayuda"|"candado", nivel:"warn"|"bad", texto, acciones:[{t,f,sec}], reportar:{detalle,archivo,texto}|true, abierto, donde} */
function quitar(el){if(!el)return;el.classList.remove("ay-mark","ay-bad");const w=el._ay;if(w){w.ic.remove();w.pop.remove();delete el._ay}}
function marcar(el,o){if(!el)return null;estilos();quitar(el);const bad=o.nivel==="bad";if(o.resaltar!==false)el.classList.add("ay-mark",...(bad?["ay-bad"]:[]));
 const ic=document.createElement("button");ic.type="button";ic.className="ay-ic"+(bad?" ay-bad":"");ic.innerHTML=o.tipo==="candado"?ICON.lock:ICON.q;
 ic.setAttribute("aria-label",o.tipo==="candado"?"Por qué está bloqueado":"Qué pasó y qué hacer");ic.setAttribute("aria-expanded","false");
 const pop=document.createElement("div");pop.className="ay-pop"+(bad?" ay-bad":"");pop.hidden=!o.abierto;pop.setAttribute("role","note");
 pop.innerHTML=(Array.isArray(o.texto)?o.texto:[o.texto]).filter(Boolean).map(t=>`<p>${esc(t)}</p>`).join("");
 const acc=[...(o.acciones||[])];if(o.reportar)acc.push({t:"Reportar problema",sec:true,f:()=>reportar(o.reportar===true?{}:o.reportar)});
 if(acc.length){const a=document.createElement("div");a.className="ay-acc";for(const x of acc){const b=document.createElement("button");b.type="button";b.textContent=x.t;if(x.sec)b.className="ay-sec";b.onclick=ev=>{ev.preventDefault();x.f(ev)};a.appendChild(b)}pop.appendChild(a)}
 ic.onclick=ev=>{ev.preventDefault();pop.hidden=!pop.hidden;ic.setAttribute("aria-expanded",String(!pop.hidden))};ic.setAttribute("aria-expanded",String(!!o.abierto));
 const ref=o.donde||el;if(o.icDentro)o.icDentro.appendChild(ic);else ref.insertAdjacentElement("afterend",ic);(o.popTras||ic.closest("label")||ic).insertAdjacentElement("afterend",pop);
 el._ay={ic,pop};return{ic,pop,quitar:()=>quitar(el),abrir:()=>{pop.hidden=false;ic.setAttribute("aria-expanded","true")}}}

/* ---------- Menú discreto (en el nombre del usuario) ---------- */
function menu(anchor,items){estilos();document.querySelector(".ay-menu")?.remove();const m=document.createElement("div");m.className="ay-menu";m.setAttribute("role","menu");
 for(const x of items){const b=document.createElement("button");b.type="button";b.setAttribute("role","menuitem");b.textContent=x.t;b.onclick=()=>{m.remove();x.f()};m.appendChild(b)}
 document.body.appendChild(m);const r=anchor.getBoundingClientRect();m.style.top=(scrollY+r.bottom+6)+"px";m.style.left=Math.max(8,Math.min(scrollX+r.right-m.offsetWidth,innerWidth-m.offsetWidth-8))+"px";
 const cerrar=ev=>{if(!m.contains(ev.target)&&ev.target!==anchor){m.remove();document.removeEventListener("click",cerrar,true)}};setTimeout(()=>document.addEventListener("click",cerrar,true),0);m.querySelector("button")?.focus()}

/* ---------- Reportes (solo administrador) ---------- */
async function contarNuevos(){if(!A.sb)return 0;const{count,error}=await A.sb.from("documentos").select("id",{count:"exact",head:true}).eq("coleccion","erp_reportes").eq("data->>estado","nuevo");return error?0:(count||0)}
const fch=s=>{try{return new Date(s).toLocaleString("es-CO",{timeZone:"America/Bogota",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}catch{return s||""}};
const MODN={sanidad:"Sanidad",compras:"Compras",mantenimiento:"Mantenimiento",inicio:"Inicio"};
async function verReportes(alCambiar){if(!A.sb)return;let ver="nuevo";
 const d=dlg(`<div class="ay-h"><h3>Reportes de problemas</h3><button type="button" class="ay-btn" data-x>Cerrar</button></div><div class="ay-b"><div class="ay-acc" id="ay-fil"><button type="button" data-v="nuevo">Por revisar</button><button type="button" data-v="todos">Todos</button></div><div id="ay-l"><p class="ay-n">Cargando…</p></div></div>`);
 d.style.width="min(760px,calc(100% - 24px))";d.querySelector("[data-x]").onclick=()=>d.close();
 let rows=[];const L=d.querySelector("#ay-l");
 const pintar=()=>{d.querySelectorAll("#ay-fil button").forEach(b=>{b.style.fontWeight=b.dataset.v===ver?"700":"400";b.style.borderColor=b.dataset.v===ver?"var(--brand)":""});
  const R=rows.filter(r=>ver==="todos"||r.data.estado!=="resuelto");if(!R.length){L.innerHTML=`<p class="ay-n">${ver==="nuevo"?"No hay reportes por revisar.":"Aún no hay reportes."}</p>`;return}
  L.innerHTML=R.map(r=>{const x=r.data,c=x.contexto||{};const cx=Object.entries(c).filter(([,v])=>v!=null&&v!=="").map(([k,v])=>`${({vista:"Pantalla",abierto:"Abierto"})[k]||k}: ${typeof v==="object"?JSON.stringify(v):v}`).join(" · ");
   return`<div class="ay-rep ${x.estado!=="resuelto"?"nuevo":""}" style="margin-bottom:10px"><div class="ay-rh"><b>${esc(x.nombre||x.email||"")}</b><span>${esc(MODN[x.modulo]||x.modulo||"")} · ${esc(fch(x.fecha))}${x.auto?" · error automático":""}${x.estado==="resuelto"?" · resuelto":""}</span></div>
   ${x.texto?`<p>${esc(x.texto)}</p>`:""}${cx?`<p class="ay-n">${esc(cx)}</p>`:""}${x.detalle?`<p class="ay-n">${esc(x.detalle)}</p>`:""}${x.resuelto?.nota?`<p class="ay-n">Nota: ${esc(x.resuelto.nota)}</p>`:""}
   ${(x.errores||[]).length||x.equipo?`<details><summary>Detalle técnico</summary>${(x.errores||[]).map(e=>`<pre>${esc(e.tipo)}: ${esc(e.m)}\n${esc(e.s||"")}</pre>`).join("")}<pre>${esc(x.pagina||"")}\n${esc(x.equipo||"")}</pre><pre>${esc(r.id)}</pre></details>`:""}
   <div class="ay-acc">${x.archivo?`<button type="button" data-f="${esc(r.id)}">Ver archivo${x.archivoNombre?": "+esc(x.archivoNombre):""}</button>`:""}${x.estado==="resuelto"?`<button type="button" data-e="${esc(r.id)}" data-v="nuevo" class="ay-sec">Volver a abrir</button>`:`<button type="button" data-e="${esc(r.id)}" data-v="resuelto">Marcar resuelto</button>`}</div></div>`}).join("");
  L.querySelectorAll("[data-f]").forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.id===b.dataset.f);const w=window.open("","_blank");const{data,error}=await A.sb.storage.from("reportes").createSignedUrl(r.data.archivo,600);if(error||!data){w&&w.close();alert("No se pudo abrir el archivo.");return}if(w)w.location=data.signedUrl;else location.href=data.signedUrl});
  L.querySelectorAll("[data-e]").forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.id===b.dataset.e);let nota="";if(b.dataset.v==="resuelto"){nota=prompt("Nota de cómo se resolvió (opcional):","");if(nota===null)return}
   b.disabled=true;const nd={...r.data,estado:b.dataset.v,...(b.dataset.v==="resuelto"?{resuelto:{por:A.me.nombre||A.me.email,fecha:new Date().toISOString(),...(nota.trim()?{nota:nota.trim().slice(0,500)}:{})}}:{})};
   const{error}=await A.sb.from("documentos").update({data:nd}).eq("coleccion","erp_reportes").eq("id",r.id);if(error){b.disabled=false;alert("No se pudo guardar: "+error.message);return}r.data=nd;pintar();alCambiar&&alCambiar()})};
 d.querySelectorAll("#ay-fil button").forEach(b=>b.onclick=()=>{ver=b.dataset.v;pintar()});
 const{data,error}=await A.sb.from("documentos").select("id,data").eq("coleccion","erp_reportes").order("id",{ascending:false}).limit(150);
 if(error){L.innerHTML=`<p class="ay-msg">No se pudieron cargar los reportes: ${esc(error.message)}</p>`;return}rows=data||[];pintar()}


/* Cierre de sesión por inactividad: si nadie usa la app en este equipo durante 7 días, se cierra la sesión.
   No se cierra si en Sanidad hay registros sin enviar (se perderían). Los avisos al celular siguen llegando. */
const ULT="belmira:ultimo-uso",MAXI=7*864e5;let ultMarca=0;
function pendSanidad(){try{const l=JSON.parse(localStorage.getItem("sanidad:outbox")||"[]");return Array.isArray(l)?l.length:0}catch(e){return 0}}
function marcarUso(){const t=Date.now();if(t-ultMarca<6e5)return;ultMarca=t;try{localStorage.setItem(ULT,String(t))}catch(e){}}
async function revisarInactividad(){if(!A.sb)return false;let u=0;try{u=+localStorage.getItem(ULT)||0}catch(e){}
 if(u&&Date.now()-u>MAXI&&!pendSanidad()){try{localStorage.removeItem(ULT);sessionStorage.setItem("belmira:salida-auto","1")}catch(e){}
  try{await A.sb.auth.signOut()}catch(e){}try{indexedDB.deleteDatabase("belmira")}catch(e){}location.reload();return true}
 ultMarca=0;marcarUso();return false}
function avisoSalida(){let f=null;try{f=sessionStorage.getItem("belmira:salida-auto");sessionStorage.removeItem("belmira:salida-auto")}catch(e){}if(!f)return;
 const d=document.createElement("div");d.setAttribute("role","status");d.style.cssText="position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,520px);padding:12px 16px;border-radius:10px;background:#1f2a37;color:#fff;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)";
 d.textContent="Por seguridad se cerró la sesión porque la app no se usó en 7 días. Vuelve a entrar con tu correo y contraseña.";document.body.append(d);setTimeout(()=>d.remove(),12000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",avisoSalida);else avisoSalida();
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{if(A.sb)marcarUso()},{passive:true,capture:true}));
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&A.sb)revisarInactividad()});

window.BelAyuda={
 iniciar(o){A.sb=o.sb;A.modulo=o.modulo||A.modulo;A.me=o.me||A.me;if(o.contexto)A.ctx=o.contexto;estilos();revisarInactividad()},
 modulo(m){A.modulo=m},
 reportar,marcar,quitar,menu,verReportes,contarNuevos,
 get errores(){return A.errs.slice()}};
})();
