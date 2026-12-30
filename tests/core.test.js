'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {cash,amount,usd,csv,date,exportCSV}=require('../core');
test('CSV preserves quoted line breaks and escaped quotes',()=>{
  assert.deepEqual(csv('\uFEFFid,desc\r\nA,"B,""C""\nD"'),[{id:'A',desc:'B,"C"\nD'}]);
  for(const s of ['x,x\n1,2','a,b\nc','x\n"unfinished','x\n"foo"bar'])assert.throws(()=>csv(s));
});
test('neutralize spreadsheet formulas including whitespace prefixes',()=>{
  for(const x of ['=0','@A',' +SUM(A1)','\t-alt'])assert.equal(csv(exportCSV([{x}]))[0].x,"'"+x);
});
test('dates use UTC, money uses cents',()=>{
  assert.equal(date('2028-03-01')-date('2028-02-28'),2);
  assert.throws(()=>date('2026-02-29'));
  assert.equal(usd(cash('0.10')+cash('0.20')),'$0.30');
  assert.equal(cash('-0.01'),-1);
  for(const x of ['-3','4.555','', '1e2'])assert.throws(()=>amount(x));
});
