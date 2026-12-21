/* ============ LeadWise · CRM (pestaña CRM de la app de prospección) ============
   Una lista para todo: visitas en persona, mensajes en línea y registros del formulario de leadwise.mx.
   Se guarda en la hoja "Seguimiento" (Apps Script en landing-embudo-backend/Crm.js).
   Funciona sin señal: los cambios esperan en este teléfono ("crmCola") y se suben al volver la conexión. */
(function(){
const ETAPAS=['Por contactar','Contactado','Respondió','Demo enviada','Llamada','Propuesta','Cliente','Descartado'];
const ACTIVAS=ETAPAS.slice(0,6);
/* Al pasar a una etapa, la próxima acción que se sugiere y en cuántos días */
const SIG={'Por contactar':['Primer contacto',0],'Contactado':['Seguimiento si no contesta',4],'Respondió':['Mandar la mini demo',2],
  'Demo enviada':['Preguntar qué le pareció',3],'Llamada':['Mandar la propuesta',1],'Propuesta':['Seguimiento de la propuesta',3],'Cliente':['',0],'Descartado':['',0]};
const CANALES=['Visita','Instagram','Correo','WhatsApp','Formulario','Referido'];
const MOTIVOS=['No le interesa','Ya tiene quien le lleve redes','Precio','No responde','No es buen candidato'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){ }};
const hoyMX=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
const masDias=n=>{const d=new Date(hoyMX()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function cuando(f){if(!f)return'';const d=Math.round((Date.parse(f+'T12:00:00Z')-Date.parse(hoyMX()+'T12:00:00Z'))/864e5);
  if(d===0)return'hoy';if(d===1)return'mañana';if(d===-1)return'ayer';if(d<0)return`hace ${-d} días`;if(d<7)return`en ${d} días`;const[,m,dd]=f.split('-');return`${+dd} ${MES[+m-1]}`}
const fechaHist=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('es-MX',{timeZone:'America/Mexico_City',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',',' ·')};
const nuevoId=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const enPersona=x=>x.canal==='Visita';
const vence=x=>ACTIVAS.includes(x.etapa)&&x.fecha&&x.fecha<=hoyMX();
const base=id=>String(id||'').replace(/-[0-9a-f]{6}$/,'');

/* ---------- Estilos (identidad v2, mismos de la app) ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
.cv{height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(110px + var(--safe-b))}
.cnum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:2px 20px 10px}
.cnum div{background:var(--niebla);border-radius:16px;padding:10px 10px 9px}
.cnum b{display:block;font-family:Jost,sans-serif;font-size:26px;line-height:1;font-variant-numeric:tabular-nums}
.cnum small{display:block;font-size:12px;color:var(--gris);margin-top:4px;line-height:1.2}
.csync{font-size:13px;color:var(--gris);padding:0 20px 8px;display:flex;align-items:center;gap:6px}
.csync i{width:7px;height:7px;border-radius:50%;background:#2e9d62;flex:none}.csync.off i{background:#c7861a}.csync.err i{background:#c0392b}
.cfila{display:flex;align-items:center;gap:14px;width:100%;padding:11px 20px;text-align:left}
.cfila:active{background:#f4f5f6}
.cav{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--niebla);color:var(--marino)}
.cav svg{width:21px;height:21px}
.cav.p{background:var(--marino);color:#fff}
.cfila .tx{flex:1;min-width:0}.cfila .n{display:block;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cfila small{display:block;font-size:14px;color:var(--gris);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cfila .px{color:#000}.cfila .px.tarde{color:#b3261e;font-weight:600}
.cvacio{padding:40px 28px;text-align:center;color:var(--gris);font-size:15px;line-height:1.5}
.cvacio b{display:block;font-family:Jost,sans-serif;font-size:22px;color:#000;margin-bottom:6px}
.cmas{position:absolute;right:20px;bottom:calc(22px + var(--safe-b));z-index:5;width:60px;height:60px;border-radius:50%;background:#000;color:#fff;display:grid;place-items:center;box-shadow:0 10px 26px rgba(0,0,0,.25);transition:transform .15s}
.cmas:active{transform:scale(.94)}.cmas svg{width:26px;height:26px}
.cs{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;background:rgba(0,0,0,.35);opacity:0;transition:opacity .25s}
.cs.on{opacity:1}
.csp{width:100%;max-height:92%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#fff;color:#000;border-radius:26px 26px 0 0;padding:10px 20px calc(24px + var(--safe-b));transform:translateY(40px);transition:transform .3s var(--suave)}
.cs.on .csp{transform:none}
@media(min-width:700px){.cs{align-items:center;justify-content:center}.csp{max-width:520px;border-radius:26px;max-height:88%}}
.csp .tir{width:40px;height:5px;border-radius:3px;background:#d4d6da;margin:0 auto 14px}
.csp h2{font-family:Jost,sans-serif;font-size:28px;line-height:1.1}
.csp .sub{font-size:15px;color:var(--gris);margin-top:4px}
.csp h3{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--gris);margin:22px 0 10px}
.cbot{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.cbot a,.cbot button{display:flex;align-items:center;gap:7px;height:42px;padding:0 15px;border-radius:21px;background:var(--niebla);font-weight:600;font-size:15px;color:#000;text-decoration:none}
.cbot svg{width:17px;height:17px}
.cchips{display:flex;gap:8px;flex-wrap:wrap}
.cchips button{height:40px;padding:0 14px;border-radius:20px;background:var(--niebla);font-weight:600;font-size:14px;color:#000}
.cchips button[aria-pressed=true]{background:var(--marino);color:#fff}
.cchips.neg button[aria-pressed=true]{background:#000}
.cin{width:100%;height:48px;border-radius:14px;border:0;background:var(--niebla);padding:0 14px;font:500 16px Geist,system-ui,sans-serif;color:#000;margin-bottom:8px;-webkit-appearance:none;appearance:none}
textarea.cin{height:84px;padding:12px 14px;resize:none;line-height:1.4}
.cin:focus{outline:2px solid var(--marino);outline-offset:0}
.clab{display:block;font-size:13px;color:var(--gris);margin:4px 2px 5px}
.cdos{display:flex;gap:8px}.cdos>*{flex:1}
.cok{width:100%;height:52px;border-radius:26px;background:#000;color:#fff;font-weight:600;font-size:16px;margin-top:14px}
.cok.s{background:var(--niebla);color:#000}
.chist{list-style:none;padding:0;margin:0;display:grid;gap:12px}
.chist li{font-size:15px;line-height:1.4;padding-left:16px;position:relative}
.chist li::before{content:'';position:absolute;left:0;top:7px;width:7px;height:7px;border-radius:50%;background:var(--cielo)}
.chist small{display:block;font-size:12px;color:var(--gris)}
.cerr{color:#b3261e;font-size:14px;min-height:18px;margin-top:4px}
</style>`);

const ICO={
  visita:'<path d="M12 1.5A8.5 8.5 0 0 1 20.5 10c0 5.5-8.5 12.5-8.5 12.5S3.5 15.5 3.5 10A8.5 8.5 0 0 1 12 1.5zM8.8 10a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0z" fill-rule="evenodd"/>',
  linea:'<path d="M4 3.5h16A2.5 2.5 0 0 1 22.5 6v10a2.5 2.5 0 0 1-2.5 2.5h-9.2L6 22v-3.5H4A2.5 2.5 0 0 1 1.5 16V6A2.5 2.5 0 0 1 4 3.5z"/>',
  mas:'<path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  ig:'<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6zm0 2.4a2.4 2.4 0 1 1 0 4.8a2.4 2.4 0 1 1 0-4.8zM17.4 5.2a1.3 1.3 0 1 0 0 2.6a1.3 1.3 0 1 0 0-2.6z" fill-rule="evenodd"/>',
  wa:'<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm-3.2 5.4c.3 0 .5 0 .7.5l1 2.3c.1.3 0 .5-.2.7l-.6.7c-.2.2-.2.4 0 .7a7.6 7.6 0 0 0 3.6 3.1c.3.1.5.1.7-.1l.8-1c.2-.2.4-.3.7-.2l2.2 1c.3.2.4.4.3.8-.2 1-1.2 2-2.2 2.1-2.6.3-7.6-2.6-8.4-6.6-.2-1.3.4-2.7 1.4-3.6.3-.2.5-.3.8-.3z"/>',
  mail:'<path d="M4 4.5h16A2.5 2.5 0 0 1 22.5 7v10a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 17V7A2.5 2.5 0 0 1 4 4.5zm.3 3.2v1.6l7.7 4.6 7.7-4.6V7.7L12 12.3z" fill-rule="evenodd"/>',
  demo:'<path d="M7 1.5h10A2.5 2.5 0 0 1 19.5 4v16a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 20V4A2.5 2.5 0 0 1 7 1.5zm3 17.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0z" fill-rule="evenodd"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- Datos: copia en el teléfono + cola de cambios ---------- */
let conf=null,lista=leer('crm',[]),estadoSync={t:'',c:''},pinta=()=>{},aviso=t=>{},LISTA=[];
const cola=()=>leer('crmCola',{});
function poner(x){x.act=new Date().toISOString();const i=lista.findIndex(y=>y.id===x.id);if(i<0)lista.unshift(x);else lista[i]=x;guardar('crm',lista);
  const c=cola();c[x.id]=x;guardar('crmCola',c);pinta();sync()}
let enCurso=null,otraVez=false;
async function sync(){
  if(!conf){estadoSync={c:'off',t:'Modo de prueba: los cambios solo quedan en este equipo'};guardar('crmCola',{});pinta();return}
  if(enCurso){otraVez=true;return enCurso}
  enCurso=(async()=>{
    const c=cola(),filas=Object.values(c);
    try{
      const r=await fetch(conf.url,{method:'POST',body:JSON.stringify({crm:1,clave:conf.clave,op:filas.length?'guardar':'lista',filas})}).then(r=>r.json());
      if(!r.ok)throw new Error(r.error||'error');
      const pend=cola();filas.forEach(f=>{if(pend[f.id]&&pend[f.id].act===f.act)delete pend[f.id]});guardar('crmCola',pend);
      const loc=Object.values(pend),m=new Map(r.filas.map(x=>[x.id,x]));loc.forEach(x=>m.set(x.id,x));
      lista=[...m.values()];guardar('crm',lista);guardar('crmSync',Date.now());
      estadoSync={c:'',t:'Guardado en la hoja'};
      if(sembrar())return;
    }catch(e){
      const n=Object.keys(cola()).length;
      estadoSync=e.message==='clave'?{c:'err',t:'La hoja rechazó la clave: vuelve a publicar la app'}:{c:'off',t:n?`Sin conexión: ${n} ${n===1?'cambio espera':'cambios esperan'} para subir`:'Sin conexión: mostrando la última copia'};
    }
    pinta()})();
  await enCurso;enCurso=null;if(otraVez){otraVez=false;sync()}}

/* Las demos de lista.js entran solas al CRM una vez */
function sembrar(){let n=0;
  LISTA.filter(x=>!/prueba/.test(x.id)).forEach(x=>{const b=base(x.id);if(lista.some(y=>y.demo===b))return;
    const et={'enseñada':'Demo enviada','cliente':'Cliente','descartado':'Descartado'}[x.etapa]||'Por contactar',now=new Date().toISOString();
    lista.push({id:'d-'+b,creado:now,act:now,negocio:x.nombre,giro:x.giro,canal:'Visita',persona:'',ig:'',wa:'',correo:'',dir:x.dir||'',etapa:et,
      accion:SIG[et][0],fecha:SIG[et][0]?masDias(SIG[et][1]):'',demo:b,motivo:'',hist:[{f:now,t:'Agregado desde las demos de la app'}]});
    const c=cola();c['d-'+b]=lista.at(-1);guardar('crmCola',c);n++});
  if(n){guardar('crm',lista);sync();return true}return false}

/* ---------- Vista principal ---------- */
let filtro=leer('crmFiltro','Hoy');
function vista(V,ctx){
  LISTA=ctx.L||[];aviso=ctx.aviso;
  V.innerHTML=`<div class="cv" id="cv"></div><button class="cmas" id="cmas" aria-label="Agregar prospecto">${ic('mas')}</button>`;
  const C=V.querySelector('#cv');
  pinta=()=>{if(!C.isConnected)return;const y=C.scrollTop;
    const semana=masDias(-6),cuenta=et=>lista.filter(x=>(x.hist||[]).some(h=>h.e===et&&h.f.slice(0,10)>=semana)).length;
    const grupos=[['Hoy',lista.filter(vence)],['Activos',lista.filter(x=>ACTIVAS.includes(x.etapa))],['En persona',lista.filter(x=>enPersona(x)&&ACTIVAS.includes(x.etapa))],
      ['En línea',lista.filter(x=>!enPersona(x)&&ACTIVAS.includes(x.etapa))],...ETAPAS.map(e=>[e,lista.filter(x=>x.etapa===e)])].filter(([k,xs])=>xs.length||['Hoy','Activos'].includes(k));
    if(!grupos.some(([k])=>k===filtro))filtro='Activos';
    const xs=(grupos.find(([k])=>k===filtro)||[,[]])[1].slice().sort((a,b)=>(a.fecha||'9')<(b.fecha||'9')?-1:(a.fecha||'9')>(b.fecha||'9')?1:(b.act||'').localeCompare(a.act||''));
    const fila=x=>{const t=x.fecha&&ACTIVAS.includes(x.etapa)?cuando(x.fecha):'';
      return `<button class="cfila" data-id="${esc(x.id)}"><span class="cav ${enPersona(x)?'':'p'}">${ic(enPersona(x)?'visita':'linea')}</span><span class="tx"><b class="n">${esc(x.negocio)}</b>
      <small>${esc([x.giro,x.canal].filter(Boolean).join(' · '))}</small>${x.accion&&ACTIVAS.includes(x.etapa)?`<small class="px ${vence(x)&&x.fecha<hoyMX()?'tarde':''}">${esc(x.accion)}${t?' · '+t:''}</small>`:''}</span>
      <span class="etq ${x.etapa==='Cliente'?'cliente':''}">${esc(x.etapa)}</span></button>`};
    C.innerHTML=`<div class="cnum"><div><b>${cuenta('Contactado')}</b><small>contactados</small></div><div><b>${cuenta('Respondió')}</b><small>respondieron</small></div><div><b>${cuenta('Llamada')}</b><small>llamadas</small></div><div><b>${cuenta('Cliente')}</b><small>clientes</small></div></div>
      <div class="csync ${estadoSync.c}"><i></i>${esc(estadoSync.t||'Conectando con la hoja…')}<span style="margin-left:auto">Últimos 7 días</span></div>
      <div class="fl">${grupos.map(([k,a])=>`<button data-f="${esc(k)}" aria-pressed="${k===filtro}">${esc(k)}<small>${a.length}</small></button>`).join('')}</div>
      ${xs.length?xs.map(fila).join(''):`<div class="cvacio"><b>${filtro==='Hoy'?'Nada pendiente hoy':'Sin prospectos aquí'}</b>${filtro==='Hoy'?'Aquí aparecen los seguimientos que tocan hoy o que ya se pasaron.':'Agrega uno con el botón +.'}</div>`}`;
    C.scrollTop=y;C.querySelector('.fl [aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})};
  C.onclick=e=>{const f=e.target.closest('[data-f]'),r=e.target.closest('[data-id]');
    if(f){filtro=f.dataset.f;guardar('crmFiltro',filtro);pinta();C.scrollTop=0}
    if(r)detalle(r.dataset.id)};
  V.querySelector('#cmas').onclick=()=>formulario({canal:'Instagram',etapa:'Por contactar'});
  pinta();sync()}

/* ---------- Hoja inferior ---------- */
function hoja(html,alAbrir){const s=document.createElement('div');s.className='cs lw';s.innerHTML=`<div class="csp" role="dialog" aria-modal="true"><div class="tir"></div>${html}</div>`;
  document.body.appendChild(s);requestAnimationFrame(()=>s.classList.add('on'));
  const cerrar=()=>{s.classList.remove('on');setTimeout(()=>s.remove(),280);document.removeEventListener('keydown',tecla)};
  const tecla=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',tecla);
  s.addEventListener('click',e=>{if(e.target===s)cerrar()});
  alAbrir&&alAbrir(s.querySelector('.csp'),cerrar);return cerrar}

function contacto(x){const b=[];
  if(x.ig)b.push(`<a href="https://instagram.com/${encodeURIComponent(x.ig.replace(/^@/,''))}" target="_blank" rel="noopener">${ic('ig')}Instagram</a>`);
  if(x.wa)b.push(`<a href="https://wa.me/52${esc(x.wa)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>`);
  if(x.correo)b.push(`<a href="mailto:${esc(x.correo)}">${ic('mail')}Correo</a>`);
  if(x.dir)b.push(`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.negocio+' '+x.dir)}" target="_blank" rel="noopener">${ic('visita')}Maps</a>`);
  const d=x.demo&&LISTA.find(y=>base(y.id)===x.demo);if(d)b.push(`<button data-demo="${esc(d.id)}">${ic('demo')}Ver demo</button>`);
  return b.length?`<div class="cbot">${b.join('')}</div>`:''}

function detalle(id){const x0=lista.find(y=>y.id===id);if(!x0)return;
  hoja('',(P,cerrar)=>{
    const dibuja=()=>{const x=lista.find(y=>y.id===id);
      P.innerHTML=`<div class="tir"></div><h2>${esc(x.negocio)}</h2><div class="sub">${esc([x.giro,x.canal,x.persona].filter(Boolean).join(' · '))}</div>${contacto(x)}
      <h3>Etapa</h3><div class="cchips" id="cet">${ETAPAS.map(e=>`<button data-e="${e}" aria-pressed="${e===x.etapa}">${e}</button>`).join('')}</div>
      ${x.etapa==='Descartado'?`<h3>Motivo</h3><div class="cchips neg" id="cmo">${MOTIVOS.map(m=>`<button data-m="${m}" aria-pressed="${m===x.motivo}">${m}</button>`).join('')}</div>`:''}
      ${ACTIVAS.includes(x.etapa)?`<h3>Siguiente paso</h3><input class="cin" id="cac" value="${esc(x.accion)}" placeholder="Qué sigue" maxlength="200">
      <div class="cdos"><input class="cin" type="date" id="cfe" value="${esc(x.fecha)}"></div>
      <div class="cchips" id="cqf">${[['Hoy',0],['Mañana',1],['En 3 días',3],['En 1 semana',7]].map(([t,n])=>`<button data-n="${n}" aria-pressed="${x.fecha===masDias(n)}">${t}</button>`).join('')}</div>`:''}
      <h3>Nota</h3><textarea class="cin" id="cno" placeholder="Qué pasó, qué dijo, qué le interesa" maxlength="500"></textarea><button class="cok s" id="cgn">Agregar nota</button>
      <h3>Historial</h3><ul class="chist">${(x.hist||[]).slice().reverse().map(h=>`<li>${esc(h.t)}<small>${fechaHist(h.f)}</small></li>`).join('')||'<li>Sin movimientos</li>'}</ul>
      <button class="cok s" id="ced">Editar datos</button>`;
      const cambia=(f,t,e)=>{const y={...lista.find(z=>z.id===id)};f(y);if(t)y.hist=[...(y.hist||[]),{f:new Date().toISOString(),t,...(e?{e}:{})}];poner(y);dibuja()};
      P.querySelector('#cet').onclick=e=>{const b=e.target.closest('[data-e]');if(!b||b.dataset.e===x.etapa)return;const et=b.dataset.e;
        cambia(y=>{y.etapa=et;const[s,n]=SIG[et];y.accion=s;y.fecha=s?masDias(n):'';if(et!=='Descartado')y.motivo=''},'Etapa: '+et,et);
        aviso(et==='Cliente'?'¡Cliente nuevo!':SIG[et][0]?`Siguiente: ${SIG[et][0].toLowerCase()}, ${cuando(masDias(SIG[et][1]))}`:'Guardado')};
      P.querySelector('#cmo')?.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)cambia(y=>{y.motivo=b.dataset.m},'Motivo: '+b.dataset.m)});
      const ac=P.querySelector('#cac'),fe=P.querySelector('#cfe');
      if(ac){ac.onchange=()=>cambia(y=>{y.accion=ac.value.trim()});fe.onchange=()=>cambia(y=>{y.fecha=fe.value});
        P.querySelector('#cqf').onclick=e=>{const b=e.target.closest('[data-n]');if(b)cambia(y=>{y.fecha=masDias(+b.dataset.n);y.accion=ac.value.trim()})}}
      P.querySelector('#cgn').onclick=()=>{const t=P.querySelector('#cno').value.trim();if(t)cambia(()=>{},t)};
      P.querySelector('#ced').onclick=()=>{cerrar();setTimeout(()=>formulario(lista.find(z=>z.id===id)),290)};
      P.querySelector('[data-demo]')?.addEventListener('click',e=>{location.href='?p='+encodeURIComponent(e.currentTarget.dataset.demo)})};
    dibuja()})}

function formulario(x){const nuevo=!x.id;
  const campo=(k,lab,tipo='text',extra='')=>`<label class="clab" for="cf-${k}">${lab}</label><input class="cin" id="cf-${k}" name="${k}" type="${tipo}" value="${esc(x[k]||'')}" ${extra}>`;
  hoja(`<h2>${nuevo?'Nuevo prospecto':'Editar datos'}</h2><form id="cfo" novalidate style="margin-top:14px">
    ${campo('negocio','Negocio','text','maxlength="120" autocomplete="off" required')}
    <label class="clab">Cómo llegó</label><div class="cchips" id="cfc" style="margin-bottom:10px">${CANALES.map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===x.canal}">${c}</button>`).join('')}</div>
    ${campo('giro','Giro','text','maxlength="120" placeholder="Interiorismo, mueblería…"')}
    ${campo('persona','Con quién hablamos','text','maxlength="120"')}
    ${campo('ig','Instagram','text','maxlength="60" autocapitalize="off" placeholder="usuario, sin @"')}
    <div class="cdos"><div>${campo('wa','WhatsApp','tel','maxlength="16" inputmode="tel" placeholder="10 dígitos"')}</div><div>${campo('correo','Correo','email','maxlength="120" autocapitalize="off"')}</div></div>
    ${campo('dir','Dirección o zona','text','maxlength="120"')}
    ${nuevo?`<label class="clab" for="cf-nota">Nota</label><textarea class="cin" id="cf-nota" maxlength="500" placeholder="Qué pasó en el primer contacto"></textarea>`:''}
    <p class="cerr" id="cfe" role="alert"></p><button class="cok">${nuevo?'Agregar':'Guardar'}</button></form>`,(P,cerrar)=>{
    let canal=x.canal||'Instagram';
    P.querySelector('#cfc').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;canal=b.dataset.c;P.querySelectorAll('#cfc button').forEach(z=>z.setAttribute('aria-pressed',z===b))};
    if(nuevo)setTimeout(()=>P.querySelector('#cf-negocio').focus(),320);
    P.querySelector('#cfo').onsubmit=e=>{e.preventDefault();const v=k=>P.querySelector('#cf-'+k)?.value.trim()||'';
      const err=P.querySelector('#cfe');err.textContent='';
      if(v('negocio').length<2)return err.textContent='Escribe el nombre del negocio';
      const wa=v('wa').replace(/\D/g,'').slice(-10);if(v('wa')&&wa.length!==10)return err.textContent='El WhatsApp debe tener 10 dígitos';
      if(v('correo')&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('correo')))return err.textContent='Revisa el correo';
      const now=new Date().toISOString();
      const y={...x,negocio:v('negocio'),giro:v('giro'),persona:v('persona'),ig:v('ig').replace(/^@/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//,'').replace(/\/.*$/,''),wa,correo:v('correo'),dir:v('dir'),canal};
      if(nuevo){Object.assign(y,{id:nuevoId(),creado:now,etapa:x.etapa&&x.etapa!=='Por contactar'?x.etapa:canal==='Visita'?'Contactado':'Por contactar',demo:x.demo||'',motivo:''});const[s,n]=SIG[y.etapa];y.accion=s;y.fecha=s?masDias(n):'';
        y.hist=[{f:now,t:'Agregado al CRM · '+canal},...(v('nota')?[{f:now,t:v('nota')}]:[]),...(y.etapa!=='Por contactar'?[{f:now,t:'Etapa: '+y.etapa,e:y.etapa}]:[])]}
      else y.hist=[...(y.hist||[]),{f:now,t:'Datos editados'}];
      poner(y);cerrar();aviso(nuevo?'Agregado':'Guardado');if(nuevo)setTimeout(()=>detalle(y.id),300)}})}

/* Desde la ruta: el negocio sin demo entra como visita, en "Contactado" */
function agregarVisita(l){const n=l.nombre.trim().toLowerCase();
  const ya=lista.find(y=>y.negocio.trim().toLowerCase()===n);if(ya){aviso('Ya está en el CRM');return detalle(ya.id)}
  const now=new Date().toISOString(),[s,d]=SIG['Contactado'];
  const y={id:nuevoId(),creado:now,act:now,negocio:l.nombre,giro:l.giro||'',canal:'Visita',persona:'',ig:'',wa:'',correo:'',dir:l.dir||'',etapa:'Contactado',accion:s,fecha:masDias(d),demo:'',motivo:'',
    hist:[{f:now,t:'Visita en ruta'},{f:now,t:'Etapa: Contactado',e:'Contactado'}]};
  poner(y);aviso('Agregado al CRM');detalle(y.id)}

window.CRM_UI={vista,agregarVisita,configurar:(c,L)=>{conf=c&&c.url&&c.clave?c:null;LISTA=L||LISTA}};
})();
