'use strict';
const Fieldkit = (() => {
  const tools = new Map();
  function check(ok, message) { if (!ok) throw new Error(message); }
  function csv(source) {
    const rows = [];
    let row = [], field = '', state = 'plain';
    source = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    for (let i = 0; i <= source.length; i++) {
      const c = i === source.length ? '\n' : source[i];
      if (state === 'quoted') {
        if (c !== '"') field += c;
        else if (source[i+1] === '"') { field += '"'; i++; }
        else state = 'closed';
      } else if (c === ',' || c === '\n') {
        row.push(field); field = ''; state = 'plain';
        if (c === '\n') {
          if (row.length !== 1 || row[0].trim()) rows.push(row);
          row = [];
        }
      } else if (c === '"' && field === '' && state === 'plain') state = 'quoted';
      else {
        check(state !== 'closed' && c !== '"', 'Unexpected quote or text after a quoted field.');
        field += c;
      }
    }
    check(state !== 'quoted', 'Close the quoted field and try again.');
    check(rows.length > 1, 'Include a header and at least one record.');
    const headers = rows.shift().map(s => s.trim());
    check(headers.every(Boolean) && new Set(headers).size === headers.length, 'Use unique, named columns.');
    return rows.map((r,i) => {
      check(r.length === headers.length, 'Record '+(i+1)+' needs '+headers.length+' fields. Quote values containing commas.');
      return Object.fromEntries(headers.map((h,j) => [h, r[j]]));
    });
  }
  function exportCSV(rows) {
    if (!rows.length) return '';
    const headers = Object.keys(rows[0]);
    function quote(x) {
      let s = String(x);
      if (/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(s) && !/^-\d+(\.\d+)?$/.test(s)) s = "'"+s;
      return '"'+s.replace(/"/g,'""')+'"';
    }
    return [headers, ...rows.map(r=>headers.map(k=>r[k]))].map(r=>r.map(quote).join(',')).join('\r\n');
  }
  function date(s) {
    const t = Date.parse(s+'T00:00:00Z');
    check(/^[1-9]\d{3}-\d\d-\d\d$/.test(s) && Number.isFinite(t) && iso(t/86400000) === s, 'Use an actual YYYY-MM-DD date.');
    return t / 86400000;
  }
  const iso = days => new Date(days * 86400000).toISOString().slice(0,10);
  function num(s) {
    check(/^(0|[1-9]\d{0,7})$/.test(s),'Expected a nonnegative whole number up to 99,999,999.');
    return Number(s);
  }
  function cash(s) {
    check(/^-?(0|[1-9]\d{0,7})(\.\d{1,2})?$/.test(s), 'Use amounts like 1250.50 without commas or currency symbols.');
    const [w,f=''] = String(s).replace(/^-/,'').split('.');
    return (s[0]==='-' ? -1 : 1)*(100*Number(w)+Number(f.padEnd(2,'0')));
  }
  function amount(s) { const n=cash(s); check(n>=0,'Expected a nonnegative amount.'); return n; }
  const usd = n => {
    check(Number.isSafeInteger(n),'Amount outside the supported range.');
    return (n<0?'-':'')+'$'+Math.floor(Math.abs(n)/100).toLocaleString('en-US')+'.'+String(Math.abs(n)%100).padStart(2,'0');
  };
  const pick = allowed=>s=>{check(allowed.split('|').includes(s),'Choose one of '+allowed.replaceAll('|',', ')+'.');return s;};
  const yes = s=>pick('yes|no')(s)==='yes';
  const group=(rows,key)=>{
    const out=new Map();
    for (const row of rows) {const k=key(row); if(!out.has(k))out.set(k,[]);out.get(k).push(row);}
    return out;
  };
  function unique(rows,key) {
    check(group(rows,key).size===rows.length,'Duplicate identifier. Use one row per unique record or combination.');
  }
  function same(rows,key) {
    const first=rows[0][key];
    check(rows.every(x=>x[key]===first),'Expected the same '+key+' throughout this group.');
    return first;
  }
  const sum=(rows,fn)=>rows.reduce((n,r)=>n+fn(r),0);
  const report=(summary,rows,note)=>({summary,rows,note});
  function add(id,name,category,description,guide,sample,types,compute){
    check(!tools.has(id),'Duplicate tool');
    const columns=types && sample.split('\n')[0].split(',');
    const run=(source,asof)=>{
      check(typeof source==='string' && source.length<=5_000_000,'Input limit is five million characters. Split the export into complete groups.');
      const today=date(asof);
      if (!types) return compute(JSON.parse(source),today);
      const data=source.trimStart().startsWith('[') ? JSON.parse(source) : csv(source);
      check(Array.isArray(data)&&data.length>0&&data.length<=50000,'Supply 1 to 50,000 records.');
      const rows=data.map((r,i)=>{
        check(r && typeof r==='object'&&!Array.isArray(r),'Each record must be an object.');
        return Object.fromEntries(columns.map(k=>{
          try {
            check(Object.hasOwn(r,k),'Missing column.');
            const v=r[k];
            check(['string','number'].includes(typeof v),'Expected text or a number.');
            const s=String(v);
            check(s.trim()!=='' && s===s.trim(),'Value required. Remove surrounding whitespace.');
            return [k,types[k]?types[k](s):s];
          } catch(err){throw new Error('Record '+(i+1)+' · '+k+' · '+err.message);}
        }));
      });
      return compute(rows,today);
    };
    tools.set(id,{id,name,category,description,guide,sample,columns,run});
  }
  return {tools,add,check,csv,exportCSV,date,iso,num,cash,amount,usd,pick,yes,group,unique,same,sum,report};
})();
if (typeof module !== 'undefined') module.exports=Fieldkit;
