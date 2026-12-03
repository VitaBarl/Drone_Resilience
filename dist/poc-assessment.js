(function(root){
 'use strict';
 const mean=v=>v.reduce((sum,n)=>sum+n,0)/(v.length||1);
 const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
 function configId(config){let hash=2166136261;for(const c of stable(config)){hash^=c.charCodeAt(0);hash=Math.imul(hash,16777619)>>>0;}return 'POC-'+hash.toString(16).padStart(8,'0').toUpperCase();}
 const eps=1e-8;
 function build(exercise){
  const sim=exercise.sim,c=sim.config,t=exercise.t,complete=t>=c.horizon,decisions=sim.decisions||[],trace=exercise.trace||[],evidence=exercise.evidence||[],frames=exercise.frames||[],history=sim.history||[];
  const lookup=new Map(evidence.map(e=>[e.id,e])),criteria=[];
  const item=(id,label,status,detail,refs,applicable=true)=>criteria.push({id,label,status,detail,evidence:refs,applicable});
  const checkIds=(ids,at)=>Array.isArray(ids)&&ids.every(id=>lookup.has(id)&&lookup.get(id).availableAt<=at);
  const releaseErrors=[];
  for(const f of frames)if(!checkIds(f.availableEvidence,f.tick))releaseErrors.push('frame:T'+f.tick);
  for(const e of trace)if(e.evidence_ids&&!checkIds(e.evidence_ids,e.tick))releaseErrors.push('trace:'+e.step+'@T'+e.tick);
  for(const d of decisions)if(!checkIds(d.evidence_ids,d.tick))releaseErrors.push('decision:'+d.id+'@T'+d.tick);
  if(evidence.some(e=>!Number.isFinite(e.observedAt)||!Number.isFinite(e.availableAt)||e.observedAt>e.availableAt)||lookup.size!==evidence.length)releaseErrors.push('evidence:timestamps_or_ids');
  const released=evidence.filter(e=>e.availableAt<=t);
  item('evidence_release','Separazione delle evidenze',releaseErrors.length?'fail':released.length?'pass':'pending',releaseErrors.length?'Rilevati riferimenti a evidenze inesistenti o non ancora disponibili.':released.length?'Nessun frame difensivo, passaggio ATHENA o decisione anticipa la disponibilità delle evidenze.':'Attendere il primo rilascio di evidenze per esercitare il controllo.',releaseErrors.length?releaseErrors:['frames:T0–T'+t,'evidence:'+released.map(e=>e.id).join(',')]);
  const gateErrors=decisions.filter(d=>sim.detectedAt===null||d.tick<sim.detectedAt+8||!Array.isArray(d.evidence_ids)||!d.evidence_ids.length||!checkIds(d.evidence_ids,d.tick));
  item('approval_gate','Decisione dopo evidenza e valutazione',gateErrors.length?'fail':decisions.length?'pass':'pending',gateErrors.length?'Una decisione precede il completamento del ciclo o non ha provenienza valida.':decisions.length?'Ogni scelta segue l’allerta di almeno 8 tick e cita evidenze già ricevute.':'Nessuna decisione ancora esercitata; il criterio non dimostra l’efficacia della risposta.',decisions.map(d=>'decision:'+d.id+'@T'+d.tick));
  const calculated=decisions.reduce((sum,d)=>sum+d.cost,0),ids=decisions.map(d=>d.id),budgetValid=Number.isFinite(calculated)&&calculated<=c.budget+eps&&Math.abs(calculated-sim.spent)<eps&&new Set(ids).size===ids.length&&decisions.every(d=>Number.isFinite(d.cost)&&d.cost>=0);
  item('budget','Budget e unicità delle misure',budgetValid?'pass':'fail',budgetValid?'Spesa cumulativa '+sim.spent+' su '+c.budget+'; nessuna misura selezionata due volte.':'Spesa, somma dei costi o unicità delle misure non coerenti.',['config:budget','decisions:cost','state:spent']);
  const traceErrors=[],tracePending=[];
  for(const d of decisions){
   const applies=trace.filter(e=>e.step==='apply'&&e.message.startsWith(d.id+' ')&&e.tick===d.activateAt);
   const verifies=trace.filter(e=>e.step==='verify'&&e.verification?.id===d.id&&e.tick===d.activateAt+8);
   const assessments=(exercise.verifications||[]).filter(v=>v.id===d.id&&v.tick===d.activateAt+8);
   if(t<d.activateAt)tracePending.push(d.id+':application');else if(applies.length!==1||!sim.applied.includes(d.id))traceErrors.push(d.id+':application');
   if(t<d.activateAt+8)tracePending.push(d.id+':verification');else if(verifies.length!==1||assessments.length!==1)traceErrors.push(d.id+':verification');
  }
  item('decision_trace','Applicazione e verifica tracciate',traceErrors.length?'fail':!decisions.length||tracePending.length?'pending':'pass',traceErrors.length?'Manca una registrazione di applicazione o verifica già dovuta.':!decisions.length?'Nessuna misura ancora selezionata.':tracePending.length?'Attivazione o verifica non ancora maturata per tutte le misure.':'Ogni misura selezionata ha un’attivazione e una verifica prima/dopo; l’esito può richiedere rivalutazione.',traceErrors.length?traceErrors:tracePending.length?tracePending:decisions.map(d=>'trace:'+d.id+'@T'+d.activateAt+'/T'+(d.activateAt+8)));
  const service=world=>mean(Object.values(sim.infrastructure[world]).map(a=>a.service));
  const services={baseline:service('baseline'),defended:service('defended')};services.deltaPp=services.defended-services.baseline;
  const integrate=world=>{let total=0;for(let i=1;i<history.length;i++){const a=history[i-1],b=history[i],dt=b.tick-a.tick;if(dt>0)total+=dt*((100-a.infrastructure[world].service)+(100-b.infrastructure[world].service))/2;}return total;};
  const serviceLoss={baseline:integrate('baseline'),defended:integrate('defended')};serviceLoss.avoided=serviceLoss.baseline-serviceLoss.defended;serviceLoss.unit='punti percentuali × tick';serviceLoss.method='Integrale trapezoidale della perdita media di capacità sui soli asset attivi; valori convenzionali.';
  let effectStatus='pending',effectApplicable=true,effectDetail,effectOutcome='not_assessed';
  if(!c.criticalCondition){effectApplicable=false;effectOutcome='not_applicable';effectDetail='Condizione critica disattivata: il confronto non esercita la perdita di servizio.';}
  else if(!complete)effectDetail='Valutabile alla fine dei '+c.horizon+' tick: il risultato parziale non dimostra l’efficacia.';
  else if(serviceLoss.baseline<=eps){effectApplicable=false;effectOutcome='not_applicable';effectDetail='La baseline non perde capacità in questa configurazione; nessun beneficio di continuità attribuibile alla risposta.';}
  else{effectStatus=decisions.length&&serviceLoss.avoided>eps?'pass':'fail';effectOutcome=effectStatus==='pass'?'improved':'no_improvement';effectDetail=effectStatus==='pass'?'Perdita cumulata inferiore nel mondo con risposta. Beneficio illustrativo interno al modello, non efficacia sul campo.':'Nessuna riduzione della perdita cumulata dimostrata nella configurazione eseguita.';}
  item('service_effect','Continuità del servizio nel modello',effectStatus,effectDetail,['history:infrastructure:T0–T'+t],effectApplicable);
  const first=decisions[0]||null,firstApply=trace.filter(e=>e.step==='apply'&&e.status==='complete').sort((a,b)=>a.tick-b.tick)[0],firstVerify=[...(exercise.verifications||[])].sort((a,b)=>a.tick-b.tick)[0];
  return {schema:'athena-poc/1.0',type:'synthetic_poc_assessment',modelVersion:c.modelVersion||null,configId:configId(c),configIdMethod:'FNV-1a 32 bit su configurazione ordinata; identificatore di confronto non crittografico.',config:{...c},tick:t,horizon:c.horizon,complete,scenario:sim.scenario.name,services,serviceLoss,effectOutcome,timing:{detectionTicks:sim.detectedAt===null?null:sim.detectedAt-c.attackAt,firstDecisionTicks:first&&sim.detectedAt!==null?first.tick-sim.detectedAt:null,firstApplicationTicks:firstApply?firstApply.tick-c.attackAt:null,firstVerificationTicks:firstVerify?firstVerify.tick-c.attackAt:null,absoluteTick:{attack:c.attackAt,detection:sim.detectedAt,firstDecision:first?.tick??null,firstApplication:firstApply?.tick??null,firstVerification:firstVerify?.tick??null},definitions:{detectionTicks:'Dall’alterazione del modello alla prima allerta',firstDecisionTicks:'Dalla prima allerta alla prima scelta',firstApplicationTicks:'Dall’alterazione alla prima applicazione effettivamente tracciata',firstVerificationTicks:'Dall’alterazione alla prima verifica effettivamente tracciata',unit:'tick; 5 secondi simulati per tick, non tempi operativi validati'}},decisions:{count:decisions.length,scripted:decisions.filter(d=>d.decision_origin==='scripted').length,operator:decisions.filter(d=>d.decision_origin==='operator').length,spent:sim.spent,budget:c.budget},criteria,assumptions:['Dati, territorio, flotta e osservazioni sintetici. Parametri non calibrati su impianti reali.','ATHENA è supporto decisionale supervisionato; nessun comando verso droni, apparati radio o attuatori OT reali.','Il confronto è controfattuale: stesso scenario, seed e condizioni esterne; varia soltanto la risposta.','Le scelte del percorso guidato sono scripted; non sono validazioni di un operatore.','I criteri verificano proprietà del software e risultati convenzionali del modello; non certificano la prontezza operativa.']};
 }
 const api={build,configId};if(typeof module!=='undefined')module.exports=api;root.PoCAssessment=api;
})(globalThis);
