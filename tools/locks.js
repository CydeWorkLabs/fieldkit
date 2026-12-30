'use strict';
(function(F){
const {check,report}=F;
const add=(id,name,...rest)=>F.add(id,name,'Developers',...rest);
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
