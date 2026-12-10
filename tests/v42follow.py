# v42: Verfolgungsziele (Person bei chase, Auto bei tail) sind mit leuchtendem Pfeil + Ring markiert
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Follow'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        for mid, label in [('sseh','chase'), ('lniere','tail')]:
            r = await pg.evaluate(f"""(async()=>{{const N=NICECITY,G=N.gk,sl=t=>new Promise(r=>setTimeout(r,t));const m=G.MIS.find(m=>m.id==='{mid}');const st=m.steps[0];const pl=N.state.player;if(pl.inVeh)N.ent.exitVehicle();
              pl.x=st.x+14;pl.z=st.z+14;G.setS(m,1);G.startAct('{mid}',0);await sl(1200);const f0=G.followTarget();if(f0)N.setCam(Math.atan2(f0.x-pl.x,f0.z-pl.z),0.25);await sl(600);
              const f=G.followTarget();const mark=N.scene.children.find(c=>c.type==='Group'&&c.children.length===2&&c.children[1].geometry&&c.children[1].geometry.type==='TorusGeometry');
              return {{follow:f&&f.kind,markVisible:!!(mark&&mark.visible),onTarget:f&&mark?+Math.hypot(mark.position.x-f.x,mark.position.z-f.z).toFixed(2):null,mapPin:G.mapMarkers().some(q=>q.name==='Verfolgen!')}}}})()""")
            print(label, r)
            await pg.screenshot(path=f'/home/claude/shots/follow_{label}.png')
            await pg.evaluate("NICECITY.gk.finish && 0")
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
