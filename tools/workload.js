'use strict';
(function(F){
const {check,date,num,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
add('workload','Review capacity','Estimate weekly completions needed to clear an open queue.',
'Use consecutive, complete seven-day intervals for one team, oldest first. Repeat today’s backlog and target weeks. Arrivals include reopened work. Completions should include closures.',
`week,arrivals,completed,backlog,target_weeks
2026-12-07,12,8,24,4
2026-12-14,9,10,24,4
2026-12-21,15,9,24,4`,
{week:date,arrivals:num,completed:num,backlog:num,target_weeks:num},(rows,t)=>{
  const count=same(rows,'target_weeks'),backlog=same(rows,'backlog');
  check(count>=1&&count<=52&&rows.length>=2,'Use at least two intervals and a 1–52 week target.');
  check(rows.every((r,i)=>r.week+7<=t&&(!i||r.week===rows[i-1].week+7)),'Use consecutive, completed weeks in ascending order.');
  const incoming=sum(rows,r=>r.arrivals)/rows.length,done=sum(rows,r=>r.completed)/rows.length;
  const need=Math.ceil(incoming+backlog/count);
  const out=Array.from({length:count},(_,i)=>({week:i+1,currentTrend:Math.max(0,Math.ceil(backlog+(incoming-done)*(i+1))),atTargetRate:Math.max(0,Math.ceil(backlog+(incoming-need)*(i+1)))}));
  return report(need+' completions per week to clear the queue',out,'Observed '+incoming.toFixed(1)+' arrivals and '+done.toFixed(1)+' completions per week. Assumes steady flow and comparable work sizes.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
