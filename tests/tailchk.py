import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':800,'height':600})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','T'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500); await pg.evaluate('NICECITY.renderer.setSize(16,16)')
        ev=pg.evaluate
        await ev("(()=>{const m=NICECITY.gk.MIS.find(m=>m.id==='katem');NICECITY.gk.setS(m,1);NICECITY.mission.save.active='k_katem';NICECITY.teleport(m.steps[0].x+2,m.steps[0].z+2)})()")
        await ev("NICECITY.gk.startAct('katem',0)"); await pg.wait_for_timeout(500)
        for i in range(8):
            r = await ev("(()=>{const r=NICECITY.gk.run();if(!r)return null;const v=r.obj.target();const p=NICECITY.state.player;p.x=v.x-12*Math.sin(v.h);p.z=v.z-12*Math.cos(v.h);return [Math.round(v.x),Math.round(v.z),NICECITY.world.onRoad(v.x,v.z,0.5),document.getElementById('actHud').textContent]})()")
            print(r); await pg.wait_for_timeout(5000)
        print(logs[:3]); await b.close()
asyncio.run(main())
