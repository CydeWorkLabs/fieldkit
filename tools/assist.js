'use strict';
(function(F){
const {check,num,pick,yes,group,unique,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
add('assist','AI time comparison','Find out whether assistance still saved time after review and fixes.',
'Use matched tasks and identical acceptance standards. Enter all labor in whole minutes, including unsuccessful work. Alternate the method tried first. Failed pairs stay in total effort and are excluded from paired savings.',
`pair,first,manual_build,manual_review,manual_rework,manual_ok,ai_build,ai_review,ai_rework,ai_ok
Docs,ai,40,10,5,yes,14,12,8,yes
Parser,manual,35,10,0,yes,10,24,26,yes
Import,ai,48,12,6,yes,28,34,20,no`,
{first:pick('manual|ai'),manual_build:num,manual_review:num,manual_rework:num,manual_ok:yes,ai_build:num,ai_review:num,ai_rework:num,ai_ok:yes},rows=>{
  unique(rows,r=>r.pair);
  const paired=[];
  let manualTotal=0,aiTotal=0,manualCount=0,aiCount=0;
  const out=rows.map(r=>{
    const m=r.manual_build+r.manual_review+r.manual_rework,a=r.ai_build+r.ai_review+r.ai_rework;
    check(m>0&&a>0,'Include labor for both methods.');
    manualTotal+=m;aiTotal+=a;manualCount+=Number(r.manual_ok);aiCount+=Number(r.ai_ok);
    const ok=r.manual_ok&&r.ai_ok;
    if(ok)paired.push(m-a);
    return {pair:r.pair,first:r.first,manual:m,assisted:a,saved:ok?m-a:'Excluded',result:ok?'Both accepted':r.manual_ok?'Assisted failed':r.ai_ok?'Manual failed':'Both failed'};
  });
  paired.sort((a,b)=>a-b);
  const median=(paired[Math.floor((paired.length-1)/2)]+paired[Math.floor(paired.length/2)])/2;
  const rate=(m,n)=>n?(m/n).toFixed(1):'undefined';
  return report(paired.length?median+' median minutes saved across '+paired.length+' accepted pairs':'No mutually accepted pairs',out,
    'All effort per accepted task in minutes. Manual '+rate(manualTotal,manualCount)+' ('+manualCount+'/'+rows.length+'). Assisted '+rate(aiTotal,aiCount)+' ('+aiCount+'/'+rows.length+'). '+(group(rows,r=>r.first).size<2?'Order never alternated. ':'')+'Small or unmatched samples cannot establish causality.');
});
})(typeof module==='undefined'?Fieldkit:require('../core'));
