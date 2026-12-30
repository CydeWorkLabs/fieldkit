'use strict';
// Returning no exceptions only means that the declared rows passed these checks.
const policies={
  evidence:r=>r.action!=='Inspect logs',
  archive:r=>r.status!=='Metadata matches',
  cloud:r=>r.action!=='Check provider limits'||r.atRisk!=='$0.00'||r.unconfirmedJobs!==0,
  reruns:r=>r.attempts!==1||r.history!=='success',
  assist:r=>r.result!=='Both accepted'||!Number.isFinite(r.saved)||r.saved<=0,
  invoices:r=>!['Settled','Wait'].includes(r.action),
  renewals:r=>r.action!=='Schedule review'||r.change!=='$0.00'
};
function review(id,report){
  if(!Object.hasOwn(policies,id))throw Error('Review mode available for '+Object.keys(policies).join(', ')+'.');
  if(!report?.rows?.length) throw Error('No results to review.');
  const flags=[];
  report.rows.forEach((r,i)=>{if(policies[id](r))flags.push(i+1);});
  return {tool:id,decision:flags.length?'review':'no-flags',flaggedRows:flags,
    advisory:'Verify the underlying records before acting. This report grants no approval.',...report};
}
module.exports={review};
