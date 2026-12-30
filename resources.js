'use strict';
(function(F){
const {check,date,iso,num,cash,amount,usd,pick,yes,group,unique,same,sum,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
const digest=s=>{check(/^[0-9a-fA-F]{64}$/.test(s),'Supply a SHA-256 digest in hexadecimal.');return s.toLowerCase();};
const bytes=s=>{check(/^\d{1,15}$/.test(s),'Use a byte length up to 15 digits.');return Number(s);};
add('archive','Archive verification','Compare two file inventories and flag missing or changed objects.',
'Stack the source and copy inventories. Use the same relative paths with forward slashes. Use private yes only after checking access. The tool never reads or deletes the files.',
`side,path,bytes,sha256,private
source,assets/one.png,120,aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa,yes
copy,assets/one.png,120,aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa,yes
source,frames/two.png,880,bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb,yes
copy,frames/two.png,880,cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc,yes
source,notes.pdf,892,dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd,yes`,
{side:pick('source|copy'),bytes,sha256:digest,private:yes},rows=>{
  unique(rows,r=>JSON.stringify([r.side,r.path]));
  const keys=new Map();
  for(const r of rows){
    check(!/[\\:\x00-\x1f]/.test(r.path)&&r.path.split('/').every(p=>p!=='.'&&p!=='..'&&p!==''),'Use safe relative paths.');
    const k=r.path.normalize('NFC').toLowerCase();
    check(!keys.has(k)||keys.get(k)===r.path,'Case or normalization collision. Resolve ambiguous paths first.');
    keys.set(k,r.path);
  }
  let total=0n;
  const out=Array.from(group(rows,r=>r.path),([path,set])=>{
    const a=set.find(r=>r.side==='source'),b=set.find(r=>r.side==='copy');
    const status=!a?'Copy only':!b?'Missing copy':!b.private?'Check sharing':a.bytes!==b.bytes?'Size mismatch':a.sha256!==b.sha256?'Hash mismatch':'Metadata matches';
    if(status==='Metadata matches')total+=BigInt(a.bytes);
    return {path,sourceBytes:a?.bytes??'—',copyBytes:b?.bytes??'—',status};
  });
  return report(out.filter(x=>x.status!=='Metadata matches').length+' exceptions across '+out.length+' paths',out,total.toLocaleString('en-US')+' bytes matched in supplied records. Verify independent hashes, permissions and restore before any cleanup.');
});
add('cloud','Cloud credit runway','Estimate what a set of concurrent jobs could cost beyond a credit pool.',
'One row per job. Repeat remaining pool balance, already committed cost and exclusive expiry date. Use a conservative hourly ceiling in USD, whole billed hours and an extra cost ceiling for storage and network. Mark eligible yes only with written coverage.',
`pool,job,balance,reserved,expires,start,hours,hourly,extra,eligible
Trial,Build,80,10,2027-01-15,2027-01-02,10,3,2,yes
Trial,Test,80,10,2027-01-15,2027-01-03,8,5,3,yes
Demo,Review,55,5,2027-01-08,2027-01-07,25,1,2,yes`,
{balance:amount,reserved:amount,expires:date,start:date,hours:num,hourly:amount,extra:amount,eligible:yes},(rows,t)=>{
  unique(rows,r=>JSON.stringify([r.pool,r.job]));
  const out=Array.from(group(rows,r=>r.pool),([pool,set])=>{
    const remaining=same(set,'balance')-same(set,'reserved'),end=same(set,'expires');
    let exposed=0,valid=0,uncertain=0;
    for(const r of set){
      check(r.hours>0&&r.start>=t,'Set a future or current start and a positive hour limit.');
      const cost=r.hours*r.hourly+r.extra;
      check(Number.isSafeInteger(cost),'Check the job limits.');
      if(!r.eligible||r.start+Math.ceil(r.hours/24)>=end){exposed+=cost;uncertain++;}
      else valid+=cost;
    }
    const gap=exposed+Math.max(0,valid-remaining);
    return {pool,expiresBefore:iso(end),freeCredits:usd(remaining),planned:usd(valid+exposed),unconfirmedJobs:uncertain,atRisk:usd(gap),action:gap||uncertain?'Hold':'Check provider limits'};
  });
  return report(out.filter(x=>x.action==='Hold').length+' credit pools on hold',out,'Conservative whole days. Jobs touching expiry count in full. This is a scenario, never a spending cap. Confirm balances, eligibility, taxes and shutdown controls separately.');
});
add('reruns','CI rerun cost','Measure repeated runner minutes and flag outcome changes.',
'Use one row per attempt from a single repository. Include every attempt from 1. Minutes are actual runner minutes or billed minutes on one consistent basis. Enter a full revision ID.',
`run,sha,attempt,minutes,result
100,1452b491aa0d534d75741c8b4eb0c9e28599d91a,1,6,failure
100,1452b491aa0d534d75741c8b4eb0c9e28599d91a,2,7,success
101,b51fff2bd5627e3aba76d6791a6420b65df210e1,1,12,failure
101,b51fff2bd5627e3aba76d6791a6420b65df210e1,2,4,cancelled`,
{attempt:num,minutes:num,result:pick('success|failure|cancelled')},rows=>{
  unique(rows,r=>JSON.stringify([r.run,r.attempt]));
  let repeat=0;
  const out=Array.from(group(rows,r=>r.run),([run,set])=>{
    const sha=same(set,'sha');
    check(/^[a-f0-9]{40}([a-f0-9]{24})?$/.test(sha),'Use full lowercase Git IDs.');
    set.sort((a,b)=>a.attempt-b.attempt);
    check(set.every((r,i)=>r.attempt===i+1),'Missing attempt or incorrect numbering.');
    const extra=sum(set.slice(1),r=>r.minutes);
    repeat+=extra;
    const flip=set.some(r=>r.result==='failure')&&set.some(r=>r.result==='success');
    return {run,revision:sha.slice(0,12),attempts:set.length,repeatedMinutes:extra,history:set.map(r=>r.result).join(' → '),action:flip?'Investigate flip':extra?'Review retry':'No repeat cost'};
  });
  return report(repeat+' repeated runner minutes',out,'Review event payloads, environment and failure logs. A flip is a lead. Repeated time may have been necessary.');
});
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
const deps=m=>['dependencies','devDependencies','optionalDependencies','peerDependencies'].flatMap(k=>{
  const obj=m[k]??{};
  check(obj&&typeof obj==='object'&&!Array.isArray(obj),'Invalid dependency map.');
  return Object.keys(obj).map(n=>'node_modules/'+n);
});
add('locks','Dependency change review','Compare two npm lockfiles, including integrity-only changes.',
'Paste an object with before and after set to npm package-lock v2 or v3 objects. The CLI can combine two files. Root-declared paths count as direct. Inspect workspace links and changed sources separately.',
JSON.stringify({before:{lockfileVersion:3,packages:{'':{dependencies:{atlas:'1.0.0'}},'node_modules/atlas':{version:'1.0.0',integrity:'old'},'node_modules/leaf':{version:'2.0.0'}}},
 after:{lockfileVersion:3,packages:{'':{dependencies:{atlas:'1.0.0'}},'node_modules/atlas':{version:'1.0.0',integrity:'new'},'node_modules/leaf':{version:'2.1.0'}}}},null,2),
null,data=>{
  const parse=lock=>{
    check([2,3].includes(lock?.lockfileVersion)&&lock.packages&&Object.hasOwn(lock.packages,''),'Expected npm lock v2 or v3 with a root package.');
    const entries=new Map(Object.entries(lock.packages));
    for(const entry of entries.values())check(entry&&typeof entry==='object'&&!Array.isArray(entry),'Invalid package entry.');
    return {entries,direct:new Set(deps(entries.get('')))};
  };
  const a=parse(data?.before),b=parse(data?.after);
  const out=[];
  for(const path of new Set([...a.entries.keys(),...b.entries.keys()])){
    if(path==='')continue;
    const x=a.entries.get(path),y=b.entries.get(path);
    const changes=[];
    if(!x||!y)changes.push(x?'removed':'added');
    else for(const k of ['version','integrity','resolved','link','hasInstallScript'])if(x[k]!==y[k])changes.push(k);
    if(a.direct.has(path)!==b.direct.has(path))changes.push('root declaration');
    if(changes.length)out.push({path,scope:b.direct.has(path)||(!y&&a.direct.has(path))?'Root direct':path.startsWith('node_modules/')?'Other installed':'Workspace',before:x?.version??'—',after:y?.version??'—',changes:changes.join(', ')});
  }
  return report(out.length+' changed package paths',out,'Checks installed versions, origin, integrity, link, install-script flags and direct membership. Range-only and dependency-edge edits need a separate manifest review.');
});
})(typeof module==='undefined'?Fieldkit:require('./core'));
