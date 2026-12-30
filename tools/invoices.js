'use strict';
(function(F){
const {date,iso,amount,usd,yes,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
add('invoices','Invoice follow-up','Separate overdue balances from disputed invoices and credits.',
'One invoice per row. Include all payments and credits as of the review date. Check each candidate before sending a reminder.',
`invoice,customer,due,total,paid,credits,disputed
INV-81,Bluebird,2026-12-15,1200,450,50,no
INV-82,Cedar,2026-12-12,980,0,0,yes
INV-83,Bluff,2026-12-31,450,0,0,no
INV-84,Quartz,2026-12-01,210,210,0,no`,
{due:date,total:amount,paid:amount,credits:amount,disputed:yes},(rows,t)=>{
  unique(rows,r=>r.invoice);
  let total=0,held=0;
  const out=rows.sort((a,b)=>a.due-b.due).map(r=>{
    const bal=r.total-r.paid-r.credits, late=t-r.due;
    const action=bal<0?'Reconcile credit':!bal?'Settled':r.disputed?'Hold dispute':late>0?'Review reminder':late===0?'Due today':'Wait';
    if(action==='Review reminder')total+=bal;
    if(action==='Hold dispute')held+=bal;
    return {invoice:r.invoice,customer:r.customer,due:iso(r.due),daysLate:Math.max(late,0),balance:usd(bal),action};
  });
  return report(usd(total)+' overdue for review',out,usd(held)+' in disputes excluded. No reminders sent.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
