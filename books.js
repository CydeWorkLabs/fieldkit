'use strict';
(function(F){
const {check,date,iso,num,cash,amount,usd,pick,yes,group,unique,same,sum,report}=F;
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
add('deposits','Payout reconciliation','Compare processor batches with the net deposit received.',
'One row per transaction, using positive amounts. Repeat the same bank deposit for each transaction in the batch. Enter a refund as a positive deduction. Split bank deposits need reconciliation first.',
`batch,transaction,gross,fee,refund,deposit
P-1,A,100,3,0,145.50
P-1,B,50,1.50,3,145.50
P-2,C,420,12,0,408`,
{gross:amount,fee:amount,refund:amount,deposit:cash},rows=>{
  unique(rows,r=>r.transaction);
  const out=Array.from(group(rows,r=>r.batch),([batch,set])=>{
    const deposit=same(set,'deposit'),net=sum(set,r=>r.gross-r.fee-r.refund);
    return {batch,transactions:set.length,net:usd(net),deposit:usd(deposit),difference:usd(deposit-net),action:net===deposit?'Matched':'Trace difference'};
  });
  return report(out.filter(x=>x.action!=='Matched').length+' batches to trace',out,'Difference equals bank deposit less expected net. Check reserves and timing before escalating.');
});
add('receipts','Missing evidence','Check missing records, reused receipts and splits that do not add up.',
'Use a stable receipt ID or a dash when absent. For a split, repeat the full receipt total on each expense. Keep reimbursements and refunds separate.',
`expense,receipt,claimed,receipt_total
X1,REC-A,32,50
X2,REC-A,18,50
X3,-,94,0
X4,REC-B,45,45
X5,REC-B,45,45`,
{claimed:amount,receipt_total:amount},rows=>{
  unique(rows,r=>r.expense);
  const out=Array.from(group(rows,r=>JSON.stringify([r.receipt,r.receipt==='-'?r.expense:''])),([,set])=>{
    const receipt=set[0].receipt,total=same(set,'receipt_total'),claimed=sum(set,r=>r.claimed);
    const action=receipt==='-'?'Find receipt':claimed>total?'Check overclaim':claimed<total?'Review partial allocation':set.length>1?'Split balances':'Balanced';
    return {receipt,expenses:set.map(r=>r.expense).join(', '),claimed:usd(claimed),document:receipt==='-'?'Missing':usd(total),action};
  });
  return report(out.filter(x=>!['Balanced','Split balances'].includes(x.action)).length+' records to check',out,'Amounts alone cannot prove a file exists or establish deductibility.');
});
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
add('cash','13-week cash timing','Find the first short week if customer payments arrive late.',
'Repeat the opening bank balance and delay assumption in each row. Enter signed events from the review date forward. Only positive receipts are delayed. Include every committed payment.',
`event,date,amount,opening,delay_days
I-7,2026-12-30,1500,900,14
Rent,2027-01-02,-1200,900,14
Tools,2027-01-09,-190,900,14
Work,2027-01-15,2400,900,14`,
{date,amount:cash,opening:cash,delay_days:num},(rows,t)=>{
  unique(rows,r=>r.event);
  const delay=same(rows,'delay_days'),opening=same(rows,'opening');
  check(rows.every(r=>r.date>=t),'Move earlier transactions into opening cash or update their dates.');
  const plan=Array(13).fill(0),stress=Array(13).fill(0);
  for(const r of rows){
    const i=Math.floor((r.date-t)/7),j=Math.floor((r.date-t+(r.amount>0?delay:0))/7);
    if(i<13)plan[i]+=r.amount;
    if(j<13)stress[j]+=r.amount;
  }
  let a=opening,b=a,first=null;
  const out=plan.map((n,i)=>{
    a+=n;b+=stress[i];
    const start=iso(t+7*i);
    if(b<0&&!first)first=start;
    return {start,net:usd(n),closing:usd(a),delayedNet:usd(stress[i]),delayedClose:usd(b),gap:usd(Math.max(0,-b))};
  });
  return report(first?'First delayed short week begins '+first:'No negative delayed week-end balance',out,'Opening '+usd(opening)+'. Delay '+delay+' days. Excludes events beyond 91 days and can miss intraday shortfalls.');
});
})(typeof module==='undefined'?Fieldkit:require('./core'));
