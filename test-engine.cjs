const assert=require('node:assert/strict');require('./dist/athena-kb.js');const {Simulation,scenarios,score}=require('./dist/engine.js');const kb=globalThis.ATHENA_KB;
// Formula independent arithmetic and weights from the existing KB.
assert.equal(score({i_pos:{a:1},co_v:{c:1},l_v:{a:1}},{i_target:{a:0},co_app:{c:.5},l_target:{a:3}},kb.scoring.weights).score,1.025);
for(const name of Object.keys(scenarios)){
 const a=new Simulation(kb,{scenario:name}),b=new Simulation(kb,{scenario:name});assert.throws(()=>a.approve(a.scenario.candidates[0]));
 for(let i=0;i<45;i++){a.step();b.step();}assert.deepEqual(a.report(),b.report());assert(a.detectedAt>=30);
 const c=a.ranking().find(c=>c.compatible&&c.eligible);const d=a.approve(c.id);assert.equal(a.spent,c.cost);assert.throws(()=>a.approve(c.id));assert.equal(a.applied.length,0);
 while(a.t<d.activateAt-1)a.step();assert.equal(a.applied.length,0);a.step();assert(a.applied.includes(c.id));
 while(a.step()){}while(b.step()){}
 assert(a.metrics('defended').progress>a.metrics('baseline').progress,name+' must improve modeled progress');assert.equal(b.metrics('defended').progress,b.metrics('baseline').progress);assert.equal(a.metrics('baseline').progress,b.metrics('baseline').progress);
 assert.equal(a.history.length,241);assert(a.spent<=a.config.budget);assert.throws(()=>a.approve(a.scenario.candidates[0]));
 for(const v of a.history)for(const m of [v.baseline,v.defended])assert(m.progress>=0&&m.progress<=100&&m.risk>=0&&m.risk<=100);
 console.log(name, 'OK', 'baseline',a.metrics('baseline').progress.toFixed(1),'response',a.metrics('defended').progress.toFixed(1));
}
const low=new Simulation(kb,{budget:1});for(let i=0;i<50;i++)low.step();assert(low.ranking().every(c=>!c.eligible));assert.throws(()=>low.approve(low.scenario.candidates[0]));
const seedA=new Simulation(kb,{seed:1}),seedB=new Simulation(kb,{seed:2});seedA.step();seedB.step();assert.notDeepEqual(seedA.worlds,seedB.worlds);
console.log('Determinism, constraints, approval, activation delays, scenario effects and metric bounds: PASS');
