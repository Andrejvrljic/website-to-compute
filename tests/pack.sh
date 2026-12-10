#!/bin/bash
# Paket bauen: pack.sh <version> <docblock-file>
V=$1; DOC=$2; P=/home/claude/nc/nice-city-projekt
cd /home/claude/miami && echo $V > VERSION && node build.mjs | tail -1
python3 - "$V" "$DOC" <<'PY'
import sys,re
v=int(sys.argv[1]); doc=open(sys.argv[2]).read().rstrip()+'\n\n'
p='/home/claude/nc/nice-city-projekt/UEBERGABE.md'; s=open(p).read()
m=re.search(r"## 6\. Inhalte \(Stand v\d+\)",s)
s=s[:m.start()]+doc+f"## 6. Inhalte (Stand v{v})"+s[m.end():]
open(p,'w').write(s)
p='/home/claude/nc/nice-city-projekt/START-PROMPT.md'; s=open(p).read()
s=re.sub(r"v\d+\.zip",f"v{v}.zip",s); s=re.sub(r"Version \d+",f"Version {v}",s); open(p,'w').write(s)
PY
rm -rf $P/miami && mkdir $P/miami && cp -r VERSION MISSIONSREGELN.md assets build.mjs dist src package.json package-lock.json $P/miami/
cp /home/claude/tools/*.py /home/claude/tools/*.sh $P/tests/ 2>/dev/null
cd /home/claude && rm -f /mnt/user-data/outputs/nice-city-v$V.zip /mnt/user-data/outputs/nice-city-projekt-v$V.zip
(cd miami/dist && zip -qr /mnt/user-data/outputs/nice-city-v$V.zip .)
(cd nc && zip -qr /mnt/user-data/outputs/nice-city-projekt-v$V.zip nice-city-projekt); ls /mnt/user-data/outputs/*v$V.zip
