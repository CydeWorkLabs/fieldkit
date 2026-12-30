'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const all=[...Fieldkit.tools.values()];
  const examples='2026-12-29';
  const drafts=new Map();
  let current,category='All',output,revision=0;
  const today=()=>new Date().toISOString().slice(0,10);
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
  const index=t=>String(all.indexOf(t)+1).padStart(2,'0');
  function invalidate(){
    revision++;
    output=null;
    $('brief').hidden=true;
    $('results').hidden=true;
    $('error').hidden=true;
    $('source').removeAttribute('aria-invalid');
    $('table').replaceChildren();
    $('kind').textContent=(current.columns?'CSV or JSON array':'Two lockfiles in JSON')+
      ($('source').value===current.sample?'   /   Example data':'   /   Your input');
  }
  function showError(message){
    invalidate();
    $('error').textContent=message;
    $('error').hidden=false;
    $('source').setAttribute('aria-invalid','true');
    $('source').focus();
  }
  function run(focus){
    invalidate();
    try{
      const result=current.run($('source').value,$('date').value);
      $('context').textContent=($('source').value===current.sample?'Example':'Report')+'  /  '+$('date').value+'  /  '+result.rows.length+' rows';
      $('headline').textContent=result.summary;
      $('brief').textContent=($('source').value===current.sample?'Example  /  ':'Report  /  ')+result.summary;
      $('brief').hidden=false;
      $('note').textContent=result.note;
      const rows=result.rows;
      if(rows.length){
        const keys=Object.keys(rows[0]);
        const head=$('table').createTHead().insertRow();
        for(const key of keys){
          const th=node('th',key.replace(/[A-Z]/g,l=>' '+l.toLowerCase()));th.scope='col';head.append(th);
        }
        const body=$('table').createTBody();
        for(const row of rows.slice(0,250)){
          const tr=body.insertRow();
          for(const key of keys)tr.insertCell().textContent=row[key];
        }
      }
      $('limit').textContent=rows.length>250?'First 250 rows shown. Download the CSV for all rows.':'';
      $('download').disabled=!rows.length;
      $('download').hidden=!rows.length;
      $('results').hidden=false;
      output=rows;
      if(focus)$('headline').focus();
    }catch(e){
      showError(e instanceof SyntaxError?'Invalid JSON. Check the brackets, commas and quotation marks.':e.message);
    }
  }
  function list(){
    const filter=$('filter').value.toLowerCase().trim();
    const matches=all.filter(t=>(category==='All'||category===t.category)&&
      [t.name,t.description,t.id,...(t.columns||[])].join(' ').toLowerCase().includes(filter));
    $('list').replaceChildren();
    $('mobile').replaceChildren();
    const none=new Option(matches.length?'Choose a tool':'No matches','');
    none.disabled=true;
    $('mobile').add(none);
    for(const t of matches){
      const b=node('button','');
      b.append(node('small',index(t)),node('span',t.name));
      b.setAttribute('aria-current',String(current===t));
      b.onclick=()=>select(t,true);
      $('list').append(b);
      $('mobile').add(new Option(index(t)+'   '+t.name,t.id));
    }
    $('mobile').value=matches.includes(current)?current.id:'';
    $('matches').textContent=matches.length?matches.length+' of '+all.length+' tools':'No matches. Clear filters to retry.';
    for(const button of document.querySelectorAll('[data-cat]'))button.setAttribute('aria-pressed',String(button.dataset.cat===category));
  }
  function select(t,focus){
    if(current)drafts.set(current.id,[$('source').value,$('date').value]);
    current=t;
    $('single').href='https://www.cydeworklabs.com/fieldkit/'+t.id+'/';
    $('solo').href='https://github.com/CydeWorkLabs/fieldkit/releases/download/v0.1.0/fieldkit-'+t.id+'.zip';
    if(focus && all.length>1 && location.hash!=='#'+t.id) location.hash=t.id;
    document.title=t.name+' • Fieldkit • CydeWork Labs';
    $('name').textContent=t.name;
    $('label').textContent=t.category+'  /  '+index(t);
    $('desc').textContent=t.description;
    $('guide').textContent=t.guide;
    [$('source').value,$('date').value]=drafts.get(t.id)||[t.sample,examples];
    list();invalidate();
    if($('source').value===t.sample)run(false);
    if(focus)$('work').focus();
  }
  function save(s,ext,stem){
    const link=document.createElement('a');
    const u=URL.createObjectURL(new Blob([s],{type:ext==='csv'?'text/csv;charset=utf-8':'application/json'}));
    link.href=u;link.download=current.id+'-'+stem+'.'+ext;link.click();
    setTimeout(()=>URL.revokeObjectURL(u),30000);
  }
  function replaceAllowed(){
    return !$('source').value||$('source').value===current.sample||confirm('Replace the current edits for this tool?');
  }
  $('filter').oninput=list;
  for(const button of document.querySelectorAll('[data-cat]'))button.onclick=()=>{category=button.dataset.cat;list();};
  $('clear').onclick=()=>{$('filter').value='';category='All';list();$('filter').focus();};
  $('mobile').onchange=e=>select(Fieldkit.tools.get(e.target.value),true);
  $('sample').onclick=()=>{if(replaceAllowed()){$('source').value=current.sample;$('date').value=examples;run(false);}};
  $('reset').onclick=()=>{if(replaceAllowed()){$('source').value='';$('date').value=today();invalidate();$('source').focus();}};
  $('template').onclick=()=>save(current.sample,current.columns?'csv':'json','example');
  $('brief').onclick=()=>$('headline').focus();
  $('download').onclick=()=>{if(output?.length)save(Fieldkit.exportCSV(output),'csv',$('date').value);};
  $('go').onclick=()=>run(true);
  $('source').oninput=invalidate;$('date').oninput=invalidate;
  $('load').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file||!replaceAllowed())return;
    invalidate();
    const version=revision;
    if(file.size>5000000)return showError('Use a CSV or JSON file under 5 MB. Keep complete groups together.');
    try{
      const s=await file.text();
      if(version!==revision)return;
      if(s.includes('\0'))return showError('Select a UTF-8 CSV or JSON file.');
      $('source').value=s;
      $('date').value=today();
      invalidate();$('date').focus();
    }catch{if(version===revision)showError('Could not read that file. Select a local UTF-8 copy or paste its contents.');}
  };
  const requested=()=>Fieldkit.tools.get(location.hash.slice(1));
  if(all.length===1){
    document.querySelector('aside').hidden=true;
    document.querySelector('.layout').classList.add('single');
    $('single').hidden=true;
    $('kit').hidden=true;
    $('all').hidden=false;
    $('label').hidden=true;
  }
  addEventListener('hashchange',()=>{
    const t=requested();
    if(t && t!==current)select(t,false);
  });
  select(requested()||all[0],false);
})();
