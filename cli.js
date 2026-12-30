#!/usr/bin/env node
'use strict';
const {readFileSync}=require('node:fs');
const {tools,exportCSV}=require('./core');
for(const name of ['books','operations','review','resources'])require('./'+name);
function main(args){
  if(!args.length||args[0]==='list'){
    for(const t of tools.values()) console.log(t.id.padEnd(12),t.name);
    return;
  }
  const t=tools.get(args.shift());
  if(!t)throw Error('Unknown check. Run node cli.js list.');
  if(args[0]==='sample'){console.log(t.sample);return;}
  const read=file=>readFileSync(file==='-'?0:file,'utf8').replace(/^\uFEFF/,'');
  const csv=args.at(-1)==='--csv';
  if(csv)args.pop();
  const day=args.shift();
  let source;
  if(t.id==='locks'&&args.length===2){
    source=JSON.stringify({before:JSON.parse(read(args[0])),after:JSON.parse(read(args[1]))});
  }else{
    if(!day||args.length!==1)throw Error('Expected check YYYY-MM-DD FILE [--csv]. Use - for standard input.');
    source=read(args[0]);
  }
  const result=t.run(source,day);
  console.log(csv?exportCSV(result.rows):JSON.stringify(result,null,2));
}
try {main(process.argv.slice(2));}
catch(e){console.error(e instanceof SyntaxError?'Invalid JSON. Check quoting and commas.':e.message);process.exitCode=2;}
