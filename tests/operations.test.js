'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tools}=require('../core'); require('../operations');
const run=(id,data=tools.get(id).sample,day='2026-12-29')=>tools.get(id).run(data,day);
const replace=(id,a,b)=>run(id,tools.get(id).sample.replace(a,b));

test('actual contribution includes overruns, avoids zero revenue division',()=>{
  assert.equal(run('margin').rows[0].actual,'$85.00');
  assert.equal(replace('margin','1800,1800','1800,0').rows[0].margin,'Unavailable');
  assert.throws(()=>replace('margin','1380','-1'));
});
test('suppression outranks dates and no future contacts',()=>{
  assert.equal(run('quotes').rows[0].action,'Do not contact');
  assert.equal(run('quotes').rows[1].action,'Review follow-up');
  assert.throws(()=>replace('quotes','2026-12-20','2027-01-02'));
});
test('lead costs include losses',()=>{
  assert.equal(run('leads').rows[1].net,'-$35.00');
  assert.throws(()=>replace('leads','lost,0','lost,10'));
});
test('approval requires a reference',()=>{
  assert.match(run('scope').summary,/180/);
  assert.equal(run('scope').rows[2].action,'Hold for evidence');
  assert.throws(()=>replace('scope','requested','agreed'));
});
test('waiting time is date-aware UTC and excludes customer waits',()=>{
  assert.equal(run('support').rows[0].minutesLeft,-30);
  assert.equal(run('support').rows[2].action,'No reply owed');
  assert.throws(()=>replace('support','16:40Z','16:40'));
});
