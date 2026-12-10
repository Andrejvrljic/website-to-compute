import asyncio, sys, math
from playwright.async_api import async_playwright
SHOTS = [('s_w', -350, 50, 0.9, 0.45, 26), ('s_h', -350, -150, 2.2, 0.45, 26), ('s_nb', 300, -50, 0.9, 0.45, 26), ('s_lh', -150, -150, 2.4, 0.45, 26), ('s_cg', -220, 60, 0.4, 0.5, 30), ('s_bk', 40, 180, 2.0, 0.45, 26)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1000,'height':650})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e))); pg.on('console', lambda m: logs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Road'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("(()=>{const W=NICECITY.world;return {edges:W.edges.length,junc:W.junctions.length,j3:W.junctions.filter(j=>j.edges.length>=3).length,nodes:W.nodes.size,rbt:W.RBT}})()"))
        only = sys.argv[1].split(',') if len(sys.argv)>1 else None
        for name,x,z,yaw,pitch,dist in SHOTS:
            if only and name not in only: continue
            await pg.evaluate(f"(()=>{{const p=NICECITY.state.player;p.x={x};p.z={z};NICECITY.setCam({yaw},{pitch},{dist})}})()"); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'/home/claude/shots/road_{name}.png')
        print(logs[:8]); await b.close()
asyncio.run(main())
