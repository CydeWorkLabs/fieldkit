'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tools}=require('../core'); require('../books');
const run=(id,data=tools.get(id).sample,day='2026-12-29')=>tools.get(id).run(data,day);
const replace=(id,a,b)=>run(id,tools.get(id).sample.replace(a,b));

test('partial payments, disputes, exact due date, credit and duplicate',()=>{
  assert.match(run('invoices').summary,/700/);
  assert.equal(run('invoices',undefined,'2026-12-15').rows[2].action,'Due today');
  assert.equal(replace('invoices','450,50','1500,50').rows[2].action,'Reconcile credit');
  assert.throws(()=>replace('invoices','INV-82','INV-81'),/Duplicate/);
});
test('net settlement grouped exactly once',()=>{
  assert.equal(run('deposits').rows[0].difference,'$3.00');
  assert.throws(()=>replace('deposits','145.50','145.51'),/same deposit/);
});
test('balanced split, missing and duplicate evidence',()=>{
  assert.deepEqual(run('receipts').rows.map(x=>x.action),['Split balances','Find receipt','Check overclaim']);
  assert.throws(()=>replace('receipts','X2','X1'));
});
test('renewals use periods and notice cutoffs',()=>{
  const r=run('renewals');
  assert.match(r.note,/140/);assert.equal(r.rows[0].daysLeft,-2);
  assert.throws(()=>replace('renewals','monthly','weekly'));
});
test('cash delay crosses weeks and leaves debits in place',()=>{
  const r=run('cash');assert.equal(r.rows.length,13);assert.equal(r.rows[0].delayedClose,'-$300.00');
  assert.equal(r.rows[4].closing,r.rows[4].delayedClose);
  assert.throws(()=>replace('cash','2026-12-30','2026-12-27'));
});
