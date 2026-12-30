'use strict';
(function(F){
const {check,amount,usd,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
