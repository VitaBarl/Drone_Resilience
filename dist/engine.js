(function(root){
 'use strict';
 const Infra=root.InfrastructureModel||(typeof require!=='undefined'?require('./infrastructure.js'):null);
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const avg=a=>a.reduce((s,n)=>s+n,0)/(a.length||1);
 const distance=(a,b)=>Math.sqrt([...new Set([...Object.keys(a),...Object.keys(b)])].reduce((s,k)=>s+((a[k]||0)-(b[k]||0))**2,0));
 const scenarios={
  gnss:{name:'Navigazione GNSS alterata',domains:['Space','Cyber','Air','Land'],candidates:['CM-002','CM-004','CM-008'],controls:{DE_AE:.8,PR_PT:.7,RS_MI:.6,RS_CO:.3},exposure:{cyber:.65,land:.3,sea:0,space:.9,air:.8},effects:{physical:.85,virtual:.6,cognitive:.35},description:'Le posizioni dichiarate divergono dal percorso di riferimento. La dipendenza Space–Air coinvolge la stazione a terra.',signal:'Incoerenza tra posizione dichiarata e riferimento simulato',compatible:['CM-004','CM-008']},
  link:{name:'Comunicazioni degradate',domains:['Cyber','Land','Air'],candidates:['CM-001','CM-002','CM-003','CM-008'],controls:{PR_PT:.8,DE_CM:.6,RS_MI:.7,RC_RP:.5},exposure:{cyber:.8,land:.65,sea:0,space:0,air:.8},effects:{physical:.6,virtual:.85,cognitive:.4},description:'Una degradazione del collegamento a terra aumenta ritardi e perdita di telemetria della flotta.',signal:'Perdita di pacchetti e latenza oltre la soglia del modello',compatible:['CM-003','CM-008']},
  identity:{name:'Identità di controllo compromessa',domains:['Cyber','Land','Air'],candidates:['CM-001','CM-003','CM-006','CM-008'],controls:{PR_AC:.95,PR_DS:.6,DE_CM:.5,RS_MI:.7},exposure:{cyber:.95,land:.6,sea:0,space:0,air:.65},effects:{physical:.65,virtual:.9,cognitive:.45},description:'Un’identità virtuale compromessa introduce richieste di comando incoerenti. Nessun comando raggiunge sistemi reali.',signal:'Richieste di comando incoerenti con la missione virtuale',compatible:['CM-003','CM-006','CM-008']},
  telemetry:{name:'Telemetria e quadro operativo alterati',domains:['Cyber','Air','Land'],candidates:['CM-001','CM-002','CM-005','CM-008'],controls:{PR_DS:.8,DE_AE:.75,RS_AN:.7,RS_CO:.8},exposure:{cyber:.9,land:.4,sea:0,space:0,air:.7},effects:{physical:.4,virtual:.85,cognitive:.9},description:'Segnali sintetici contraddittori degradano il quadro operativo e la fiducia dell’operatore.',signal:'Discordanza tra telemetria e stato fisico di riferimento',compatible:['CM-002','CM-005','CM-008']}
 };
 const labels={'CM-001':'Attivazione cellula di coordinamento','CM-002':'Correlazione multisorgente','CM-003':'Isolamento orientato alla missione','CM-004':'Navigazione alternativa GNSS','CM-005':'Comunicazione verificata','CM-006':'Rafforzamento degli accessi','CM-007':'Telemetria esca','CM-008':'Recupero e priorità dei servizi'};
 function score(x,c,w){
  const impact=distance(x.i_pos,c.i_target),level=distance(x.l_v,c.l_target);
  const controls=Object.entries(x.co_v).reduce((s,[k,v])=>s+Math.abs(v*(1-(c.co_app[k]||0))),0);
  return {impact,controls,level,score:w.w1_impact_gap*impact+w.w2_control_residual*controls+w.w3_level_gap*level};
 }
 function risk(x){return clamp(100*(.25*avg(Object.values(x.co_v))+.25*avg(Object.values(x.ca_exp))+.35*avg(Object.values(x.i_pos))+.15*avg(Object.values(x.l_v).map(v=>(5-v)/5))),0,100);}
 function config(c={}){return {scenario:scenarios[c.scenario]?c.scenario:'gnss',count:clamp(Math.round(Number(c.count)||6),3,12),intensity:clamp(Number(c.intensity)||.75,.1,1),seed:Math.round(Number(c.seed)||42),budget:clamp(Number(c.budget)||10,1,20),infrastructure:Infra.profiles[c.infrastructure]?c.infrastructure:'territory',criticalCondition:c.criticalCondition!==false,independentVerification:c.independentVerification===true,backupAutonomy:clamp(Number.isFinite(Number(c.backupAutonomy))?Number(c.backupAutonomy):24,0,240),attackAt:30,horizon:240};}
 class Simulation{
  constructor(kb,c){this.kb=kb;this.config=config(c);this.scenario=scenarios[this.config.scenario];this.t=0;this.spent=0;this.detectedAt=null;this.decisions=[];this.events=[];this.history=[];this.applied=[];this.pending=[];this.infrastructure={baseline:Infra.create(this.config.infrastructure),defended:Infra.create(this.config.infrastructure)};this.worlds={baseline:this.makeFleet(),defended:this.makeFleet()};this.log('Missione avviata. Flotta, infrastrutture e osservazioni sintetiche.','mission');this.record();}
  makeFleet(){const ids=Infra.profiles[this.config.infrastructure].ids;return Array.from({length:this.config.count},(_,i)=>({id:'UAV-'+String(i+1).padStart(2,'0'),assetId:ids[Math.floor(i*ids.length/this.config.count)],x:18+i*5,y:20+i*6,reportedX:18+i*5,reportedY:20+i*6,battery:100,progress:0,link:1,integrity:1,affected:i%3!==2,status:'Operativo',trail:[]}));}
  log(message,type='info',world='shared'){this.events.push({tick:this.t,type,world,message});}
  noise(i){const n=Math.sin((this.config.seed+this.t*17+i*31)*12.9898)*43758.5453;return n-Math.floor(n);}
  state(world='defended'){
   const active=this.t>=this.config.attackAt;const elapsed=clamp((this.t-this.config.attackAt)/28);const sev=active?this.config.intensity*(this.config.progressiveAttack?clamp((this.t-this.config.attackAt+1)/50,.1,1):(.45+.55*elapsed)):0;
   const benefit=world==='defended'?this.benefits():{physical:0,virtual:0,cognitive:0,controls:{}};
   const co_v=Object.fromEntries(Object.entries(this.scenario.controls).map(([k,v])=>[k,v*sev*(1-(benefit.controls[k]||0))]));
   const serviceEffects=Infra.effects(this.infrastructure[world]);
   return {co_v,ca_exp:Object.fromEntries(Object.entries(this.scenario.exposure).map(([k,v])=>[k,active?v*this.config.intensity:0])),l_v:{organization:3-sev*.6,intelligence:3-sev*.9,tool:3-sev},i_pos:Object.fromEntries(Object.entries(this.scenario.effects).map(([k,v])=>[k,Math.max(v*sev*(1-benefit[k]),serviceEffects[k])]))};
  }
  benefits(){const b={physical:0,virtual:0,cognitive:0,controls:{}};for(const id of this.applied){const c=this.kb.countermeasures.find(c=>c.id===id);for(const k of ['physical','virtual','cognitive'])b[k]=1-(1-b[k])*(1-c.i_target[k]*.8);for(const [k,v] of Object.entries(c.co_app))b.controls[k]=1-(1-(b.controls[k]||0))*(1-v*.85);}return b;}
  ranking(){const x=this.state();const ids=new Set([...this.scenario.candidates,'CM-001','CM-008']);return this.kb.countermeasures.filter(c=>ids.has(c.id)).map(c=>({...c,label:labels[c.id],...score(x,c,this.kb.scoring.weights),eligible:c.cost<=this.config.budget-this.spent,compatible:this.scenario.compatible.includes(c.id),already:this.applied.includes(c.id)||this.pending.some(p=>p.id===c.id)})).sort((a,b)=>a.score-b.score);}
  approve(id,reason='Approvazione operatore',origin='operator'){
   if(this.t>=this.config.horizon)throw Error('Esperimento concluso. Avvia un nuovo esperimento.');
   if(this.detectedAt===null)throw Error('Attendi il rilevamento dell’anomalia.');
   const c=this.ranking().find(c=>c.id===id);if(!c||!c.eligible||c.already)throw Error('Contromisura non disponibile o budget insufficiente.');
   const delay={minutes:8,hours:20,days:40}[c.time_to_effect]||20;
   const decision={tick:this.t,id,reason,cost:c.cost,score:c.score,components:{impact:c.impact,controls:c.controls,level:c.level},x:this.state(),infrastructure:Infra.metrics(this.infrastructure.defended),activateAt:this.t+delay,originalTime:c.time_to_effect,compatible:c.compatible,decision_origin:origin==='scripted'?'scripted':'operator',human_decision:origin==='scripted'?'scripted_approval':'approved',remainingBudget:this.config.budget-this.spent-c.cost};
   this.decisions.push(decision);this.pending.push({id,at:decision.activateAt});this.spent+=c.cost;this.log(`${id} ${origin==='scripted'?'selezionata dal copione':'approvata dall’operatore'}. Attivazione a T+${decision.activateAt}.`,'decision','defended');return decision;
  }
  step(){
   if(this.t>=this.config.horizon)return false;this.t++;
   if(this.t===this.config.attackAt)this.log('Evento ostile iniettato nel modello: '+this.scenario.name,'attack');
   if(this.t===(this.config.criticalAt??Infra.model.criticalAt))this.log(this.config.criticalCondition?'Condizione critica esterna attivata sugli asset. Il servizio dipende ora dalla verifica.':'Condizione critica assente. Il degrado del monitoraggio non attiva un fermo del servizio.','condition');
   const detectDelay=this.config.detectionDelay??Math.round(7+5*(1-this.config.intensity));
   if(this.t===this.config.attackAt+detectDelay){this.detectedAt=this.t;this.log(this.scenario.signal+'. Evidenza sintetica EV-001, confidenza convenzionale 0,75.','detection');}
   for(const p of this.pending.filter(p=>p.at<=this.t)){this.applied.push(p.id);this.log(`${p.id} attiva nel simulatore.`,'defense','defended');}this.pending=this.pending.filter(p=>p.at>this.t);
   for(const [world,fleet] of Object.entries(this.worlds)){
    const b=world==='defended'?this.benefits():{physical:0,virtual:0,cognitive:0};
    const attack=this.t>=this.config.attackAt;const effective=world==='defended'&&this.applied.some(id=>this.scenario.compatible.includes(id));
    for(let i=0;i<fleet.length;i++){
     const d=fleet[i],envelope=this.config.progressiveAttack?clamp((this.t-this.config.attackAt+1)/50,.1,1):1,sev=attack&&d.affected?this.config.intensity*envelope:0;
     const mitigation=effective?clamp(.25+.65*b.physical+.3*b.virtual):.08*b.virtual;
     const harm=sev*(1-mitigation),isolate=world==='defended'&&this.applied.includes('CM-003')&&d.affected;
     const penalty=isolate?.14:0;d.link=clamp(1-harm*(this.config.scenario==='link'?.9:.35));d.integrity=clamp(1-harm*.8);
     const rate=clamp(1-harm*.86-penalty,.08,1)*(.98+.02*this.noise(i));d.progress=clamp(d.progress+rate*.58,0,100);d.battery=clamp(d.battery-.23-(1-rate)*.1,0,100);
     const asset=Infra.assets[d.assetId];d.flightPhase=(d.flightPhase??((i*28+this.config.seed%19)*.022))+.022*rate;const phase=d.flightPhase;d.x=asset.x+Math.cos(phase)*(10+i*.35);d.y=asset.y+Math.sin(phase*1.17)*(8+i*.25);
     d.reportedX=clamp(d.x+(this.config.scenario==='gnss'||this.config.scenario==='telemetry'?harm*15:0),0,100);d.reportedY=clamp(d.y+harm*8,0,100);
     d.status=d.progress>=100?'Completato':isolate?'Isolato / autonomo':sev>.1?(effective?'Recupero':this.detectedAt===null?'Anomalia latente':'Degradato'):'Operativo';
     if(this.t%3===0){d.trail.push([d.x,d.y]);if(d.trail.length>45)d.trail.shift();}
    }
    for(const ev of Infra.update(this.infrastructure[world],fleet,this.config,this.t))this.log(ev.message,ev.type,world);
   }
   this.record();if(this.t===this.config.horizon)this.log('Esperimento concluso. Esporta il rapporto o reimposta la missione.','mission');return true;
  }
  metrics(world){const f=this.worlds[world];return {progress:avg(f.map(d=>d.progress)),available:f.filter(d=>d.link>.4&&d.integrity>.4).length,completed:f.filter(d=>d.progress>=100).length,battery:avg(f.map(d=>d.battery)),risk:risk(this.state(world))};}
  domains(){return [...new Set([...this.scenario.domains,...(Infra.profiles[this.config.infrastructure].ids.includes('port')?['Sea']:[])])];}
  record(){this.history.push({tick:this.t,baseline:this.metrics('baseline'),defended:this.metrics('defended'),infrastructure:{baseline:Infra.metrics(this.infrastructure.baseline),defended:Infra.metrics(this.infrastructure.defended)}});}
  report(){return {schema:'athena-drone-twin/2.0',type:'synthetic_simulation',kb:this.kb.metadata,config:this.config,tick:this.t,scenario:this.scenario.name,domains:this.domains(),infrastructureModel:Infra.model,infrastructureProfile:Infra.profiles[this.config.infrastructure],assetDefinitions:Infra.assets,assumptions:['Modello cinematico illustrativo 2D, senza telemetria reale o validazione aerodinamica.','Tick astratti. Tempi di attivazione compressi: minutes=8, hours=20, days=40 tick.','Efficacia delle contromisure e confidenza sono ipotesi didattiche, non risultati sperimentali.','Il rischio 0–100 e lo score di ranking sono proxy distinti, non probabilità.','Il modello non rappresenta collisioni, radiofrequenze, payload o impiego di armamenti.',...Infra.model.assumptions],scoring:this.kb.scoring,detectedAt:this.detectedAt,detectionLatency:this.detectedAt===null?null:this.detectedAt-this.config.attackAt,decisions:this.decisions,events:this.events,state:this.state(),results:{baseline:this.metrics('baseline'),defended:this.metrics('defended'),infrastructure:{baseline:Infra.metrics(this.infrastructure.baseline),defended:Infra.metrics(this.infrastructure.defended)}},history:this.history};}
 }
 const api={Simulation,scenarios,labels,score,risk,config};if(typeof module!=='undefined')module.exports=api;root.DroneTwin=api;
})(globalThis);
