# Hängt Ergänzungskapitel an bestehende Akten an: kurs (Kapitelzeile je Fach), world (Orte), kactdata (ACTS), gkurs (Import + MIS), klabs (Labs)
import json, sys, re, glob
spec = json.load(open(sys.argv[1])); S = '/home/claude/miami/src/'
rd = lambda f: open(S+f).read()
def wr(f, s): open(S+f, 'w').write(s)
other = ''.join(open(f).read() for f in glob.glob(S+'*.js') if not f.endswith(spec['module']))
for subj, cid, t, m in spec['chapters']: assert f"'{cid}'" not in other, 'Kapitel-ID belegt: ' + cid
for l in spec['labnames']: assert f"const {l} " not in other, 'Lab belegt: ' + l
for qid in re.findall(r"^\s+(\w+): q\w\(", rd(spec['module']), re.M): assert re.search(r'\b'+qid+r': q\w?\(', other) is None, 'Frage-ID belegt: '+qid
s = rd('kactdata.js'); i = s.rstrip().rfind('};'); wr('kactdata.js', s[:i] + spec['acts'].rstrip() + '\n};\n')
s = rd('world.js'); a = "  // Runde 5: Pflanzen & Blüten\n"; assert a in s
lines = ''.join(f"  {k}: {{ g: [{v[0][0]}, {v[0][1]}], s: [[{v[1][0]}, {v[1][1]}], [{v[2][0]}, {v[2][1]}]] }},\n" for k, v in spec['spots'].items())
wr('world.js', s.replace(a, "  // Ergänzungskapitel\n" + lines + a, 1))
s = rd('kurs.js')
for subj, cid, t, m in spec['chapters']:
    j = s.index(f"  {{ id: '{subj}',"); k = s.index("\n  ] },", j)
    n = len(re.findall(r"\{ n: \d+,", s[j:k])) + 1
    s = s[:k] + f"\n    {{ n: {n}, id: '{cid}', title: '{t}', mission: '{m}', ids: ['k_{cid}'] }}," + s[k:]
wr('kurs.js', s)
s = rd('gkurs.js')
s = s.replace("import { PFLANZE } from './kpflanze.js';", f"import {{ PFLANZE }} from './kpflanze.js';\nimport {{ {spec['const']} }} from './{spec['module']}';", 1)
s = s.replace("...PFLANZE, ", f"...PFLANZE, ...{spec['const']}, ", 1); assert f"...{spec['const']}, " in s
wr('gkurs.js', s)
labsrc = open(spec['labs']).read(); s = rd('klabs.js')
i = s.index('export const LABS = {'); s = s[:i] + labsrc + '\n' + s[i:]
s = s.replace('export const LABS = { ', 'export const LABS = { ' + ', '.join(spec['labnames']) + ', ', 1); wr('klabs.js', s)
names = re.findall(r'^const (\w+)\s*=', s, re.M); d = sorted({x for x in names if names.count(x) > 1}); assert not d, f'doppelte Konstanten: {d}'
print('ok extra')
