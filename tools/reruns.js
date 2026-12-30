'use strict';
(function(F){
const {check,num,pick,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
add('reruns','CI rerun cost','Measure repeated runner minutes and flag outcome changes.',
'Use one row per attempt from a single repository. Include every attempt from 1. Minutes are actual runner minutes or billed minutes on one consistent basis. Enter a full revision ID.',
`run,sha,attempt,minutes,result
100,1452b491aa0d534d75741c8b4eb0c9e28599d91a,1,6,failure
100,1452b491aa0d534d75741c8b4eb0c9e28599d91a,2,7,success
101,b51fff2bd5627e3aba76d6791a6420b65df210e1,1,12,failure
101,b51fff2bd5627e3aba76d6791a6420b65df210e1,2,4,cancelled`,
{attempt:num,minutes:num,result:pick('success|failure|cancelled')},rows=>{
  unique(rows,r=>JSON.stringify([r.run,r.attempt]));
  let repeat=0;
  const out=Array.from(group(rows,r=>r.run),([run,set])=>{
    const sha=same(set,'sha');
    check(/^[a-f0-9]{40}([a-f0-9]{24})?$/.test(sha),'Use full lowercase Git IDs.');
    set.sort((a,b)=>a.attempt-b.attempt);
    check(set.every((r,i)=>r.attempt===i+1),'Missing attempt or incorrect numbering.');
    const extra=sum(set.slice(1),r=>r.minutes);
    repeat+=extra;
    const flip=set.some(r=>r.result==='failure')&&set.some(r=>r.result==='success');
    return {run,revision:sha.slice(0,12),attempts:set.length,repeatedMinutes:extra,history:set.map(r=>r.result).join(' → '),action:flip?'Investigate flip':extra?'Review retry':'No repeat cost'};
  });
  return report(repeat+' repeated runner minutes',out,'Review event payloads, environment and failure logs. A flip is a lead. Repeated time may have been necessary.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
