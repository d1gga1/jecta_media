import json,sys,os,glob
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ref=json.load(open('i18n/it.json'))
IGN={('meta','dec'),('slug',)}
def walk(a,b,path,errs):
  if isinstance(a,dict):
    if not isinstance(b,dict): errs.append(path+' not dict');return
    for k in a:
      if k in('dec','slug'):continue
      if k not in b: errs.append(f'{path}.{k} missing');continue
      walk(a[k],b[k],f'{path}.{k}',errs)
  elif isinstance(a,list):
    if not isinstance(b,list) or len(a)!=len(b): errs.append(f'{path} len {len(a)}!={len(b) if isinstance(b,list) else "?"}');return
    for i,(x,y) in enumerate(zip(a,b)): walk(x,y,f'{path}[{i}]',errs)
  else:
    if not isinstance(b,str) or not b.strip(): errs.append(path+' empty')
files=sys.argv[1:] or sorted(glob.glob('i18n/*.json'))
for f in files:
  try: d=json.load(open(f))
  except Exception as e: print(f,'JSON ERROR',e);continue
  e=[];walk(ref,d,'',e)
  if '{n}' not in d['types']['openN']: e.append('openN {n}')
  if '{job}' not in d['three']['working']: e.append('{job}')
  if '{email}' not in d['contact']['sent_text']: e.append('{email}')
  if d['statement'].count('[')!=4: e.append('statement brackets')
  if [s['id'] for s in d['services']]!=[s['id'] for s in ref['services']]: e.append('ids')
  print(os.path.basename(f),'OK' if not e else e[:8])
