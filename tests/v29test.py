# v29: neue Lernansichten G4/G5 in beiden Stufen durchspielen, Spielstand-Übernahme, Mastermind-Allgemeinwissen
import asyncio, json
from playwright.async_api import async_playwright
CH = "--use-angle=swiftshader --enable-unsafe-swiftshader".split()
async def boot(pg, name):
    await pg.goto('file:///home/claude/miami/dist/index.html')
    await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
    await pg.fill('#pname', name); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
    await pg.evaluate("NICECITY.renderer.setSize(64,48)")
async def click_text(pg, txt):
    await pg.evaluate("(t)=>{const b=[...document.querySelectorAll('.actOv .labW button')].find(b=>b.textContent.includes(t));if(!b)throw new Error('no button '+t);b.click()}", txt)
    await pg.wait_for_timeout(150)
async def answer_all(pg):
    for _ in range(40):
        if not await pg.evaluate("!!document.querySelector('.actOv')"): return True
        await pg.evaluate("""(()=>{const bs=[...document.querySelectorAll('.actOv .dQ button')];const nx=bs.find(b=>/Weiter|weiter/.test(b.textContent));if(nx){nx.click();return}
          const o=bs.filter(b=>!b.disabled&&!b.dataset.t);if(o.length){o[0].dataset.t=1;o[0].click()}})()""")
        await pg.wait_for_timeout(500)
    return not await pg.evaluate("!!document.querySelector('.actOv')")
async def start(pg, mid, k, track):
    await pg.evaluate("([m,k,t])=>{const N=NICECITY,G=N.gk;N.K.setTrack(t,'genetik');const M=G.MIS.find(x=>x.id===m);G.setS(M,k+1);N.mission.save.active='k_'+m;G.startAct(m,k)}", [mid, k, track])
    await pg.wait_for_timeout(400)
