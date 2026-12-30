'use strict';
(function(F){
const {check,date,num,pick,unique,same,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Business',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
