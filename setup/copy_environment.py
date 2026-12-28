"""Writes setup/requirements.txt again as an exact copy of this PC's working Python packages, only those that the voice
and the image model need. After an update on the writer's PC, from the project folder:

  <python in sound/local.json> setup/copy_environment.py

It downloads no packages, only their fingerprints. The last line of the old file (msvc_runtime) is kept."""
import importlib.metadata as M, re, sys, json, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from packaging.requirements import Requirement
from packaging.tags import sys_tags
from packaging.utils import parse_wheel_filename
norm=lambda n:re.sub(r"[-_.]+","-",n).lower()
have={norm(d.metadata["Name"]):d for d in M.distributions()}
LIST="setup/requirements.txt"
roots=[re.split("==",l)[0] for l in open(LIST,encoding="utf8") if "==" in l and "msvc" not in l]
kept=[l for l in open(LIST,encoding="utf8") if "msvc" in l or "Visual C++" in l]
skip={"comfyui-frontend-package","comfyui-workflow-templates","comfyui-embedded-docs"}
for l in open("tools/comfyui/requirements.txt",encoding="utf8"):
    l=l.strip()
    if l and not l.startswith("#") and norm(Requirement(l).name) not in skip: roots.append(l)
seen={}; todo=[Requirement(r) for r in roots]; gone=[]
while todo:
    r=todo.pop(); n=norm(r.name)
    if n not in have: gone.append(n); continue
    d=have[n]
    if not r.specifier.contains(d.version,prereleases=True): print("CONFLICT",r,d.version)
    key=(n,frozenset(r.extras))
    if key in seen: continue
    seen[key]=d.version
    for q in d.requires or []:
        q=Requirement(q)
        if q.marker is None or any(q.marker.evaluate({"extra":e}) for e in (r.extras or {""})): todo.append(q)
pins={have[n].metadata["Name"]:v for (n,_),v in seen.items()}
print("not on this PC:",sorted(set(gone)))
order={t:i for i,t in enumerate(sys_tags())}
def get(kv):
    n,v=kv; c=[]
    if "+cu" in v:
        t=urllib.request.urlopen(f"https://download.pytorch.org/whl/cu128/{norm(n)}/",timeout=40).read().decode()
        c=[(urllib.parse.unquote(u.split("/")[-1]),h,0) for u,h in re.findall(r'href="([^"#]+)#sha256=([0-9a-f]{64})"',t)]
    else:
        c=[(f["filename"],f["digests"]["sha256"],f["size"]) for f in json.load(urllib.request.urlopen(f"https://pypi.org/pypi/{n}/{v}/json",timeout=40))["urls"]]
    best=None
    for f,h,s in c:
        if not f.endswith(".whl"): continue
        try: _,fv,_,tags=parse_wheel_filename(f)
        except Exception: continue
        if str(fv)!=str(M.version(n)) : continue
        k=min((order[t] for t in tags if t in order),default=None)
        if k is not None and (best is None or k<best[0]): best=(k,h,s,f)
    return n,v,best
out=[]
with ThreadPoolExecutor(8) as p:
    for n,v,b in p.map(get,pins.items()): 
        if b: out.append((n,v,b[1],b[2]))
        else: print("NO WHEEL",n,v)
print(sys.version.split()[0],len(out),"packages",round(sum(o[3] for o in out)/1e6),"MB without torch")
open(LIST,"w",encoding="utf8",newline="\n").write("# Exact copy of the Python packages of the writer's PC (Python "+sys.version.split()[0]+"), for the voice and the image model\n--extra-index-url https://download.pytorch.org/whl/cu128\n--only-binary=:all:\n"+"".join(f"{n}=={v} --hash=sha256:{h}\n" for n,v,h,_ in sorted(out,key=lambda o:o[0].lower()))+"".join(kept))
