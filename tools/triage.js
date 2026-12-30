'use strict';
(function(F){
const {check,date,yes,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
