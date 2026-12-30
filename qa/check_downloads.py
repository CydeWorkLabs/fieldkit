from pathlib import Path
import json,subprocess as sp,sys,zipfile
base=Path(sys.argv[1])
assert len(list((base/'downloads').glob('*.zip')))==21
for z in sorted((base/'downloads').glob('*.zip')):
 with zipfile.ZipFile(z) as f:
  assert f.testzip() is None
  f.extractall(base/'extract')
 p=base/'extract'/z.stem
 def cli(*args,s=None,rc=0):
  run=sp.run(['node','cli.js',*args],cwd=p,input=s,capture_output=True)
  assert run.returncode==rc,(z,run.stderr)
  return run.stdout
 ids=[x.split()[0] for x in cli('list').decode().splitlines()]
 assert len(ids)==(20 if z.stem=='fieldkit' else 1)
 assert sorted(ids)==sorted(x.stem for x in (p/'tools').glob('*.js'))
 for k in ids:
  sample=cli(k,'sample')
  assert json.loads(cli(k,'2026-12-29','-',s=sample))['rows']
  cli(k,'2026-12-29','-',s=b'bad data',rc=2)
 print(z.stem,len(ids))
