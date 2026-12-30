"""Dependency-free checks against the approved v1 Markdown schema and repository invariants."""

import collections,datetime,json,re,subprocess,sys
from pathlib import Path
from urllib.parse import urlsplit,unquote
from check_handoff import check_handoff
def unique(pairs):
 result=dict(pairs); assert len(result)==len(pairs);return result
def load(s):return json.loads(s,object_pairs_hook=unique)
def shape(d,required,optional=''):
 keys=set(required.split());assert keys<=d.keys()<=keys|set(optional.split()),d.keys()
def enum(v,values):assert v in values.split(),v
def uid(v):assert re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*',v)
def string(v):assert isinstance(v,str) and v
def date(v):
 if v is not None: assert datetime.date.fromisoformat(v).isoformat()==v
def url(v,endpoint=False):
 u=urlsplit(v)
 assert u.scheme in ('https','http') and u.hostname and u.username is None and u.password is None
 if endpoint:assert not (u.query or u.fragment)
files=subprocess.check_output(
 ['git','ls-files','-z','-c','-o','--exclude-standard'],text=True
).rstrip('\0').split('\0')
privacy_patterns = {
 'personal home path': r'(?<![\w])/(?:users|home)/[\w.~-]+|/(?:private/)?var/root(?:/|\b)|[a-z]:[\\/]+(?:users|documents and settings)[\\/]+[\w.~-]+',
 'absolute checkout path': r'(?<![\w:/])/(?:[\w.-]+/)+comic-finder(?:/|\b)|(?<!\w)[a-z]:[\\/]+(?:[\w.-]+[\\/]+)+comic-finder(?:[\\/]|\b)',
 'fixed temporary path': r'/(?:private/)?var/folders/[\w.-]+|/(?:private/)?tmp/[\w.-]+|[a-z]:[\\/]+(?:[\w.-]+[\\/]+)*temp[\\/]+[\w.-]+',
 'local hostname URL': r'\b(?:https?|ssh)://[\w.-]+\.(?:local|lan|home\.arpa)(?![\w.-])',
 'private key marker': r'-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----',
}
privacy_checks = [(category, re.compile(pattern, re.I)) for category, pattern in privacy_patterns.items()]
# Regression for URL schemes ending in a letter followed by ://.
checkout = re.compile(privacy_patterns['absolute checkout path'], re.I)
assert not checkout.search('https://github.com/example/comic-finder/actions/runs/123')
for sample in (r'C:\Work\PROJECT\src', 'D:/projects/PROJECT/', '/work/projects/PROJECT/src'):
 assert checkout.search(sample.replace("PROJECT", "Comic-Finder"))
privacy_violations = []
for file in files:
 path = Path(file)
 if not path.is_file() or path.is_symlink():
  continue
 for number, line in enumerate(path.read_bytes().decode('utf-8', errors='replace').splitlines(), 1):
  decoded = unquote(unquote(line))
  for category, pattern in privacy_checks:
   if pattern.search(decoded):
    privacy_violations.append(f'{file}:{number} ({category})')
if privacy_violations:
 sys.exit('Privacy and portability check failed:\n' + '\n'.join(privacy_violations))
print('Passed: repository privacy and portability checks.')

links=0
def link(ref,src,base=Path('.')):
 global links
 if re.match(r'^\w+:',ref):return
 file,_,anchor=unquote(ref).partition('#')
 p=base/file if file else src
 assert p.is_file(),(src,ref)
 if anchor:
  heads=collections.Counter();anchors=set()
  for heading in re.findall(r'^#{1,6} (.+)$',p.read_text(),re.M):
   slug=''.join(c for c in heading.lower() if c.isalnum() or c in ' _-').replace(' ','-')
   anchors.add(slug+(f'-{heads[slug]}' if heads[slug] else ''));heads[slug]+=1
  assert anchor in anchors,(src,ref)
 links+=1
for file in files:
 p=Path(file)
 if p.suffix=='.md':
  for ref in re.findall(r'\]\(([^ )\n]+)\)',p.read_text()):link(ref,p,p.parent)
