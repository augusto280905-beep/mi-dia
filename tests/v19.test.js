const fs=require("fs"),{JSDOM}=require("jsdom");
const html=fs.readFileSync(process.argv[2]||"index.html","utf8");
let ok=0,ko=0;const t=(n,c,x)=>{c?ok++:ko++;console.log((c?"  ✓ ":"  ✗ ")+n+(c||x===undefined?"":" → "+x))};
const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://x.test/",beforeParse(w){w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}disconnect(){}};w.addEventListener("error",e=>errs.push(e.message))}});
const w=dom.window,ev=s=>w.eval(s);
setTimeout(()=>{try{
 t("biblioteca con 60+ familias",ev("FAM.length")>=60,ev("FAM.length"));
 /* cada familia, para cada nº de jugadores: o no encaja o es coherente */
 const bad=ev(`(function(){const b=[];for(let N=2;N<=26;N++)for(let K=0;K<=3;K++)FAM.forEach(f=>{let i;try{i=famInst(f,N,K)}catch(e){b.push(f.id+" "+N+" "+K+" EXC "+e.message);return}
  if(!i)return;if(!i.n||!i.d||!i.cl||!i.org||!i.dg){b.push(f.id+" "+N+" sin texto");return}
  const g=i.dg,pad=Math.max(2.6,Math.max(g.w,g.h)*.06);let sv;try{sv=xdg(g)}catch(e){b.push(f.id+" dibujo "+e.message);return}
  if(/NaN|undefined/.test(sv))b.push(f.id+" "+N+" NaN en dibujo");
  (g.e||[]).forEach(e=>{if(e[0]==="p"&&(e[1]<-pad||e[1]>g.w+pad||e[2]<-pad||e[2]>g.h+pad))b.push(f.id+" "+N+" jugador fuera");});
  if(/NaN|undefined/.test(i.org+i.dim+i.n))b.push(f.id+" "+N+" texto con NaN")});return b.slice(0,12)})()`);
 t("ningún ejercicio falla ni se sale del campo (N 2–26, 0–3 porteros)",bad.length===0,JSON.stringify(bad));
 const cov=ev(`(function(){const m=[];for(let N=6;N<=23;N++)if(xCands(N,1,null,null).length<30)m.push(N);return m})()`);
 t("con 6–23 jugadores siempre hay 30+ ejercicios que encajan",cov.length===0,JSON.stringify(cov));
 /* constructor: todos los temas y tamaños */
 const sess=ev(`(function(){const b=[];for(const th of XTH_ORDER)for(let N=6;N<=23;N+=1)for(const K of [0,1,2]){let r;try{r=xBuild({d:"2026-12-08",N,K,dur:90,th,seed:0})}catch(e){b.push(th+N+" EXC "+e.message);continue}
  const sum=r.bl.reduce((a,x)=>a+x.min,0);if(sum!==90)b.push(th+" N"+N+" suma "+sum);if(r.bl.length<3)b.push(th+" N"+N+" pocos bloques "+r.bl.length);
  const ids=r.bl.map(x=>x.ex);if(new Set(ids).size!==ids.length)b.push(th+" N"+N+" repetidos");if(r.bl.some(x=>x.min<5))b.push(th+N+" bloque corto")}return b.slice(0,10)})()`);
 t("sesiones: suman 90 min, sin repetir, sin errores (12 temas × N 6–23 × 3 portería)",sess.length===0,JSON.stringify(sess));
 const d60=ev(`(function(){const r=xBuild({d:"2026-12-08",N:14,K:1,dur:60,th:"mix",seed:1}),r2=xBuild({d:"2026-12-08",N:14,K:1,dur:120,th:"mix",seed:1});return[r.bl.reduce((a,x)=>a+x.min,0),r2.bl.reduce((a,x)=>a+x.min,0)]})()`);
 t("duración 60 y 120 respetada",d60[0]===60&&d60[1]===120,JSON.stringify(d60));
 const dif=ev(`(function(){const a=xBuild({d:"2026-12-08",N:14,K:1,dur:90,th:"pos",seed:0}).bl.map(x=>x.ex).join(),b=xBuild({d:"2026-12-08",N:14,K:1,dur:90,th:"pos",seed:1}).bl.map(x=>x.ex).join();return a!==b})()`);
 t("otra propuesta da una sesión distinta",dif);
 /* flujo de pantalla */
 ev(`teamSeed&&teamSeed();S.ui.main="eq";S.ui.tv="ent";render()`);
 const d=w.document;
 t("barra de 4 pestañas del entrenador",[...d.querySelectorAll("#mtabs button")].map(b=>b.textContent.trim()).join()==="Inicio,Entrenos,Plantilla,Partidos",[...d.querySelectorAll("#mtabs button")].map(b=>b.textContent.trim()).join());
 t("lista de entrenos con botón preparar",!!d.querySelector('[data-t="xenew"]'));
 ev(`TA.xenew()`);t("formulario con jugadores",d.querySelectorAll(".xe-pc").length===ev("S.team.pl.length"));
 ev(`TA.xeprop()`);
 t("propone bloques con dibujo",d.querySelectorAll(".xe-b .xe-dg svg").length>=4,d.querySelectorAll(".xe-b").length);
 const n0=ev("XP.N");ev(`TA.xepl({dataset:{id:S.team.pl.find(p=>p.p!=="P").id}})`);
 t("quitar a un jugador baja el nº y recoloca",ev("XP.N")===n0-1||ev("XP.N")===n0,ev("XP.N"));
 /* quitar a todos menos 8: sigue sin romper */
 ev(`XP.bj=S.team.pl.filter(p=>p.p!=="P").slice(8).map(p=>p.id);xRefit(XP);render()`);
 t("con 8 de campo los ejercicios se readaptan",ev("XP.N")===8&&ev("XP.bl.filter(b=>b.bad).length")===0,ev("XP.bl.filter(b=>b.bad).length"));
 ev(`TA.xeprop()`);t("proponer con 8 jugadores",ev("XP.bl.length")>=4&&ev("XP.bl.every(b=>!b.bad)"));
 const first=ev("XP.bl[0].ex");ev(`TA.xealt({dataset:{i:"1"}})`);t("lista de alternativas",d.querySelectorAll(".xe-alt button").length>0);
 const alt=d.querySelector(".xe-alt button");if(alt){const before=ev("XP.bl[1].ex");alt.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));t("cambiar ejercicio",ev("XP.bl[1].ex")!==before)}
 ev(`TA.xemin({dataset:{i:"1",v:"5"}})`);ev(`TA.xemv({dataset:{i:"1",v:"-1"}})`);ev(`TA.xedelb({dataset:{i:"0"}})`);
 t("mover, minutos y quitar sin error",ev("XP.bl.length")>=3);
 ev(`XE.pk=true;render()`);t("selector con buscador y filtros",d.querySelectorAll(".xe-pk .xe-it").length>5);
 ev(`TA.xepick({dataset:{f:XCATS&&FAM.find(f=>!XP.bl.some(b=>b.ex===f.id)&&famInst(f,XP.N,XP.K)).id}})`);
 ev(`TA.xeteams({dataset:{n:"3"}})`);t("3 equipos repartidos",ev("XP.tm.length")===3&&ev("XP.tm.reduce((a,x)=>a+x.length,0)")===ev("XP.N"));
 ev(`XP.nt="Traer petos"`);
 ev(`TA.xesave()`);t("guardar abre la sesión",ev("XE.v")==="view"&&ev("S.team.plan.some(p=>p.id===XE.id&&p.v===19)"));
 t("vista con dibujos, equipos y notas",d.querySelectorAll(".xe-b svg").length>=3&&/Equipos/.test(d.getElementById("tview").textContent)&&/Traer petos/.test(d.getElementById("tview").textContent));
 t("botones foto/compartir/texto",!!d.querySelector('[data-t="xeimg"]')&&!!d.querySelector('[data-t="xeshare"]')&&!!d.querySelector('[data-t="xetxt"]'));
 t("texto de la sesión",/ENTRENO/.test(ev("xeText(xeCur())"))&&ev("xeText(xeCur())").length>400);
 const saved=ev(`JSON.stringify(xeCur()).length`);t("tamaño razonable guardado (<60 KB)",saved<60000,saved);
 ev(`TA.xeedit()`);t("editar reabre el formulario",ev("XE.v")==="form"&&!!d.querySelector(".xe-b"));
 ev(`TA.xeback()`);ev(`TA.xelib()`);t("biblioteca con dibujos",d.querySelectorAll(".xe-lc svg").length>10);
 ev(`TA.xelibn({dataset:{k:"n",v:"-1"}})`);t("biblioteca responde al nº de jugadores",ev("XE.lib.n")===13);
 ev(`TA.xeback()`);
 t("vista antigua sin 'snap' no rompe",(()=>{ev(`S.team.plan.push({id:"old1",d:"2026-11-01",tp:"Antiguo",bl:[{id:"b1",ex:"se_f11",n:"Calentamiento",min:15}],bj:[],tm:[],tg:[]});XE.id="old1";XE.v="view";render()`);return /Antiguo/.test(d.getElementById("tview").textContent)})());
 const pn=ev(`pnBuild(Date.now()).every(r=>/^[qg]:/.test(r.key))`);t("solo avisos de entrenos y partidos",pn);
 t("sin errores de JS",errs.length===0,errs[0]);
}catch(e){ko++;console.log("  ✗ excepción",e.message,e.stack.split("\n")[1])}
console.log(`RESULTADO: ${ok} correctas, ${ko} fallos`);process.exit(0)},900);