async def lab(pg, nm, track):
    if nm == 'lab_mendel':
        await start(pg, 'mendel', 1, track)
        for mo, fa in [('VV','vv'),('Vv','Vv'),('Vv','vv')]:
            await pg.evaluate("([mo,fa])=>{const rows=[...document.querySelectorAll('.actOv .labRow2')];const pick=(r,t)=>[...r.querySelectorAll('button')].find(b=>b.textContent===t).click();pick(rows[0],mo);pick(rows[1],fa)}", [mo, fa])
            await click_text(pg, 'Samen säen')
    elif nm == 'lab_splice':
        await start(pg, 'pbs', 1, track)
        if track == 'klein':
            for s in ['RNA-Polymerase liest', 'mRNA verlässt', 'Ribosom liest', 'Aminosäurekette faltet']:
                await click_text(pg, s); await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(1200)
        else:
            async def tap(x):
                box = await pg.locator('.actOv .labC').first.bounding_box()
                await pg.mouse.click(box['x'] + x / 560 * box['width'], box['y'] + 92 / 190 * box['height']); await pg.wait_for_timeout(200)
            # Layout: x=40, Breite = len*10.5+10, Abstand 4. Intron 1 liegt hinter Exon 1 (9 Zeichen)
            await tap(40 + 9*10.5 + 10 + 4 + 30)
            # danach: Exon1, Exon2(6), Intron2 …
            await tap(40 + (9*10.5+10) + 4 + (6*10.5+10) + 4 + 30)
            for t in ["5'-Cap", 'Poly-A', 'Exportieren']: await click_text(pg, t)
            await pg.wait_for_timeout(1800)
    elif nm == 'lab_ribosome':
        await start(pg, 'pbs', 2, track)
        await pg.evaluate("NICECITY.gk.finish('pbs',2,'ok')"); await pg.wait_for_timeout(600)
        # Verhör-Karten beantworten
        for _ in range(20):
            if await pg.evaluate("!!document.querySelector('.actOv .labW')"): break
            await pg.evaluate("""(()=>{const bs=[...document.querySelectorAll('.actOv button')].filter(b=>!b.classList.contains('xQuit'));const nx=bs.find(b=>/Weiter/.test(b.textContent));if(nx){nx.click();return}const o=bs.filter(b=>!b.dataset.t);if(o.length){o[0].dataset.t=1;o[0].click()}})()""")
            await pg.wait_for_timeout(450)
        for _ in range(7):
            ok = await pg.evaluate("""(()=>{const code={A:'U',U:'A',G:'C',C:'G'};const bs=[...document.querySelectorAll('.actOv .labW .labRow2 button')];if(!bs.length)return 'none';
              const st=bs.find(b=>b.textContent.includes('Freisetzungsfaktor'));if(st){st.click();return 'stop'}
              const cur=NICECITY.__ribo;bs[0];for(const b of bs){b.click();if(!document.querySelector('.actOv .labW .ex.bad'))return 'ok'}return 'ok'})()""")
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1200)
    elif nm == 'lab_operon':
        await start(pg, 'pbs', 4, track)
        await pg.wait_for_timeout(3200); await click_text(pg, 'Laktose-Zufuhr'); await pg.wait_for_timeout(3200)
        if track == 'profi':
            await click_text(pg, 'Mutante'); await pg.wait_for_timeout(3200); await click_text(pg, 'Mutante'); await pg.wait_for_timeout(3200)
    chk = await pg.evaluate("[...document.querySelectorAll('.actOv .chk')].map(d=>d.textContent.slice(0,1)).join('')")
    qshown = await pg.evaluate("!!document.querySelector('.actOv .dQ button')")
    done = await answer_all(pg)
    st = await pg.evaluate("([m])=>NICECITY.gk.st(NICECITY.gk.MIS.find(x=>x.id===m))", ['mendel' if nm=='lab_mendel' else 'pbs'])
    return {'lab': nm, 'track': track, 'checks': chk, 'questions': qshown, 'closed': done}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=CH)
        pg = await b.new_page(viewport={'width':1100,'height':900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg, 'Labor29')
        for track in ['profi', 'klein']:
            for nm in ['lab_mendel', 'lab_splice', 'lab_ribosome', 'lab_operon']:
                r = await lab(pg, nm, track)
                # Ribosom ist Post-Lab: Abschluss = kein Overlay mehr, Dialog s2 offen
                await pg.wait_for_timeout(1200)
                await pg.evaluate("(()=>{const G=NICECITY.gk;G.closeDlg();G.unbusy();document.querySelectorAll('.actOv').forEach(o=>o.remove())})()")
                await pg.wait_for_timeout(300)
                print(r)
        # Welt-Aktionen der neuen Schritte starten, kurz laufen lassen, abbrechen
        print('WORLD', await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,sl=t=>new Promise(r=>setTimeout(r,t)),out=[];
          for(const [m,k] of [['mendel',0],['mendel',2],['mendel',3],['mendel',4],['pbs',0],['pbs',2],['pbs',3]]){const M=G.MIS.find(x=>x.id===m);G.setS(M,k+1);const P=N.state.player;P.x=M.steps[k].x+3;P.z=M.steps[k].z;
            try{G.startAct(m,k);await sl(600);const r=G.run();out.push(m+'_'+k+':'+(r&&r.obj?'läuft':'FEHLT'));r&&r.obj&&r.obj.stop&&r.obj.stop()}catch(e){out.push(m+'_'+k+' ERR '+e)}
            G.debug;try{N.gk.closeDlg()}catch(e){};G.setS(M,0)}
          return out})()"""))
        # Mastermind
        print('MM', await pg.evaluate("""(()=>{const N=NICECITY,d=N.mission,res={};
          N.mission.save.track={genetik:'klein'};res.klein=d.master().length;res.kleinHasP=d.master().some(q=>q.lvl==='p');
          N.mission.save.track={genetik:'profi',neuro:'profi'};res.profi=d.master().length;res.profiHasK=d.master().some(q=>q.lvl==='k');
          const p=d.pickMaster();res.pick=p.map(q=>q.topic);res.noSubject=d.master().every(q=>q.topic.startsWith('Allgemeinwissen'));
          const bad=d.master().filter(q=>!(q.c>=0&&q.c<q.a.length)||!q.ex);res.bad=bad.length;return res})()"""))
        # Spielstand-Übernahme
        await pg.evaluate("(()=>{const s=NICECITY.mission.save;s.finished=[...(s.finished||[]).filter(x=>!['k_mendel','k_pbs'].includes(x)),'n1','n2','n3','g1','g2','g3','g4'];s.kurs.mendel={s:0};s.kurs.pbs={s:0};s.active='gen';const G=NICECITY.gk;G.setS(G.MIS.find(m=>m.id==='mendel'),0)})()")
        await boot(pg, 'Labor29')
        print('MIGR', await pg.evaluate("(()=>{const N=NICECITY,s=N.mission.save;return {fin:s.finished.filter(x=>x.startsWith('k_')),mendelS:s.kurs.mendel.s,pbsS:s.kurs.pbs.s,epiUnlocked:N.K.unlocked('epi'),active:s.active,interior:!!N.interior}})()"))
        print('ERRORS', errs[:5])
        await b.close()
asyncio.run(main())
