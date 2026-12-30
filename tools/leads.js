'use strict';
(function(F){
const {check,num,cash,amount,usd,pick,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'Unavailable';
add('leads','Lead channel yield','Account for lost proposals and acquisition effort by channel.',
'Use one row per lead in the same cohort. Allocate each campaign cost just once. Enter realized contribution after delivery costs, before acquisition. Use zero for lost or open leads.',
`lead,channel,status,contribution,minutes,hourly_cost,spend
A,Referral,won,610,60,70,0
B,Marketplace,lost,0,90,70,12
C,Marketplace,won,240,120,70,18
D,Referral,open,0,30,70,0`,
{status:pick('open|won|lost'),contribution:cash,minutes:num,hourly_cost:amount,spend:amount},rows=>{
  unique(rows,r=>r.lead);
  const out=Array.from(group(rows,r=>r.channel),([channel,set])=>{
    const won=set.filter(r=>r.status==='won').length,closed=set.filter(r=>r.status!=='open').length;
    const cost=sum(set,r=>{
      check(r.status==='won'||r.contribution===0,'Only won leads can carry contribution.');
      check(Number.isSafeInteger(r.minutes*r.hourly_cost),'Check labor inputs.');
      return r.spend+Math.round(r.minutes*r.hourly_cost/60);
    });
    return {channel,won,closed,open:set.length-closed,winRate:pct(won,closed),cost:usd(cost),net:usd(sum(set,r=>r.contribution)-cost),signal:closed<10?'Small cohort':'Compare cohorts'};
  });
  return report(out.length+' channel summaries',out,'Win rate uses closed leads. Open leads still incur costs. Ten closures is a review prompt, not statistical proof.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