print(f'Passed: session handoff names base revision {check_handoff()[:12]}.')
p=Path('data/dealers.json')
live=load(p.read_text())
# Pin the reachable historical seed blob so the reference survives commit-history rewrites.
seed=load(subprocess.check_output(['git','cat-file','blob','31492a5ea0ccabe8be625ae0fe6d37d6a3264a1e'],text=True))
schema=Path('docs/research/DEALER_METADATA_SCHEMA.md')
examples=[load(x) for x in re.findall(r'```json\n(.*?)\n```',schema.read_text(),re.S)]
shape(live,'schemaVersion dealers');assert type(live['schemaVersion']) is int and live['schemaVersion']==1 and len(examples)==3
archive_ids=('gray-skull-hobbies','harley-yee-rare-comics','raremarq','ebay','shortboxed')
seed=[d for d in seed if d['id'] not in archive_ids]
dealers=live['dealers'];assert len(seed)==len(dealers)==len({d['id'] for d in dealers})==12
for old,new in zip(seed,dealers):
 for k in ('id','displayName','homepageUrl','enabled'):
  if k=='homepageUrl' and new['id']=='worldwide-comics':assert new[k]=='https://www.wwcomics.com/'
  elif k=='homepageUrl' and new['id']=='comiclink':assert new[k]=='https://www.comiclink.com/'
  else:assert old[k]==new[k]
 assert old['lastVerifiedDate'] is None
 for k in ('category','specialization'):
  assert old[k]==new.get(k) or (old[k]=='unknown' and k not in new)
 if new['id'] not in {'comicconnect','qualitycomix','reeces-rare-comics','dale-roberts-comics','superworld-comics','mycomicshop','high-grade-comics','worldwide-comics','comiclink','heritage-auctions','hipcomic','shortboxed','raremarq'}:assert new['notes'].startswith(old['notes'])
assert set([d['id'] for d in dealers if d['currency']=={'mode':'fixed','code':'USD'}])=={'mycomicshop','comicconnect','qualitycomix','reeces-rare-comics','dale-roberts-comics','high-grade-comics','worldwide-comics','comiclink','heritage-auctions'}
assert sum(d['currency']=={'mode':'unknown'} for d in dealers)==3
criteria='directReplay title issue titleFree rawOnly anyCertified gradingCompany gradingCompaniesOr certificationLabel gradeExact gradeMinimum gradeMaximum gradeRange gradeDescriptor priceMinimum priceMaximum priceRange foreignEditionInclude foreignEditionExclude restoration pending publisher year variant format keywords'
inputs='keywords title issue publisher year variant format condition gradingCompanies gradingSelection certificationLabel gradeMin gradeMax gradeDescriptor priceMin priceMax includeForeignEditions'
archives=[]
for name in archive_ids:
 archive=Path(f'docs/research/dealers/{name}.md').read_text().split('## Archived directory record',1)[1]
 record=load(archive.split(chr(96)*3+"json",1)[1].split(chr(96)*3,1)[0])
 assert record['id']==name and name not in {d['id'] for d in dealers}
 archives.append(record)
