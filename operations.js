'use strict';
(function(F){
const {check,date,iso,num,cash,amount,usd,pick,yes,group,unique,same,sum,report}=F;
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
add('support','Customer reply queue','Prioritize waiting customers by promised response deadline.',
'Review at a specified UTC time on the date above. Enter elapsed-hour commitments in whole minutes. Use waiting when your team owes a reply. Holidays and business hours are excluded from this model.',
`ticket,status,received_utc,promise_minutes,review_time
H21,waiting,2026-12-28T16:30Z,1440,17:00
H22,customer,2026-12-26T15:00Z,60,17:00
H23,waiting,2026-12-29T16:40Z,60,17:00`,
{status:pick('waiting|customer|closed'),promise_minutes:num},(rows,t)=>{
  unique(rows,r=>r.ticket);
  function clock(s){check(/^([01]\d|2[0-3]):[0-5]\d$/.test(s),'Use UTC HH:MM.');return Number(s.slice(0,2))*60+Number(s.slice(3));}
  const now=t*1440+clock(same(rows,'review_time'));
  const out=rows.map(r=>{
    check(/^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/.test(r.received_utc),'Use YYYY-MM-DDTHH:MMZ.');
    const start=date(r.received_utc.slice(0,10))*1440+clock(r.received_utc.slice(11,16));
    check(start<=now,'Received time is in the future.');
    const left=start+r.promise_minutes-now;
    return {ticket:r.ticket,minutesLeft:r.status==='waiting'?left:'—',action:r.status!=='waiting'?'No reply owed':left<0?'Overdue':left<=60?'Due within hour':'Monitor'};
  }).sort((a,b)=>(Number(a.minutesLeft)|| (a.minutesLeft===0?0:Infinity))-(Number(b.minutesLeft)|| (b.minutesLeft===0?0:Infinity)));
  return report(out.filter(r=>r.action==='Overdue').length+' overdue replies',out,'Deadline estimate in UTC. Confirm the latest inbox state before replying.');
});
})(typeof module==='undefined'?Fieldkit:require('./core'));
