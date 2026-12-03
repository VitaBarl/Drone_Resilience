'use strict';
const assert=require('node:assert/strict');require('./dist/athena-kb.js');const {Exercise}=require('./dist/exercise.js'),P=require('./dist/poc-assessment.js'),kb=globalThis.ATHENA_KB;
const criterion=(r,id)=>r.criteria.find(c=>c.id===id);
function run(options={},guided=true){const x=new Exercise(kb,options);while(x.t<x.sim.config.horizon){if(guided)x.guidedDecision();x.step();}return x;}
const start=new Exercise(kb,{}),a=P.build(start);assert.equal(a.complete,false);assert.equal(a.timing.detectionTicks,null);assert.equal(a.timing.firstDecisionTicks,null);assert.equal(a.serviceLoss.baseline,0);assert.equal(criterion(a,'approval_gate').status,'pending');assert.equal(criterion(a,'service_effect').status,'pending');
const reordered={};for(const k of Object.keys(start.sim.config).reverse())reordered[k]=start.sim.config[k];assert.equal(P.configId(reordered),a.configId);assert.notEqual(P.configId({...reordered,seed:43}),a.configId);
for(const scenario of ['gnss','link','identity','telemetry']){
 const x=run({scenario}),r=P.build(x);assert(r.complete);assert.equal(r.schema,'athena-poc/1.0');assert(r.criteria.every(c=>c.status==='pass'),scenario+': '+JSON.stringify(r.criteria));assert(r.serviceLoss.baseline>r.serviceLoss.defended);assert(r.decisions.scripted>0);assert.equal(r.decisions.operator,0);assert.equal(r.timing.detectionTicks,8);assert.equal(r.timing.firstDecisionTicks,8);assert.deepEqual(r,P.build(run({scenario})));assert.equal(r.configId,P.configId(x.sim.config));
 // A decision may not claim an evidence item that had not been released.
 x.sim.decisions[0].evidence_ids.push('EV-FUTURE');assert.equal(criterion(P.build(x),'evidence_release').status,'fail');assert.equal(criterion(P.build(x),'approval_gate').status,'fail');
 console.log(scenario,'PoC criteria and deterministic result: PASS');
}
const noBudget=P.build(run({budget:1}));assert.equal(noBudget.decisions.count,0);assert.equal(noBudget.serviceLoss.avoided,0);assert.equal(criterion(noBudget,'budget').status,'pass');assert.equal(criterion(noBudget,'service_effect').status,'fail');assert.equal(criterion(noBudget,'decision_trace').status,'pending');
const independent=P.build(run({independentVerification:true}));assert.equal(independent.serviceLoss.baseline,0);assert.equal(independent.serviceLoss.defended,0);assert.equal(criterion(independent,'service_effect').applicable,false);assert.equal(criterion(independent,'service_effect').status,'pending');assert.equal(independent.effectOutcome,'not_applicable');
const noCondition=P.build(run({criticalCondition:false}));assert.equal(noCondition.serviceLoss.avoided,0);assert.equal(criterion(noCondition,'service_effect').applicable,false);assert.equal(noCondition.effectOutcome,'not_applicable');
const pending=new Exercise(kb,{});pending.advanceTo(80);pending.approve('CM-003','Verifica test');assert.equal(criterion(P.build(pending),'decision_trace').status,'pending');assert.equal(P.build(pending).timing.firstApplicationTicks,null);pending.advanceTo(96);assert.equal(criterion(P.build(pending),'decision_trace').status,'pass');assert.equal(P.build(pending).decisions.operator,1);assert.equal(P.build(pending).timing.firstApplicationTicks,24);assert.equal(P.build(pending).timing.firstVerificationTicks,32);
pending.trace=pending.trace.filter(e=>e.step!=='verify');assert.equal(criterion(P.build(pending),'decision_trace').status,'fail');
const future=new Exercise(kb,{});future.advanceTo(72);future.frames.at(-1).availableEvidence.push('EV-002');assert.equal(criterion(P.build(future),'evidence_release').status,'fail');
// Hand-checked integral: 100 -> 80 over 2 ticks is 20 percentage-points*tick.
const integral=new Exercise(kb,{});integral.sim.history=[{tick:0,infrastructure:{baseline:{service:100},defended:{service:100}}},{tick:2,infrastructure:{baseline:{service:80},defended:{service:90}}}];assert.equal(P.build(integral).serviceLoss.baseline,20);assert.equal(P.build(integral).serviceLoss.defended,10);assert.equal(P.build(integral).serviceLoss.avoided,10);
console.log('Incomplete, provenance violations, trace completeness, budget, no-loss configurations and integral semantics: PASS');
