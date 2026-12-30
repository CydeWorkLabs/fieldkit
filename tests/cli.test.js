'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const call=(args,input)=>spawnSync(process.execPath,['cli.js',...args],{input,encoding:'utf8',cwd:require('node:path').resolve(__dirname,'..')});
test('output contains a report, CSV can be piped, invalid input fails closed',()=>{
  assert.equal(call(['list']).stdout.trim().split('\n').length,20);
  const sample=call(['margin','sample']).stdout;
  assert.equal(JSON.parse(call(['margin','2026-12-29','-'],sample).stdout).rows[0].actual,'$85.00');
  assert.match(call(['margin','2026-12-29','-','--csv'],sample).stdout,/^"job"/);
  const bad=call(['margin','2026-12-29','-'],'bad');
  assert.equal(bad.status,2);assert.equal(bad.stdout,'');
});
