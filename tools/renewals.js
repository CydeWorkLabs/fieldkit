'use strict';
(function(F){
const {check,date,iso,num,amount,usd,pick,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
add('renewals','Renewal calendar','See notice dates and how much the next price changes annual spend.',
'Enter the upcoming charge and prior charge per billing period. Use monthly or yearly. Verify the contract, cutoff hour and taxes separately.',
`service,renewal,notice_days,period,prior,next
Render,2027-01-14,14,monthly,45,60
Hosting,2027-01-06,10,yearly,220,180
Email,2027-04-01,30,monthly,7,7`,
{renewal:date,notice_days:num,period:pick('monthly|yearly'),prior:amount,next:amount},(rows,t)=>{
  unique(rows,r=>r.service);
  let delta=0,budget=0;
  const out=rows.map(r=>{
    const deadline=r.renewal-r.notice_days,m=r.period==='monthly'?12:1;
    check(r.notice_days<=3650,'Check notice days.');
    const change=(r.next-r.prior)*m;
    delta+=change;budget+=r.next*m;
    return {service:r.service,noticeBy:iso(deadline),daysLeft:deadline-t,renewal:iso(r.renewal),annual:usd(r.next*m),change:usd(change),action:r.renewal<t?'Refresh record':deadline<t?'Confirm options':deadline-t<=30?'Decide now':'Schedule review'};
  }).sort((a,b)=>a.daysLeft-b.daysLeft);
  return report(usd(budget)+' annualized at listed prices',out,usd(delta)+' change versus prior prices. Refresh stale records before relying on this estimate.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