for d in dealers+examples+archives:
 shape(d,'id displayName homepageUrl enabled currency lifecycle methods evidence','category specialization notes')
 uid(d['id']);string(d['displayName']);url(d['homepageUrl']);assert type(d['enabled']) is bool
 for k in {'category','specialization','notes'}&d.keys():string(d[k])
 c=d['currency'];enum(c['mode'],'fixed unknown');shape(c,'mode code' if c['mode']=='fixed' else 'mode')
 if c['mode']=='fixed':assert c['code']=='USD'
 l=d['lifecycle'];shape(l,'discovery behavior implementation acceptance production')
 for k,values,datefield in [('discovery','completed pending accessBlocked','firstDate'),('behavior','pending priorityComplete inProgress','lastDate'),('implementation','notStarted inProgress implemented',''),('acceptance','notRun passed',''),('production','notReady','')]:
  accepted=k=='acceptance' and l[k]['status']=='passed'
  shape(l[k],'status date reference' if accepted else 'status '+datefield);enum(l[k]['status'],values)
  if accepted: date(l[k]['date']);link(l[k]['reference'],p)
  if datefield:date(l[k][datefield])
 if l['behavior']['lastDate']: assert l['discovery']['firstDate']<=l['behavior']['lastDate']
 methods={m['id']:m for m in d['methods']};assert len(methods)==len(d['methods'])
 es=d['evidence']
 for e in es.values():
  enum(e['kind'],'discovery browser');browser=e['kind']=='browser'
  shape(e,'kind date source scope finding'+(' coverage' if browser else ''),'state testRefs')
  enum(e.get('state','current'),'current superseded');date(e['date']);link(e['source'],p);string(e['finding'])
  scope=e['scope'];shape(scope,'methodId conditions'+(' applicability' if browser else ''),'inputs appliesTo reviewReference')
  assert scope['methodId'] in methods;string(scope['conditions'])
  if browser:
   enum(e['coverage'],'scopedConfirmation sample counts observation inconclusive')
   enum(scope['applicability'],'exactTestCase conditionalCapability generalCapability')
   if scope['applicability']!='exactTestCase':link(scope['reviewReference'],p);string(scope['appliesTo'])
  for v in scope.get('inputs',{}).values(): assert isinstance(v,(str,bool)) or isinstance(v,list) and all(isinstance(i,str) for i in v)
  for ref in e.get('testRefs',[]):
   shape(ref,'source','id');link(ref['source'],p)
   if 'id' in ref:assert ref['id'] in Path(ref['source'].split('#')[0]).read_text()
 for mid,m in methods.items():
  uid(mid);enum(m['kind'],'nativeGet externalKeyword homepage')
  shape(m,'id kind status capabilities acceptance '+{'nativeGet':'endpoint bindings','externalKeyword':'siteDomain','homepage':''}[m['kind']],'limitations'+(' fixedQuery valueMaps adapterId currencyParameter' if m['kind']=='nativeGet' else ''))
  if m['status']=='available':
   assert any(d is item for item in dealers) and l['implementation']['status']=='implemented'
   acc=m['acceptance'];shape(acc,'status date implementationRevision metadataRevision references')
   assert acc['status']=='passed' and acc['references']
   date(acc['date'])
   for rev in ('implementationRevision','metadataRevision'):assert re.fullmatch('sha256:[0-9a-f]{64}',acc[rev])
   for ref in acc['references']:link(ref,p)
  else:assert m['status'] in {'candidate','unavailable'} and m['acceptance']=={'status':'notRun'}
  if m['kind']=='homepage':assert not m['capabilities']
  if m['kind']=='externalKeyword':assert re.fullmatch(r'[a-z0-9.-]+',m['siteDomain'])
  if m['kind']=='nativeGet':url(m['endpoint'],True)
  targets=list(m.get('fixedQuery',{}))
  for b in m.get('bindings',[]):
   shape(b,'input parameter','valueMap encoding whenUnset unsetValue');enum(b['input'],inputs);string(b['parameter']);targets.append(b['parameter'])
   enum(b.get('encoding','single'),'single repeat');enum(b.get('whenUnset','omit'),'omit literal')
   assert ('unsetValue' in b)==(b.get('whenUnset')=='literal')
   if 'unsetValue' in b:assert isinstance(b['unsetValue'],str)
   if 'valueMap' in b:assert b['valueMap'] in m['valueMaps']
  assert len(targets)==len(set(targets))
  for v in m.get('valueMaps',{}).values():assert all(isinstance(x,str) for x in v.values())
  for parameter,fixed in m.get('fixedQuery',{}).items():
   if fixed['purpose']=='publicAttribution' or parameter.lower()=='affid':
    assert (d['id'],mid,parameter)==('mycomicshop','advanced','AffID')
    assert fixed=={'purpose':'publicAttribution','value':'85464P01'}
    continue
   enum(fixed['purpose'],'requiredTechnical unrestrictedDefault unavoidableRestriction optionalRestriction unknownEffect')
   shape(fixed,'purpose value'+(' warning' if fixed['purpose'] in {'unknownEffect','unavoidableRestriction'} else ''))
   assert isinstance(fixed['value'],str)
   if 'warning' in fixed:string(fixed['warning'])
  def refs(ids):
   assert len(ids)==len(set(ids))
   for i in ids:assert es[i]['scope']['methodId']==mid
  for k,cap in m['capabilities'].items():
   enum(k,criteria);shape(cap,'support validation evidenceIds','note')
   enum(cap['support'],'native partial approximate unknown unsupported');enum(cap['validation'],'unverified observed behaviorallyValidated')
   refs(cap['evidenceIds'])
   if cap['validation']=='behaviorallyValidated':assert any(es[i].get('coverage')=='scopedConfirmation' and es[i].get('state','current')=='current' for i in cap['evidenceIds'])
  for lim in m.get('limitations',[]):
   shape(lim,'code criteria trigger warning','evidenceIds');uid(lim['code']);string(lim['warning'])
   enum(lim['trigger'],'requested unenforced incompleteValidation approximate')
   assert lim['criteria'] and len(lim['criteria'])==len(set(lim['criteria']))
   for k in lim['criteria']:enum(k,criteria)
   refs(lim.get('evidenceIds',[]))
