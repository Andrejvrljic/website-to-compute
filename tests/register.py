# Registriert eine neue Akte: kactdata (ACTS), world (KURS_NEW), kurs (SUBJECTS), gkurs (Import + MIS), klabs (LABS-Export)
import json, sys, re
spec = json.load(open(sys.argv[1]))
S = '/home/claude/miami/src/'
import os, glob
# Schutz vor Kollisionen: Modul, Fach-ID, Kapitel-IDs, Labs, Fragen-IDs dürfen noch nicht existieren
alltext = ''.join(open(f).read() for f in glob.glob(S+'*.js') if not f.endswith(spec['module']))
assert f"id: '{spec['id']}'" not in alltext, 'Fach-ID belegt'
for c in spec['chapters']: assert f"'{c[0]}'" not in alltext and f"{c[0]}:" not in alltext, 'Kapitel-ID belegt: '+c[0]
for l in spec['labnames']: assert f"const {l} " not in alltext, 'Lab belegt: '+l
mod = open(S+spec['module']).read()
for qid in re.findall(r"^\s+(\w+): q\(", mod, re.M): assert re.search(r'\b'+qid+r': q\(', alltext) is None, 'Frage-ID belegt: '+qid
def rd(f): return open(S+f).read()
def wr(f, s): open(S+f, 'w').write(s)
# ACTS
s = rd('kactdata.js'); i = s.rstrip().rfind('};')
s = s[:i] + spec['acts'].rstrip() + '\n};\n'; wr('kactdata.js', s)
# Orte
s = rd('world.js'); a = "  // Runde 5: Pflanzen & Blüten\n"
assert a in s
lines = ''.join(f"  {k}: {{ g: [{v[0][0]}, {v[0][1]}], s: [[{v[1][0]}, {v[1][1]}], [{v[2][0]}, {v[2][1]}]] }},\n" for k, v in spec['spots'].items())
s = s.replace(a, f"  // {spec['name']}\n" + lines + a, 1); wr('world.js', s)
# Fach
s = rd('kurs.js'); a = "  { id: 'radio', fach: 'Physik'"
assert a in s
fach = f"fach: '{spec['fach']}', " if spec.get('fach') else ''
lv = f"levels: {json.dumps(spec['levels'], ensure_ascii=False)}, " if spec.get('levels') else ''
ch = ''.join(f"    {{ n: {n+1}, id: '{c[0]}', title: '{c[1]}', mission: '{c[2]}', ids: ['k_{c[0]}'] }},\n" for n, c in enumerate(spec['chapters']))
entry = f"  {{ id: '{spec['id']}', {fach}{lv}name: '{spec['name']}', short: '{spec['short']}', icon: '{spec['icon']}', chapters: [\n{ch}  ] }},\n"
if spec.get('fach') == 'Physik':
    # hinter die letzte Physik-Akte hängen: vor der schließenden SUBJECTS-Klammer
    j = s.index('export const SUBJECTS'); k = s.index('\n];', j)
    s = s[:k+1] + entry + s[k+1:]
else:
    s = s.replace(a, entry + a, 1)
wr('kurs.js', s)
# gkurs
s = rd('gkurs.js')
s = s.replace("import { PFLANZE } from './kpflanze.js';", f"import {{ PFLANZE }} from './kpflanze.js';\nimport {{ {spec['const']} }} from './{spec['module']}';", 1)
assert "...PFLANZE, " in s
s = s.replace("...PFLANZE, ", f"...PFLANZE, ...{spec['const']}, ", 1)
assert f"...{spec['const']}, " in s, 'MIS-Eintrag fehlt'

assert spec['const'] in s
wr('gkurs.js', s)
# Labs
s = rd('klabs.js'); labsrc = open(spec['labs']).read()
i = s.index('export const LABS = {'); s = s[:i] + labsrc + '\n' + s[i:]
s = s.replace('export const LABS = { ', 'export const LABS = { ' + ', '.join(spec['labnames']) + ', ', 1)
wr('klabs.js', s)
print('ok', spec['id'])

# Nachkontrolle: doppelte Top-Level-Konstanten in klabs.js (Build bricht sonst ab)
import re as _re
_s = open(SRC + '/klabs.js').read() if 'SRC' in globals() else open('/home/claude/miami/src/klabs.js').read()
_names = _re.findall(r'^const (\w+)\s*=', _s, _re.M)
_d = sorted({x for x in _names if _names.count(x) > 1})
assert not _d, f'doppelte Konstanten in klabs.js: {_d}'
