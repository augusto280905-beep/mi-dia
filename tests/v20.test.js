const fs=require("fs"),{JSDOM}=require("jsdom");
const html=fs.readFileSync(process.argv[2]||"index.html","utf8");
let ok=0,ko=0;const t=(n,c,x)=>{c?ok++:ko++;console.log((c?"  ✓ ":"  ✗ ")+n+(c||x===undefined?"":" → "+x))};
const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://x.test/",beforeParse(w){w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}disconnect(){}};w.addEventListener("error",e=>errs.push(e.message))}});
const w=dom.window,ev=s=>w.eval(s);
setTimeout(()=>{try{
 const vis=ev("FAM.filter(f=>!f.hid).length");t("biblioteca con 100+ familias visibles",vis>=100,vis);
 const bad=ev(`(function(){const b=[];for(let N=2;N<=26;N++)for(let K=0;K<=3;K++)FAM.forEach(f=>{let i;try{i=famInst(f,N,K)}catch(e){b.push(f.id+" "+N+" "+K+" EXC "+e.message);return}
  if(!i)return;if(!i.n||!i.d||!i.cl||!i.org||!i.obj){b.push(f.id+" "+N+" sin texto");return}
  if(/NaN|undefined/.test(i.org+(i.dim||"")+i.n+i.d))b.push(f.id+" "+N+" texto con NaN");
  if(!xobj(f).length)b.push(f.id+" sin objetivo")});return b.slice(0,12)})()`);
 t("ningún ejercicio falla (N 2–26, 0–3 porteros)",bad.length===0,JSON.stringify(bad));
 const cov=ev(`(function(){const m=[];for(let N=6;N<=23;N++)if(xlList(N,1,"todos","").length<50)m.push(N);return m})()`);
 t("con 6–23 jugadores siempre hay 50+ ejercicios",cov.length===0,JSON.stringify(cov));
 const obj=ev(`(function(){const m=[];OBJS.forEach(o=>{if(o[0]==="mod")return;if(xlCounts(14,2)[o[0]]<2)m.push(o[0])});return m})()`);t("cada objetivo tiene ejercicios",obj.length===0,JSON.stringify(obj));
 t("hay ejercicios de tu modelo 3-5-2 / 4-2-3-1",ev("xlCounts(16,2).mod")>=10,ev("xlCounts(16,2).mod"));
 t("la pauta de presión con un delantero está",ev(`xlList(16,2,"mod","").some(x=>/un solo delantero/.test(x.n)&&/lateral izquierdo rival/.test(x.d))`));
 /* reparto de jugadores en TODOS los ejercicios */
 ev(`teamSeed&&teamSeed();S.ui.main="eq";S.ui.tv="ent";render()`);
 const dist=ev(`(function(){const b=[];XP=xNewPlan("2026-12-08","auto");const base=S.team.pl.map(x=>x.id);
  for(const keep of [24,19,16,12,9]){XP.bj=base.slice(keep);const pr=xPresent(XP).length;
   FAM.forEach(f=>{if(f.hid)return;const c=xCounts(XP),i=famInst(f,c.N,c.K);if(!i)return;let r;try{r=xdBuild(i,XP,0)}catch(e){b.push(f.id+" EXC "+e.message);return}
    const ids=r.teams.flatMap(t=>t.it.map(x=>x[0]));if(new Set(ids).size!==ids.length)b.push(f.id+" duplica "+keep);if(ids.length!==pr)b.push(f.id+" reparte "+ids.length+" de "+pr+" ("+keep+")")})}
  return b.slice(0,10)})()`);
 t("el reparto no duplica ni pierde a nadie (5 tamaños de grupo × todos los ejercicios)",dist.length===0,JSON.stringify(dist));
 const pos=ev(`(function(){XP=xNewPlan("2026-12-08","auto");const i=famInst(famById("m_sal352"),21,3),r=xdBuild(i,XP,0),T=r.teams[0].it.map(x=>plById(x[0]).p),P=r.teams[1].it.map(x=>plById(x[0]).p);return{T,P}})()`);
 t("salida 3-5-2: portero y defensas salen, delanteros presionan",pos.T[0]==="P"&&pos.T.slice(1,4).every(p=>/^DFC/.test(p))&&pos.P.slice(0,2).every(p=>/^(DC|ED|EI)$/.test(p)),JSON.stringify(pos));
 const mix=ev(`(function(){const i=famInst(famById("m_mb352"),21,3);return JSON.stringify(xdBuild(i,XP,0).teams[0].it)!==JSON.stringify(xdBuild(i,XP,1).teams[0].it)||JSON.stringify(xdBuild(i,XP,0).teams[1].it)!==JSON.stringify(xdBuild(i,XP,1).teams[1].it)})()`);
 t("«Mezclar» da otro reparto",mix);
 /* flujo de pantalla */
 const d=w.document;
 t("barra de 4 pestañas del entrenador",[...d.querySelectorAll("#mtabs button")].map(b=>b.textContent.trim()).join()==="Inicio,Entrenos,Plantilla,Partidos");
 t("lista con botón de nuevo entreno y sin propuesta automática",!!d.querySelector('[data-t="xenew"]')&&!d.querySelector('[data-t="xeprop"]'));
 ev(`TA.xenew()`);t("paso 1: jugadores",d.querySelectorAll(".xe-pc").length===ev("S.team.pl.length")&&d.querySelectorAll(".xe-seg3 button").length===3);
 t("nunca se monta un entreno solo",ev("XP.bl.length")===0);
 ev(`TA.xebt({dataset:{v:"ej"}})`);
 t("paso 2: objetivos y ejercicios",d.querySelectorAll(".xe-chips .xe-ch").length>=14&&d.querySelectorAll(".xl-it").length>40,d.querySelectorAll(".xl-it").length);
 t("sin dibujos en la biblioteca",d.querySelectorAll(".xl-it svg, .xe-card svg").length===0&&!d.querySelector(".xe-dg"));
 ev(`TA.xeobj({dataset:{v:"sal"}})`);const nSal=d.querySelectorAll(".xl-it").length;t("filtrar por objetivo reduce la lista",nSal>5&&nSal<ev("xlCounts(XP.N||21,3).todos"),nSal);
 ev(`TC.xelq({value:"rondo"})`);t("buscador",d.querySelectorAll(".xl-it").length>=1);ev(`TC.xelq({value:""});TA.xeobj({dataset:{v:"mod"}})`);
 const f1=ev(`xlList(xCounts(XP).N,xCounts(XP).K,"mod","")[0].fid`);ev(`TA.xelo({dataset:{f:"${f1}"}})`);
 t("al abrir un ejercicio sale el detalle y «Añadir a mi sesión»",!!d.querySelector('[data-t="xepick"]')&&/Cómo se juega/.test(d.querySelector(".xl-b").textContent));
 ev(`TA.xepick({dataset:{f:"${f1}"}})`);t("añadir lleva a Mi sesión",ev("XE.bt")==="se"&&ev("XP.bl.length")===1);
 t("al añadir un ejercicio se reparte solo",!!d.querySelector('[data-t="xdmix"]')&&ev("XP.bl[0].dist")!==null);
 ev(`TA.xdgo({dataset:{i:"0"}})`);t("reparto por nombre y posición",d.querySelectorAll(".xd-p").length>=15&&d.querySelectorAll(".xd-t").length>=2);
 const a=ev("JSON.stringify(XP.bl[0].dist.teams.map(t=>t.it.length))");ev(`TA.xdmix({dataset:{i:"0"}})`);
 const vsq=ev(`(function(){const p=XP,f=famById("m_pa1"),c=xCounts(p),i=famInst(f,c.N,c.K);p.bl.push({id:uid(),ex:i.fid,n:i.n,min:i.min,nt:"",snap:i,dist:null});const b=p.bl[p.bl.length-1];b.dist=xdBuild(i,p,0);const h=xdVis(b)+xdWho(b);const r={svg:/<svg/.test(h),names:b.dist.teams[0].it.every(q=>h.indexOf(plById(q[0]).n.slice(0,8))>=0),dos:/aprieta al lateral izquierdo rival/.test(h),carr:/Cubre al lateral derecho rival/.test(h)};p.bl.pop();return JSON.stringify(r)})()`);
 t("esquema con nombres y tarea por jugador (presión con un delantero)",vsq.indexOf("false")<0,vsq);
 t("ni córners en activación ni al revés",ev(`xlList(21,3,"act","").every(x=>x.c==="Calentamiento")&&xlList(21,3,"abp","").every(x=>x.c==="ABP")&&xlList(21,3,"vue","").every(x=>x.c==="Vuelta a la calma")`));
 t("enlace de vídeo por ejercicio",/youtube\.com\/results/.test(ev(`xVid(famInst(famById("m_mb352"),21,3))`)));
 t("pizarra con 3-5-2, 4-2-3-1, 3-4-3 y 4-3-3",ev(`BSYSK().join()`)==="3-5-2,4-2-3-1,3-4-3,4-3-3"&&ev(`["3-4-3","4-3-3"].every(k=>BSYS[k].length===11&&BSYS[k].filter(p=>/^MCD$/.test(p[0])).length<=1)`)&&ev(`(function(){const b=pzBoard("pa1");return b.pts.filter(x=>x.k==="h").length===11&&b.pts.filter(x=>x.k==="r").length>=6&&b.ar.length===4})()`));
 t("mezclar mantiene los tamaños",ev("JSON.stringify(XP.bl[0].dist.teams.map(t=>t.it.length))")===a);
 ev(`TA.xdsw({dataset:{b:"0",ti:"0",ii:"0"}})`);ev(`TA.xdsw({dataset:{b:"0",ti:"1",ii:"0"}})`);t("intercambiar dos jugadores",ev("XP.bl[0].dist.teams[0].it.length")>0&&ev("XE.sw")===null);
 const gid=ev("XP.bl[0].dist.teams[0].it[0][0]");
 ev(`TA.xepl({dataset:{id:"${gid}"}})`);
 t("si quitas a un jugador, el reparto se recalcula sin él",!ev("JSON.stringify(XP.bl[0].dist.teams)").includes(gid)&&ev("XP.bl[0].dist.teams.reduce((a,t)=>a+t.it.length,0)")===ev("xPresent(XP).length"));
 ev(`TA.xeall()`);ev(`TA.xebt({dataset:{v:"ej"}});TA.xeobj({dataset:{v:"pos"}})`);
 ev(`TA.xepick({dataset:{f:xlList(xCounts(XP).N,xCounts(XP).K,"pos","")[0].fid}})`);
 t("dos ejercicios en mi sesión con minutos",ev("XP.bl.length")===2&&d.querySelectorAll(".xe-b").length===2&&d.querySelectorAll(".xe-mn").length===2);
 ev(`TA.xemin({dataset:{i:"1",v:"5"}});TA.xemv({dataset:{i:"1",v:"-1"}});XP.bl[0].nt="Ojo con la línea"`);
 ev(`XP.nt="Traer petos"`);ev(`TA.xesave()`);
 t("guardar abre la sesión",ev("XE.v")==="view"&&ev("S.team.plan.some(p=>p.id===XE.id&&p.v===20)"));
 t("vista sin dibujos, con reparto y notas",d.querySelectorAll(".xe-b svg").length===0&&/Reparto|Pivote|Portero/.test(d.getElementById("tview").textContent)&&/Traer petos/.test(d.getElementById("tview").textContent)||/Ojo con la línea/.test(d.getElementById("tview").textContent));
 const tx=ev("xeText(xeCur())");t("texto con nombres y equipos",/ENTRENO/.test(tx)&&tx.length>300);
 t("botones foto/compartir/texto",!!d.querySelector('[data-t="xeimg"]')&&!!d.querySelector('[data-t="xeshare"]')&&!!d.querySelector('[data-t="xetxt"]'));
 const saved=ev(`JSON.stringify(xeCur()).length`);t("tamaño razonable guardado (<60 KB)",saved<60000,saved);
 ev(`TA.xeedit()`);t("editar reabre en «Mi sesión»",ev("XE.v")==="form"&&ev("XE.bt")==="se"&&!!d.querySelector(".xe-b"));
 ev(`TA.xeback()`);
 t("vista antigua sin 'snap' no rompe",(()=>{ev(`S.team.plan.push({id:"old1",d:"2026-11-01",tp:"Antiguo",bl:[{id:"b1",ex:"se_f11",n:"Calentamiento",min:15}],bj:[],tm:[],tg:[]});XE.id="old1";XE.v="view";render()`);return /Antiguo/.test(d.getElementById("tview").textContent)})());
 const pn=ev(`pnBuild(Date.now()).every(r=>/^[qg]:/.test(r.key))`);t("solo avisos de entrenos y partidos",pn);

 t("resultados de la liga cargados (J1–J10)",ev("Object.keys(TFRES).length")>=8);
 t("dos salidas de balón nuevas con esquema, nombres y tareas",(()=>{const r=ev(`(function(){const out=[];["m_sal352b","m_sal352c"].forEach(id=>{const f=famById(id);const o=f&&famInst(f,14,2);if(!o){out.push(0);return}const p={id:"t"+id,bl:[]};const b={id:"b"+id,ex:id,min:15,snap:o,v:20};b.dist=xdBuild(o,{id:"x"},1);out.push(!!(b.dist&&b.dist.teams&&b.dist.teams[0]))});return out})()`);return r&&r.length===2&&r.every(Boolean)})());
 t("la biblioteca enseña esquema y animación sin YouTube en los del modelo",(()=>{const h=ev(`(function(){const o=famInst(famById("m_sal352b"),14,2);return xdFicha(o)})()`);return /xa-c/.test(h)&&/data-t="xdplay"/.test(h)&&!/youtube/.test(h)})());
 t("los que no tienen animación mantienen el enlace de búsqueda",ev(`xdFicha(famInst(famById("p_rondo"),12,2)).indexOf("youtube")>=0`));
 t("la animación se pone en marcha y se para",(()=>{try{return ev(`(function(){document.body.insertAdjacentHTML("beforeend",xdFicha(famInst(famById("m_sal352c"),14,2)));const bt=[...document.querySelectorAll('[data-t="xdplay"]')].pop();TA.xdplay(bt);const el=bt.closest(".xv"),on=!!el._xa;TA.xdplay(bt);return on&&!el._xa})()`)}catch(e){return false}})());
 t("la salida de balón se adapta a 5–14 jugadores de campo, sin perder ni duplicar a nadie",(()=>{const r=ev(`(function(){const bad=[];XP=xNewPlan("2026-12-08","auto");const all=S.team.pl.map(x=>x.id);["m_sal352","m_sal352b","m_sal352c","m_sal4231"].forEach(id=>{for(let n=5;n<=14;n++){const i=famInst(famById(id),n,2);if(!i){if(!(id!=="m_sal352"&&n<7)&&!(id==="m_sal4231"&&n<6))bad.push(id+" null "+n);continue}const d=xdBuild(i,XP,0),ids=d.teams.flatMap(t=>t.it.map(x=>x[0]));if(new Set(ids).size!==ids.length)bad.push(id+" dup "+n);if(i.layout.t[0].length!==i.roles[0].slots.length)bad.push(id+" layout "+n+" "+i.layout.t[0].length+"/"+i.roles[0].slots.length)}});return bad.slice(0,6)})()`);if(r.length)console.log(JSON.stringify(r));return r.length===0})());
 t("con pocos jugadores un ejercicio sale como «no recomendado» y dice cuántos hacen falta",(()=>{const r=ev(`(function(){XP=xNewPlan("2026-12-08","auto");const L=xlList2(5,1,"todos","");const x=L.na.find(i=>i.fid==="m_sal352c");return !!x&&x.na>=7&&L.ok.every(i=>!i.na)})()`);return r})());
 t("v21: todos los ejercicios reparten a todos los presentes sin perder ni duplicar (21+3, 18+2, 16+2, 12+2)",(()=>{const r=ev(`(function(){const bad=[];[[21,3],[18,2],[16,2],[12,2]].forEach(([N,K])=>{const ids=S.team.pl.map(x=>x.id).slice(0,N+K);XP=xNewPlan("2026-12-08","auto");XP.bj=S.team.pl.map(x=>x.id).filter(i=>!ids.includes(i));const c=xCounts(XP);FAM.forEach(f=>{if(f.hid)return;try{const o=famInst(f,c.N,c.K);if(!o)return;const b={id:"b",ex:f.id,inst:o,n:o.n,min:10};const d=xdBuild(o,XP,1);const all=[];d.teams.forEach(t=>t.it.forEach(x=>all.push(x[0])));if(new Set(all).size!==all.length||all.length!==ids.length)bad.push(f.id+"@"+N+"+"+K+":"+all.length)}catch(e){bad.push(f.id+" ERR "+e.message)}})});return bad.slice(0,6).join("|")})()`);return r===""})());
 t("v21: ya no hay selector de «cuántos hacen el ejercicio»",(()=>{const h=ev(`XP=xNewPlan("2026-12-08","auto");xeEj(XP,xCounts(XP))`);return !/xenp|xeen/.test(h)&&/Hoy vienen/.test(h)})());
 t("v21: invitado en la convocatoria (cadete) se puede convocar y no entra en la plantilla",(()=>{const r=ev(`(function(){S.ui.cvx=[{id:"cxT",n:"Unai",p:"MC",o:"Cadete",ext:1}];const g=cvGame();g.conv=["cxT"];return !!plById("cxT")&&!S.team.pl.some(x=>x.id==="cxT")&&cvTexto(g).indexOf("Unai")>=0&&!xPresent({bj:[]}).some(x=>x.id==="cxT")})()`);return r})());
 t("v21: pizarra con rival y fichas a escala real",(()=>{const r=ev(`(function(){TBD=null;S.ui.main="eq";S.ui.tv="piz";render();return TBD.pts.filter(t=>t.k==="r").length===11&&TBD.pts.filter(t=>t.k==="h").length>=10&&pzR()===1.1&&/10 m/.test($("tview").innerHTML)})()`);return r})());
 t("repetir los mismos equipos del ejercicio anterior",(()=>{const r=ev(`(function(){XP=xNewPlan("2026-12-08","auto");XP.bl=[];XE.en=null;XE.enp=XP.id;TA.xepick({dataset:{f:"m_sal352"}});TA.xepick({dataset:{f:"m_mb352"}});TA.xdmix({dataset:{i:"1"}});const g0=xdGroups(XP.bl[0].dist).map(a=>a.slice().sort().join()),before=xdGroups(XP.bl[1].dist).map(a=>a.slice().sort().join());TA.xdrep({dataset:{i:"1"}});const g1=xdGroups(XP.bl[1].dist).map(a=>a.slice().sort().join());const m=new Set(g0[0].split(",")),ov=g1[0].split(",").filter(x=>m.has(x)).length;return ov>=Math.min(g0[0].split(",").length,g1[0].split(",").length)*.6})()`);return r})());
 t("charla: minutos, temas y texto",(()=>{const r=ev(`(function(){XP=xNewPlan("2026-12-08","auto");XP.bl=[];TA.xecharla({dataset:{pos:"ini"}});const el=document.createElement("input");el.dataset.tpin="0";el.value="Presión tras pérdida";document.body.appendChild(el);TA.xetpadd({dataset:{i:"0"}});const b=XP.bl[0];const ok1=b.min===15&&b.tp.length===1&&/Presión tras pérdida/.test(xeText(XP));TA.xetpdel({dataset:{i:"0",j:"0"}});return ok1&&b.tp.length===0})()`);return r})());
 t("sin errores de JS",errs.length===0,errs[0]);
}catch(e){ko++;console.log("  ✗ excepción",e.message,e.stack.split("\n")[1])}
console.log(`RESULTADO: ${ok} correctas, ${ko} fallos`);process.exit(0)},900);
