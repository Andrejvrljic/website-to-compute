import asyncio, sys
from playwright.async_api import async_playwright
ONLY = sys.argv[1].split(',') if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e))); pg.on('console', lambda m: m.type=='error' and logs.append(m.text))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','V8test'); await pg.click('#startBtn'); await pg.wait_for_timeout(2000); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev=pg.evaluate; G='NICECITY'
        if not ONLY and False:
            print(await ev("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){N.K.setTrack(t,'hormon');for(const m of N.gk.MIS.filter(m=>m.id[0]==='h'))m.steps.forEach((s,k)=>{const c=s.pz();if(!c.check(c.answer).ok)out.push([t,m.id,k,'bad answer'])})}
               const qs=[];for(const m of N.gk.MIS)for(const ids of Object.values(m.quiz))for(const i of ids){if(!N.mission.qById(i))qs.push(i)}
               const cards=[];for(const m of N.gk.MIS)m.steps.forEach((s,k)=>{for(const c of ((s.act||{}).cards||[]))if(c.o&&c.o.filter(x=>x.startsWith('*')).length!==1)cards.push(m.id+k)});
               const noact=[];for(const m of N.gk.MIS)m.steps.forEach((s,k)=>{if(!s.act&&!s.geiger)noact.push(m.id+'_'+k)});
               N.mission.save.track={};return {bad:out,missingQ:qs,badCards:cards,stepsWithoutAct:noact,missions:N.gk.MIS.length}})()"""))
            print(await ev("""(()=>{const W=NICECITY.world;const bad=[];for(const [x,z] of W.KEEP){let n=0;W.nearObstacles(x,z,3,(o)=>{if(o.dead)return;const d=o.b?Math.hypot(Math.max(o.x0-x,0,x-o.x1),Math.max(o.z0-z,0,z-o.z1)):Math.hypot(o.x-x,o.z-z)-o.r;if(d<0.9)n++});if(n>1)bad.push([x,z])}return {bad,keep:W.KEEP.length}})()"""))
        async def answerCards():
            for _ in range(15):
                if await ev("(()=>{return [...document.querySelectorAll('.actOv .tag')].some(t=>t.textContent==='LERNANSICHT')})()"): return 'lab'
                if not await ev("!!document.querySelector('.actOv .opt:not([disabled])')"):
                    if await ev("!!document.querySelector('.actOv .pb.main')") and not await ev("!!document.querySelector('.actOv .vf')"):
                        
                        try: await pg.locator('.actOv .pb.main:not([disabled])').last.click(timeout=2500)
                        except Exception: pass
                        await pg.wait_for_timeout(250); continue
                    return
                right = await ev("""(()=>{const q=document.querySelector('.actOv .msg').textContent;for(const m of NICECITY.gk.MIS)for(const s of m.steps)for(const c of ((s.act||{}).cards||[]))if(c.q===q||('„'+c.q+'“')===q)return c.o.find(x=>x.startsWith('*')).slice(1);return null})()""")
                btns = pg.locator('.actOv .opt'); n = await btns.count(); hit=False
                for i in range(n):
                    if (await btns.nth(i).text_content()) == right: await btns.nth(i).click(); hit=True; break
                if not hit: return 'noright'
                await pg.wait_for_timeout(150); await pg.locator('.actOv .pb.main').last.click(); await pg.wait_for_timeout(250)
        async def shoot():
            for _ in range(200):
                if not await ev("!!document.querySelector('.vf')"): return True
                ok = await ev("(()=>{const t=document.querySelector('.vfT');const x=parseFloat(t.style.left)/100,y=parseFloat(t.style.top)/100;return Math.hypot(x-.5,(y-.5)*.75)<.1})()")
                if ok: await pg.locator('.vfB').click(); await pg.wait_for_timeout(500)
                else: await pg.wait_for_timeout(40)
            return False
        acts = await ev("NICECITY.gk.MIS.flatMap(m=>m.steps.map((s,k)=>s.act?[m.id,k,s.act.type]:null).filter(Boolean))")
        res=[]
        for mid,k,ty in acts:
            if ONLY and ty not in ONLY and mid not in ONLY: continue
            if ty not in ('collect','photo','chase','tail','carry','race','sneak','escape','search'): continue
            await ev("NICECITY.gk.closeDlg();document.querySelectorAll('.actOv').forEach(o=>o.remove());NICECITY.gk.unbusy()")
            await ev(f"(()=>{{const m=NICECITY.gk.MIS.find(m=>m.id==='{mid}');const o=NICECITY.mission.save.kurs['{mid}']||{{}};o.ad=[];NICECITY.mission.save.kurs['{mid}']=o;NICECITY.gk.setS(m,{k+1});NICECITY.mission.save.active='k_{mid}'}})()")
            if ty in ('carry','escape','tail'):
                fr = await ev(f"(()=>{{const m=NICECITY.gk.MIS.find(m=>m.id==='{mid}');const o={k}?m.steps[{k}-1]:m.giver;return [o.x,o.z]}})()")
                await ev(f"{G}.teleport({fr[0]+1},{fr[1]+1})"); await pg.wait_for_timeout(300)
            if ty in ('tail','chase'): await ev(f"(()=>{{const s=NICECITY.gk.MIS.find(m=>m.id==='{mid}').steps[{k}];NICECITY.teleport(s.x+2,s.z+2)}})()")
            await ev(f"NICECITY.gk.startAct('{mid}',{k})"); await pg.wait_for_timeout(700)
            r = await answerCards()  # carry-Packkarten
            for i in range(14):
                if ty in ('photo',) and await ev("!!document.querySelector('.vf')"): await shoot(); await answerCards(); continue
                if await ev("(()=>{return [...document.querySelectorAll('.actOv .tag')].some(t=>t.textContent==='LERNANSICHT')})()"): break
                if await ev("!!document.querySelector('.actOv')"):
                    if await ev("!!document.querySelector('.actOv h2')") and ty in ('shield','fusion','decay','ap','pcr','gel','reactor','methyl','glucose','feedback','reaction','memory') and not await ev("!!document.querySelector('.actOv .opt')"): break
                    await answerCards(); continue
                t = await ev("(()=>{const r=NICECITY.gk.run();if(!r||!r.obj||!r.obj.target)return null;const q=r.obj.target();return q&&[q.x,q.z]})()")
                if not t: break
                if ty=='tail':
                    await ev("(()=>{const r=NICECITY.gk.run();if(r)r.obj.update.call(r.obj,0,{x:-9999,z:-9999})})()")
                    await ev("(()=>{const o=NICECITY.gk.run().obj;})()")
                    # Fahrstrecke simulieren: Kilometerzähler hochsetzen durch Teleport des Wagens
                    await ev("(()=>{const r=NICECITY.gk.run();const v=r.obj.target();v.x+=500;})()"); await pg.wait_for_timeout(200)
                    t = await ev("(()=>{const r=NICECITY.gk.run();if(!r)return null;const q=r.obj.target();return [q.x,q.z]})()")
                    if not t: break
                await ev(f"{G}.teleport({t[0]},{t[1]})"); await pg.wait_for_timeout(450)
            await pg.wait_for_timeout(300)
            ov = await ev("document.querySelector('.actOv h2')&&document.querySelector('.actOv h2').textContent")
            if ov and ty in ('shield','fusion','decay','ap','pcr','gel','reactor','methyl','glucose','feedback','reaction','memory'):
                res.append((mid,k,ty,'overlay:'+ov)); print(res[-1], flush=True); await ev("document.querySelectorAll('.actOv').forEach(o=>o.remove());NICECITY.gk.run()&&0"); 
                await ev("(()=>{const r=NICECITY.gk.run();})()"); continue
            await answerCards(); await pg.wait_for_timeout(900)
            dlg = await ev("document.getElementById('dlg').classList.contains('on')")
            tag = await ev("(()=>{const t=document.querySelector('.actOv .tag');return t?t.textContent+':'+document.querySelector('.actOv h2').textContent:''})()")
            res.append((mid,k,ty,'DLG' if dlg else 'LAB '+tag if 'LERN' in tag else 'NO-DLG '+str(await ev("document.getElementById('actHud').textContent")))); print(res[-1], flush=True)
        print(logs[:5]); await b.close()
asyncio.run(main())
