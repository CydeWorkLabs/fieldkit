'use strict';
(function(F){
const {check,date,iso,num,amount,usd,pick,yes,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
add('quotes','Quote follow-up','Find open proposals worth reviewing before they expire.',
'Use the latest customer contact date, or the sent date if there was no reply. Wait at least follow_days. Permission must come from your own records. Never upload names.',
`quote,status,expires,last_contact,follow_days,contact_allowed,value
Q11,open,2027-01-03,2026-12-20,5,yes,1600
Q12,open,2026-12-30,2026-12-10,5,no,2400
Q13,won,2027-01-04,2026-12-27,5,yes,800`,
{status:pick('open|won|lost'),expires:date,last_contact:date,follow_days:num,contact_allowed:yes,value:amount},(rows,t)=>{
  unique(rows,r=>r.quote);
  const out=rows.sort((a,b)=>a.expires-b.expires).map(r=>{
    check(r.last_contact<=t,'Last contact must be on or before the review date.');
    return {quote:r.quote,value:usd(r.value),expiry:iso(r.expires),idleDays:t-r.last_contact,
      action:r.status!=='open'?'Closed':!r.contact_allowed?'Do not contact':r.expires<t?'Expired':t-r.last_contact>=r.follow_days?'Review follow-up':'Wait'};
  });
  return report(out.filter(r=>r.action==='Review follow-up').length+' quotes ready for review',out,'No messages sent. Values represent offers, not booked sales.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
