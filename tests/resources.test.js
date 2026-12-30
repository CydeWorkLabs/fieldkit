'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tools}=require('../core'); require('../resources');
const run=(id,data=tools.get(id).sample,day='2026-12-29')=>tools.get(id).run(data,day);
const replace=(id,a,b)=>run(id,tools.get(id).sample.replace(a,b));

test('hash equality alone is insufficient for archive comparison',()=>{
  assert.equal(run('archive').rows[0].status,'Metadata matches');
  assert.equal(run('archive').rows[1].status,'Hash mismatch');
  assert.equal(run('archive').rows[2].status,'Missing copy');
  assert.equal(replace('archive','yes\nsource,frames','no\nsource,frames').rows[0].status,'Check sharing');
  assert.throws(()=>replace('archive','assets/','../'));
});
test('pools share credits, expiry holds jobs and inconsistent balances fail',()=>{
  assert.equal(run('cloud').rows[0].atRisk,'$5.00');
  assert.equal(run('cloud').rows[1].atRisk,'$27.00');
  assert.throws(()=>replace('cloud','Build,80','Build,99'));
});
test('reruns include cancels but do not label them flips',()=>{
  assert.match(run('reruns').summary,/11 repeated/);
  assert.equal(run('reruns').rows[1].action,'Review retry');
  assert.throws(()=>replace('reruns',',2,7',',3,7'));
  assert.throws(()=>replace('reruns','1452b491aa0d534d75741c8b4eb0c9e28599d91a','b51fff2bd5627e3aba76d6791a6420b65df210e1'));
});
test('rework reverses one apparent saving and failures stay in total effort',()=>{
  const r=run('assist');assert.equal(r.rows[1].saved,-15);assert.match(r.summary,/^3 median/);
  assert.match(r.note,/88.0/);assert.equal(r.rows[2].saved,'Excluded');
  assert.throws(()=>replace('assist','34,20','34,-1'));
});
test('same version with new integrity, indirect upgrade and unsupported format',()=>{
  const r=run('locks');assert.equal(r.rows[0].changes,'integrity');
  assert.equal(r.rows[1].scope,'Other installed');
  assert.throws(()=>run('locks','{"before":{},"after":{}}'));
  const d=JSON.parse(tools.get('locks').sample);
  assert.equal(run('locks',JSON.stringify({before:d.after,after:d.after})).rows.length,0);
});
