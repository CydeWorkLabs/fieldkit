'use strict';
(function(F){
const {check,num,amount,usd,unique,same,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'Unavailable';
add('margin','Job margin','Compare the original quote with actual revenue and labor.',
'Use whole labor minutes including rework, loaded hourly cost and other costs. Use the same accounting basis throughout. Shared overhead is excluded unless allocated to each job.',
`job,quote,revenue,planned_minutes,actual_minutes,hourly_cost,planned_other,actual_other
Studio,1800,1800,900,1380,65,150,220
Lab,2200,2450,1200,1110,60,350,310`,
{quote:amount,revenue:amount,planned_minutes:num,actual_minutes:num,hourly_cost:amount,planned_other:amount,actual_other:amount},rows=>{
  unique(rows,r=>r.job);
  const labor=(mins,rate)=>{check(Number.isSafeInteger(mins*rate),'Check hours and hourly cost.');return Math.round(mins*rate/60);};
  let gross=0;
  const out=rows.map(r=>{
    const planned=r.quote-r.planned_other-labor(r.planned_minutes,r.hourly_cost);
    const actual=r.revenue-r.actual_other-labor(r.actual_minutes,r.hourly_cost);
    gross+=actual;
    return {job:r.job,planned:usd(planned),actual:usd(actual),change:usd(actual-planned),extraMinutes:r.actual_minutes-r.planned_minutes,margin:pct(actual,r.revenue),action:actual<0?'Review loss':actual<planned?'Trace erosion':'On plan or ahead'};
  });
  return report(usd(gross)+' actual contribution',out,'Negative extra minutes mean earlier completion. Labor is rounded to cents per job.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
