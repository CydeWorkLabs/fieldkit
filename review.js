'use strict';
(function(F){
const {check,date,iso,num,cash,amount,usd,pick,yes,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
const commit=s=>{check(/^[a-f0-9]{40}([a-f0-9]{24})?$/.test(s),'Supply a full lowercase Git object ID.');return s;};
add('evidence','Patch evidence','Check that each acceptance test failed on base and passed on the intended change.',
'Declare one row for every criterion, including missing tests. Enter full expected Git IDs and the IDs on the actual test logs. Use a dash for unknown IDs, tests or log references. Mark same_failure yes only after checking the base failure reason.',
`criterion,base,head,red_sha,green_sha,red_test,green_test,before,after,same_failure,red_log,green_log
adjacent,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,booking_7,booking_7,fail,pass,yes,R1,G1
overlap,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,1452b491aa0d534d75741c8b4eb0c9e28599d91a,1452b491aa0d534d75741c8b4eb0c9e28599d91a,booking_8,booking_8,fail,pass,yes,R2,G2
timezone,1452b491aa0d534d75741c8b4eb0c9e28599d91a,b51fff2bd5627e3aba76d6791a6420b65df210e1,-,-,-,-,missing,missing,no,-,-`,
{base:commit,head:commit,red_sha:s=>s==='-'?s:commit(s),green_sha:s=>s==='-'?s:commit(s),before:pick('pass|fail|error|missing'),after:pick('pass|fail|error|missing'),same_failure:yes},rows=>{
  unique(rows,r=>r.criterion);
  check(same(rows,'base')!==same(rows,'head'),'Base and head must differ.');
  const out=rows.map(r=>{
    const gaps=[];
    if(r.red_sha!==r.base)gaps.push('base revision');
    if(r.green_sha!==r.head)gaps.push('head revision');
    if(r.red_test==='-'||r.red_test!==r.green_test)gaps.push('test identity');
    if(r.before!=='fail'||!r.same_failure)gaps.push('expected failure');
    if(r.after!=='pass')gaps.push('passing result');
    if(r.red_log==='-'||r.green_log==='-'||r.red_log===r.green_log)gaps.push('distinct logs');
    return {criterion:r.criterion,test:r.green_test,action:gaps.length?'Hold':'Inspect logs',missing:gaps.join(', ')||'None declared'};
  });
  return report(out.filter(r=>r.action==='Hold').length+' criteria on hold',out,'Checks the declared matrix only. Inspect logs, omitted criteria, test code and toolchain before approval.');
});
add('triage','Maintainer queue','Find neglected pull requests and distinguish the next person to act.',
'Use open pull requests only. Last review is the latest substantive human review date or a dash. Set ready to no for a draft. Supply updated activity separately from review time.',
`pr,opened,updated,reviewed,ready,blocked
45,2026-12-04,2026-12-28,-,yes,no
46,2026-12-14,2026-12-24,2026-12-22,yes,no
47,2026-12-27,2026-12-28,-,no,no`,
{opened:date,updated:date,reviewed:s=>s==='-'?null:date(s),ready:yes,blocked:yes},(rows,t)=>{
  unique(rows,r=>r.pr);
  const out=rows.map(r=>{
    check(r.opened<=r.updated&&r.updated<=t&&(r.reviewed===null||(r.reviewed>=r.opened&&r.reviewed<=r.updated)),'Check the PR timeline.');
    const age=t-r.opened;
    const action=!r.ready?'Draft':r.blocked?'Resolve blocker':r.reviewed===null?'First review':r.updated>r.reviewed?'Inspect new activity':'Already reviewed';
    return {pr:r.pr,ageDays:age,quietDays:t-r.updated,action};
  });
  const priority=['First review','Resolve blocker','Inspect new activity','Already reviewed','Draft'];
  out.sort((a,b)=>priority.indexOf(a.action)-priority.indexOf(b.action)||b.ageDays-a.ageDays);
  return report(out.filter(r=>r.action==='First review').length+' need a first review',out,'A comment can change the activity date. Confirm that code actually changed.');
});
add('repro','Reproduction checklist','Return specific gaps in structured issue reports.',
'Use summaries without private data. Use a dash for missing fields. This checks presence only. A reviewer must still reproduce the behavior safely.',
`issue,version,environment,steps,expected,actual
81,2.1,macOS,Open saved draft,Draft restored,Blank screen
82,-,Windows,-,Single line,N/A`,
{},rows=>{
  unique(rows,r=>r.issue);
  const out=rows.map(r=>{
    const missing=['version','environment','steps','expected','actual'].filter(k=>/^(?:-|n\/?a|none|unknown|todo|tbd|\?+)$/i.test(r[k]));
    if(r.expected===r.actual&&!missing.includes('actual'))missing.push('difference in behavior');
    return {issue:r.issue,gaps:missing.length,request:missing.length?'Please add '+missing.join(', ')+'.':'Try reproducing locally'};
  });
  return report(out.filter(r=>r.gaps).length+' reports need detail',out,'Suggestions only. No issues were posted, labeled or closed.');
});
add('ownership','Review coverage','Locate code areas with thin human review coverage.',
'One human approval per component, change and reviewer. Use aliases. Include a row with dashes for change, reviewer and date to list an area with zero reviews. Exclude bots and self-approval.',
`area,change,reviewer,date
Parser,P4,Oak,2026-12-10
Parser,P4,Elm,2026-12-11
Storage,P6,Fir,2026-12-22
Import,-,-,-`,
{date:s=>s==='-'?null:date(s)},(rows,t)=>{
  unique(rows,r=>JSON.stringify([r.area,r.change,r.reviewer]));
  const out=Array.from(group(rows,r=>r.area),([area,set])=>{
    for(const r of set)check(r.date===null?r.change==='-'&&r.reviewer==='-':r.date<=t&&r.change!=='-'&&r.reviewer!=='-','Use complete review rows or three dashes.');
    const live=set.filter(r=>r.date!==null&&t-r.date<90),people=group(live,r=>r.reviewer);
    let biggest=0;for(const p of people.values())biggest=Math.max(biggest,p.length);
    return {area,reviewers:people.size,approvals:live.length,largestShare:live.length?Math.round(100*biggest/live.length)+'%':'—',
      action:people.size<2?'Train backup':biggest/live.length>0.8?'Rotate reviews':'Maintain coverage'};
  });
  return report(out.filter(x=>x.action!=='Maintain coverage').length+' areas to cover',out,'Last 90 calendar days inclusive. This measures recorded participation, not expertise or performance.');
});
add('workload','Review capacity','Estimate weekly completions needed to clear an open queue.',
'Use consecutive, complete seven-day intervals for one team, oldest first. Repeat today’s backlog and target weeks. Arrivals include reopened work. Completions should include closures.',
`week,arrivals,completed,backlog,target_weeks
2026-12-07,12,8,24,4
2026-12-14,9,10,24,4
2026-12-21,15,9,24,4`,
{week:date,arrivals:num,completed:num,backlog:num,target_weeks:num},(rows,t)=>{
  const count=same(rows,'target_weeks'),backlog=same(rows,'backlog');
  check(count>=1&&count<=52&&rows.length>=2,'Use at least two intervals and a 1–52 week target.');
  check(rows.every((r,i)=>r.week+7<=t&&(!i||r.week===rows[i-1].week+7)),'Use consecutive, completed weeks in ascending order.');
  const incoming=sum(rows,r=>r.arrivals)/rows.length,done=sum(rows,r=>r.completed)/rows.length;
  const need=Math.ceil(incoming+backlog/count);
  const out=Array.from({length:count},(_,i)=>({week:i+1,currentTrend:Math.max(0,Math.ceil(backlog+(incoming-done)*(i+1))),atTargetRate:Math.max(0,Math.ceil(backlog+(incoming-need)*(i+1)))}));
  return report(need+' completions per week to clear the queue',out,'Observed '+incoming.toFixed(1)+' arrivals and '+done.toFixed(1)+' completions per week. Assumes steady flow and comparable work sizes.');
});
})(typeof module==='undefined'?Fieldkit:require('./core'));
