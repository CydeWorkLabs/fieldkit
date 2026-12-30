'use strict';
(function(F){
const {check,num,amount,usd,pick,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
add('scope','Scope change register','Find work that lacks recorded approval before it consumes capacity.',
'One row per change. Use a reference code for approval evidence or a dash when missing. Rate is the proposed hourly bill rate. Record total minutes already worked.',
`change,status,approval,worked_minutes,estimated_minutes,rate
C7,approved,REF-1,30,90,90
C8,requested,-,120,240,90
C9,approved,-,0,75,80`,
{status:pick('approved|requested|declined'),worked_minutes:num,estimated_minutes:num,rate:amount},rows=>{
  unique(rows,r=>r.change);
  let risk=0;
  const out=rows.map(r=>{
    const ok=r.status==='approved'&&r.approval!=='-';
    check(Number.isSafeInteger(r.worked_minutes*r.rate),'Check minutes and rate.');
    const value=Math.round(r.worked_minutes*r.rate/60);
    if(!ok)risk+=value;
    return {change:r.change,worked:r.worked_minutes,overEstimate:Math.max(0,r.worked_minutes-r.estimated_minutes),unconfirmed:usd(ok?0:value),
      action:r.status==='declined'?'Stop and reconcile':!ok?'Hold for evidence':r.worked_minutes>r.estimated_minutes?'Review overrun':'Approval recorded'};
  });
  return report(usd(risk)+' worked without recorded approval',out,'Bill-rate exposure only. Check the agreement and approval itself before billing.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
