'use strict';
(function(F){
const {unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
