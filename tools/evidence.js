'use strict';
(function(F){
const {check,pick,yes,unique,same,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
const commit=s=>{check(/^[a-f0-9]{40}([a-f0-9]{24})?$/.test(s),'Supply a full lowercase Git object ID.');return s;};
add('evidence','Patch evidence','Check that each acceptance test failed on base and passed on the intended change.',
'Declare one row for every criterion, including missing tests. Enter full expected Git IDs and the IDs on the actual test logs. Use a dash for unknown IDs, tests or log references. Mark same_failure yes only after checking the base failure reason.',
`criterion,base,head,red_sha,green_sha,red_test,green_test,before,after,same_failure,red_log,green_log
adjacent,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,booking_7,booking_7,fail,pass,yes,R1,G1
overlap,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,1452b491aa0d534d75741c8b4eb0c9e28599d91a,1452b491aa0d534d75741c8b4eb0c9e28599d91a,booking_8,booking_8,fail,pass,yes,R2,G2
timezone,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,-,-,-,-,missing,missing,no,-,-`,
{base:commit,head:commit,red_sha:s=>s==='-'?s:commit(s),green_sha:s=>s==='-'?s:commit(s),before:pick('pass|fail|error|missing'),after:pick('pass|fail|error|missing'),same_failure:yes},rows=>{
  unique(rows,r=>r.criterion);
  check(same(rows,'base')!==same(rows,'head'),'Base and head must differ.');
  const out=rows.map(r=>{
    const gaps=[];
    if(r.red_sha!==r.base)gaps.push('base revision');
    if(r.green_sha!==r.head)gaps.push('head revision');
    if(r.red_test==='-'||r.red_test!==r.green_test)gaps.push('test identity');
    if(r.before!=='fail'||!r.same_failure)gaps.push('expected failure');
    if(r.after!=='pass')gaps.push('passing result');
    if(r.red_log==='-'||r.green_log==='-'||r.red_log===r.green_log)gaps.push('distinct logs');
    return {criterion:r.criterion,test:r.green_test,action:gaps.length?'Hold':'Inspect logs',missing:gaps.join(', ')||'None declared'};
  });
  return report(out.filter(r=>r.action==='Hold').length+' criteria on hold',out,'Checks the declared matrix only. Inspect logs, omitted criteria, test code and toolchain before approval.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
