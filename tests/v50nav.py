# v50: Navigation – großer Kompasspfeil mit Richtungswort + 3D-Leitpfeil am Boden
import asyncio, math
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Nav'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        print('keys', await pg.evaluate("Object.keys(NICECITY.state)"))
        for name, off in [('vorne',0),('rechts',-math.pi/2),('hinten',math.pi)]:
            r = await pg.evaluate(f"""(async()=>{{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t));const pl=N.state.player;
              const G=N.gk,m=G.MIS.find(m=>m.id==='thund');const st=m.steps[0];if(!window._nv){{N.mission.save.active='k_thund';G.setS(m,1);pl.x=st.x+120;pl.z=st.z+60;window._nv=1;await sl(500);}}
              const tg=st;const yaw=Math.atan2(tg.x-pl.x,tg.z-pl.z)+{off};N.setCam(yaw,0.35);await sl(900);
              const el=document.getElementById('nav');return {{pos:[pl.x,pl.z],on:el.classList.contains('on'),turn:document.getElementById('navTurn').textContent,dist:document.getElementById('navDist').textContent,back:el.classList.contains('back')}}}})()""")
            print(name, r); await pg.screenshot(path=f'/home/claude/shots/nav_{name}.png')
        r = await pg.evaluate("""(async()=>{const N=NICECITY,sl=t=>new Promise(r=>setTimeout(r,t));const pl=N.state.player;const v=N.state.vehicles.filter(v=>!v.police).sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0];N.ent.enterVehicleDirect(v);await sl(1200);
          const st=N.gk.MIS.find(m=>m.id==='thund').steps[0];N.setCam(Math.atan2(st.x-v.x,st.z-v.z)+Math.PI/2,0.35);await sl(900);return {inVeh:!!pl.inVeh,turn:document.getElementById('navTurn').textContent}})()""")
        print('auto', r); await pg.screenshot(path='/home/claude/shots/nav_auto.png')
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