cc,qc,reece,ww=[next(d for d in dealers if d['id']==k) for k in ('comicconnect','qualitycomix','reeces-rare-comics','worldwide-comics')]
assert cc['methods'][0]['fixedQuery']['filtertype']['purpose']=='unknownEffect'
assert cc['evidence']['boundary-tests']['coverage']=='observation'
for k,lo,hi in [('range-positive','9.9','10.0'),('min-99-positive','9.9',''),('min-100-positive','10.0','')]:
 e=cc['evidence'][k]
 assert e['coverage']=='sample' and e['scope']['inputs']==dict(title='',issue='',gradingCompanies=['CGC'],gradeMin=lo,gradeMax=hi)
for k in ('titleFree','gradingCompany'):assert cc['methods'][0]['capabilities'][k]['validation']=='observed'
assert qc['methods'][0]['fixedQuery']['pending']=={'value':'0','purpose':'optionalRestriction'}
for i,d,keys in [(0,cc,('boundary-tests','range-positive','min-99-positive','min-100-positive')),(1,qc,('replay','exact-99','exact-98'))]:
 for k in keys:assert d['evidence'][k]==examples[i]['evidence'][k]
actual_fixed = cc['methods'][0]['fixedQuery']
historical_fixed = examples[0]['methods'][0]['fixedQuery']
assert actual_fixed['filtertype']['value'] == ''
assert historical_fixed['filtertype']['value'] == 'Comics'
assert {k:v for k,v in actual_fixed.items() if k != 'filtertype'} == {k:v for k,v in historical_fixed.items() if k != 'filtertype'}
assert cc['methods'][0]['capabilities']==examples[0]['methods'][0]['capabilities']
assert reece['evidence']['fresh-replay']['scope']['inputs']==dict(title='Action Comics',issue='520',gradingCompanies=[])
assert reece['evidence']['hulk-replay']['coverage']=='observation'
assert ww['homepageUrl']=='https://www.wwcomics.com/'
assert ww['lifecycle']['acceptance']['status']=='passed'
assert ww['lifecycle']['production']['status']=='notReady'
assert {m['id'] for m in ww['methods'] if m['status']=='available'}=={'advanced'}
assert all(m['status']=='candidate' for m in ww['methods'] if m['id']!='advanced')
for file in subprocess.check_output(['git','ls-files','-o','--exclude-standard'],text=True).splitlines():
 b=Path(file).read_bytes();assert b.endswith(b'\n') and all(l==l.rstrip() for l in b.splitlines()),file
print(f'Passed: {len(dealers)} live records, {len(archives)} archives, {len(examples)} examples, {sum(len(d["methods"]) for d in dealers)} live methods, {sum(len(d["evidence"]) for d in dealers)} live evidence records, {links} local references, untracked whitespace')

# Use an explicit revision for a milestone preservation comparison.
# New evidence is allowed. Historical changes need separate review and disposition.
if len(sys.argv) > 1:
 revision = sys.argv[1]
 prior = load(subprocess.check_output(['git', 'show', f'{revision}:data/dealers.json'], text=True))
 current = {dealer['id']: dealer for dealer in dealers+archives}
 prior_ids = {dealer['id'] for dealer in prior['dealers']}
 live_ids = {dealer['id'] for dealer in dealers}
 preserved = 0
 for dealer in prior['dealers']:
  if dealer['id'] not in live_ids:assert current[dealer['id']] == dealer, dealer['id']
  for evidence_id, evidence in dealer['evidence'].items():
   assert current[dealer['id']]['evidence'][evidence_id] == evidence, (dealer['id'], evidence_id)
   preserved += 1
 for name in ('gray-skull-hobbies', 'harley-yee-rare-comics', 'raremarq', 'ebay'):
  path = f'docs/research/dealers/{name}.md'
  assert subprocess.check_output(['git', 'show', f'{revision}:{path}']) == Path(path).read_bytes(), path
 print(f'Preserved {preserved} prior live evidence records against {revision}, including any record moved to the archive. Prior archive reports are unchanged.')
