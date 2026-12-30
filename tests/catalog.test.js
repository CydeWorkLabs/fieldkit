'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {tools}=require('../index');
const {readdirSync}=require('node:fs');
const path=require('node:path');
test('each check has one separately distributable implementation',()=>{
  assert.equal(tools.size,20);
  const disk=readdirSync(path.join(__dirname,'..','tools')).sort();
  assert.deepEqual(disk,Array.from(tools.keys(),id=>id+'.js').sort());
});
for(const [id,t] of tools) test(id+' returns usable rows and rejects broken exports',()=>{
  const result=t.run(t.sample,'2026-12-29');
  assert.ok(result.rows.length && result.summary && result.note);
  assert.throws(()=>t.run('bad\ninput','2026-12-29'));
  if(t.columns && id!=='workload')assert.throws(()=>t.run(t.sample+'\n'+t.sample.split('\n')[1],'2026-12-29'));
});
