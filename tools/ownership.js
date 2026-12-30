'use strict';
(function(F){
const {check,date,group,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
