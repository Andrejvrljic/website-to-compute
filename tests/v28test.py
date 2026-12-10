# v28: Mischung der Rätsel, Verlassen-Knöpfe, Garage
import asyncio, json
from playwright.async_api import async_playwright
CH = "--use-angle=swiftshader --enable-unsafe-swiftshader".split()
async def boot(pg, name):
    await pg.goto('file:///home/claude/miami/dist/index.html')
    await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
    await pg.fill('#pname', name); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
    await pg.evaluate("NICECITY.renderer.setSize(64,48)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=CH)
        ctx = await b.new_context(viewport={'width':1024,'height':768})
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg, 'Garagentest')
        # A) Mischung
        print('A', json.dumps(await pg.evaluate("""(()=>{const N=NICECITY;let n=0,leak=0,two=0,ex=[];
          for(const t of ['profi','klein']){for(const S of N.K.SUBJECTS)N.K.setTrack(t,S.id);
          for(const m of N.gk.MIS)m.steps.forEach((s,k)=>{const c=s.pz();for(let r=0;r<15;r++){const o=N.pzOrder(c);
            let seq=null;
            if(c.kind==='switch'){seq=o.map(i=>c.answer[i]);if(new Set(seq).size<2||seq.length<3)continue;}
            else if(c.unique){seq=c.answer.map(id=>o.indexOf(c.tiles.findIndex(x=>x.id===id)));if(seq.length<3)continue;}
            else continue;
            n++;const up=seq.every((v,i)=>!i||v>=seq[i-1]),dn=seq.every((v,i)=>!i||v<=seq[i-1]);if(up||dn){leak++;ex.push(m.id+'_'+k)}}})}
          N.mission.save.track={};return {checks:n,leaks:leak,ex:[...new Set(ex)].slice(0,8)}})()""")))
        # B) Dialog verlassen
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk;G.setS(G.MIS[0],1);N.mission.runDialog('dna_s0');await new Promise(r=>setTimeout(r,200));
          const x=document.querySelector('#dlg .xQuit');const vis=!!x&&x.offsetParent!==null;x.click();await new Promise(r=>setTimeout(r,200));
          return {btnVisible:vis,dlgOpen:document.getElementById('dlg').classList.contains('on'),busy:G.unbusy&&false}})()""")
        print('B dialog', r)
        # C) Rätsel verlassen (über den Schritt-Dialog)
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk;N.mission.runDialog('dna_s0');await new Promise(r=>setTimeout(r,200));
          [...document.querySelectorAll('#dlgOpts .opt')].find(b=>b.textContent.includes('Rätsel')).click();await new Promise(r=>setTimeout(r,400));
          const on1=document.getElementById('puzzle').classList.contains('on');document.querySelector('#puzzle .xQuit').click();await new Promise(r=>setTimeout(r,300));
          return {puzzleOpened:on1,puzzleOpen:document.getElementById('puzzle').classList.contains('on'),state:G.st(G.MIS[0]).s}})()""")
        print('C puzzle', r)
        # D) Alle Overlay-Aktionen + Lernansichten: starten, verlassen, prüfen
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,bad=[];let n=0;const sleep=t=>new Promise(r=>setTimeout(r,t));
          const world=['collect','photo','chase','tail','sneak','carry','escape','search','race','arson','smash'];
          for(const m of G.MIS)for(let k=0;k<m.steps.length;k++){const a=m.steps[k].act;if(!a||world.includes(a.type))continue;
            G.setS(m,k+1);try{G.startAct(m.id,k)}catch(e){bad.push(m.id+'_'+k+' start '+e);continue}
            await sleep(60);const ov=document.querySelector('.actOv');if(!ov){bad.push(m.id+'_'+k+' kein Overlay');continue}
            const x=ov.querySelector('.xQuit');if(!x){bad.push(m.id+'_'+k+' kein Knopf');continue}
            x.click();n++;await sleep(40);
            if(document.querySelector('.actOv'))bad.push(m.id+'_'+k+' Overlay bleibt');if(G.run())bad.push(m.id+'_'+k+' run bleibt');
            G.setS(m,0)}
          await sleep(3000);const left=document.querySelectorAll('.actOv').length;
          return {tested:n,bad,overlaysAfter3s:left}})()""")
        print('D overlays', r)
        # E) Auswertung nach geschaffter Aktion verlassen und fortsetzen (chase: Verhör-Karten)
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,sleep=t=>new Promise(r=>setTimeout(r,t));
          const m=G.MIS.find(m=>m.steps.some(s=>s.act&&s.act.type==='chase'&&s.act.cards));const k=m.steps.findIndex(s=>s.act&&s.act.type==='chase');
          G.setS(m,k+1);N.mission.save.active='k_'+m.id;G.startAct(m.id,k);await sleep(50);G.finish(m.id,k,'ok');await sleep(500);
          const ov=document.querySelector('.actOv');const had=!!ov;ov.querySelector('.xQuit').click();await sleep(100);
          const pp=G.st(m).pp;const pt=m.steps[k];const P=N.state.player;P.x=pt.x;P.z=pt.z;const c=G.context(P);
          c&&c.run();await sleep(500);const again=!!document.querySelector('.actOv');document.querySelector('.actOv .xQuit')?.click();
          G.setS(m,0);delete G.st(m).pp;G.st(m).ad=[];return {mission:m.id,cardsShown:had,ppAfterQuit:pp,context:c&&c.label,reopened:again}})()""")
        print('E post', r)
        # F) Sammeln: Karte verlassen -> Beweisstück bleibt, öffnet nicht sofort wieder
        r = await pg.evaluate("""(async()=>{const N=NICECITY,G=N.gk,sleep=t=>new Promise(r=>setTimeout(r,t));
          const m=G.MIS.find(m=>m.steps[0].act&&m.steps[0].act.type==='collect'&&(m.steps[0].act.cards||[]).length);
          G.setS(m,1);N.mission.save.active='k_'+m.id;G.startAct(m.id,0);await sleep(100);const run=G.run();const it=run.obj.target();
          const P=N.state.player;P.x=it.x;P.z=it.z;await sleep(900);const ov=document.querySelector('.actOv');const had=!!ov;ov&&ov.querySelector('.xQuit').click();
          await sleep(1200);const reopen=!!document.querySelector('.actOv');const still=!!G.run();
          P.x=it.x+8;await sleep(800);P.x=it.x;P.z=it.z;await sleep(900);const reopen2=!!document.querySelector('.actOv');
          document.querySelector('.actOv .xQuit')?.click();await sleep(100);G.debug;try{N.gk.run()&&N.gk.run().obj.stop()}catch(e){};G.setS(m,0);
          return {mission:m.id,cardShown:had,reopenedImmediately:reopen,actionStillRunning:still,reopensAfterStepAway:reopen2}})()""")
        print('F collect', r)
        await pg.evaluate("(()=>{const G=NICECITY.gk;G.closeDlg();G.unbusy()})()")
        # G) Garage: Auto in Box 1 abstellen, speichern, neu laden
        r = await pg.evaluate("""(async()=>{const N=NICECITY,GA=N.garage,sleep=t=>new Promise(r=>setTimeout(r,t));
          const b=GA.BAYS[0];const v=N.ent.spawnVehicle(N.scene,'muscle',b.x+0.4,b.z-0.3,-Math.PI/2,'#e63946');N.ent.setDamage(v,20);
          await sleep(1200);return {ready:GA.ready(),slots:JSON.parse(JSON.stringify(GA.slots()))}})()""")
        print('G saved', r)
        await pg.evaluate("NICECITY.mission.debug ? 0 : 0")
        await pg.wait_for_timeout(500)
        await boot(pg, 'Garagentest')
        r = await pg.evaluate("""(()=>{const N=NICECITY,GA=N.garage,P=N.state.player,b=GA.BAYS[0];
          const v=N.ent.state.vehicles.find(v=>Math.hypot(v.x-b.x,v.z-b.z)<1);return {player:[+P.x.toFixed(1),+P.z.toFixed(1)],car:v&&[v.type,v.color,Math.round(v.damage)],slots:GA.slots()}})()""")
        print('G reload', r)
        # Auto herausfahren -> Platz frei
        r = await pg.evaluate("""(async()=>{const N=NICECITY,GA=N.garage,b=GA.BAYS[0],sleep=t=>new Promise(r=>setTimeout(r,t));
          const v=N.ent.state.vehicles.find(v=>Math.hypot(v.x-b.x,v.z-b.z)<1);v.x=380;v.z=-40;await sleep(1000);return GA.slots()})()""")
        print('G out', r)
        await pg.screenshot(path='/home/claude/shots/v28_after.png')
        print('ERRORS', errs[:5])
        await b.close()
asyncio.run(main())
