'use strict';
(function(F){
const {check,date,iso,num,cash,amount,usd,unique,same,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
