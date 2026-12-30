'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tools}=require('../index');
const {review}=require('../review');
const {spawnSync}=require('node:child_process');
const cli=require.resolve('../cli');
const date='2026-12-29';
for(const [id,flagged] of Object.entries({evidence:[2,3],assist:[2,3],cloud:[1,2],archive:[2,3],invoices:[2,3],renewals:[1,2],reruns:[1,2]})){
  test(id+' surfaces exceptions as one-based report rows',()=>{
    const tool=tools.get(id);
    const result=review(id,tool.run(tool.sample,date));
    assert.equal(result.decision,'review');
    assert.deepEqual(result.flaggedRows,flagged);
  });
}
test('a cancelled attempt with zero billed minutes still needs review',()=>{
  const t=tools.get('reruns'),s=t.sample.split('\n').slice(0,2).join('\n').replace('6,failure','0,cancelled');
  assert.equal(review('reruns',t.run(s,date)).decision,'review');
});
test('empty reports and missing policy are errors',()=>{
  assert.throws(()=>review('archive',{rows:[]}));
  assert.throws(()=>review('unknown',{rows:[{}]}));
});
test('report, review, malformed and unflagged exit codes are distinct',()=>{
  const input=tools.get('evidence').sample;
  const run=(input,...flags)=>spawnSync(process.execPath,[cli,'evidence',date,'-',...flags],{encoding:'utf8',input});
  assert.equal(run(input).status,0);
  const hold=run(input,'--review');
  assert.equal(hold.status,1);
  assert.equal(JSON.parse(hold.stdout).decision,'review');
  const clean=run(input.split('\n').slice(0,2).join('\n'),'--review');
  assert.equal(clean.status,0);
  assert.equal(JSON.parse(clean.stdout).decision,'no-flags');
  assert.equal(run('','--review').status,2);
  assert.equal(run(input,'--review','--csv').status,2);
});
