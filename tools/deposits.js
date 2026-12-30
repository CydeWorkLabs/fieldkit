'use strict';
(function(F){
const {cash,amount,usd,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
