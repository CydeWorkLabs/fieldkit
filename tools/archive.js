'use strict';
(function(F){
const {check,pick,yes,group,unique,same,report}=F;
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
})(typeof module==='undefined'?Fieldkit:require('../core'));
