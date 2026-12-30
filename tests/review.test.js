'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tools}=require('../core'); require('../review');
const run=(id,data=tools.get(id).sample,day='2026-12-29')=>tools.get(id).run(data,day);
const replace=(id,a,b)=>run(id,tools.get(id).sample.replace(a,b));

test('wrong SHA, wrong test, environmental failure and omitted rows stay on hold',()=>{
  assert.deepEqual(run('evidence').rows.map(r=>r.action),['Inspect logs','Hold','Hold']);
  for(const [x,y] of [['booking_7','unrelated'],['fail,pass','error,pass'],['yes,R1','no,R1'],['R1,G1','R1,R1']])assert.equal(replace('evidence',x,y).rows[0].action,'Hold');
  assert.throws(()=>replace('evidence','adjacent','overlap'));
});
test('draft and post-review activity differ from unreviewed',()=>{
  assert.deepEqual(run('triage').rows.map(r=>r.action),['First review','Inspect new activity','Draft']);
  assert.throws(()=>replace('triage','2026-12-04','2026-12-29'));
});
test('placeholder and indistinguishable outcomes request clarification',()=>{
  assert.equal(run('repro').rows[1].gaps,3);
  assert.equal(replace('repro','Blank screen','Draft restored').rows[0].gaps,1);
  assert.throws(()=>replace('repro','81,','82,'));
});
test('coverage includes empty components and excludes old approvals',()=>{
  assert.deepEqual(run('ownership').rows.map(x=>x.reviewers),[2,1,0]);
  assert.equal(replace('ownership','2026-12-10','2026-07-01').rows[0].reviewers,1);
  assert.throws(()=>replace('ownership','Import,-','Import,P3'));
});
test('weekly target includes arrivals and rejects gaps',()=>{
  assert.equal(run('workload').rows.at(-1).currentTrend,36);
  assert.equal(run('workload').rows.at(-1).atTargetRate,0);
  assert.throws(()=>replace('workload','2026-12-14','2026-12-15'));
});
