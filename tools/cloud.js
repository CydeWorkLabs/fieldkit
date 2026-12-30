'use strict';
(function(F){
const {check,date,iso,num,amount,usd,yes,group,unique,same,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
add('cloud','Cloud credit runway','Estimate what a set of concurrent jobs could cost beyond a credit pool.',
'One row per job. Repeat remaining pool balance, already committed cost and exclusive expiry date. Use a conservative hourly ceiling in USD, whole billed hours and an extra cost ceiling for storage and network. Mark eligible yes only with written coverage.',
`pool,job,balance,reserved,expires,start,hours,hourly,extra,eligible
Trial,Build,80,10,2027-01-15,2027-01-02,10,3,2,yes
Trial,Test,80,10,2027-01-15,2027-01-03,8,5,3,yes
Demo,Review,55,5,2027-01-08,2027-01-07,25,1,2,yes`,
{balance:amount,reserved:amount,expires:date,start:date,hours:num,hourly:amount,extra:amount,eligible:yes},(rows,t)=>{
  unique(rows,r=>JSON.stringify([r.pool,r.job]));
  const out=Array.from(group(rows,r=>r.pool),([pool,set])=>{
    const remaining=same(set,'balance')-same(set,'reserved'),end=same(set,'expires');
    let exposed=0,valid=0,uncertain=0;
    for(const r of set){
      check(r.hours>0&&r.start>=t,'Set a future or current start and a positive hour limit.');
      const cost=r.hours*r.hourly+r.extra;
      check(Number.isSafeInteger(cost),'Check the job limits.');
      if(!r.eligible||r.start+Math.ceil(r.hours/24)>=end){exposed+=cost;uncertain++;}
      else valid+=cost;
    }
    const gap=exposed+Math.max(0,valid-remaining);
    return {pool,expiresBefore:iso(end),freeCredits:usd(remaining),planned:usd(valid+exposed),unconfirmedJobs:uncertain,atRisk:usd(gap),action:gap||uncertain?'Hold':'Check provider limits'};
  });
  return report(out.filter(x=>x.action==='Hold').length+' credit pools on hold',out,'Conservative whole days. Jobs touching expiry count in full. This is a scenario, never a spending cap. Confirm balances, eligibility, taxes and shutdown controls separately.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
