import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1100,'height':700})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Cars'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelectorAll('#hud,.toast,#toast').forEach(e=>e.style.display='none')")
        groups=[['sedan','taxi','police'],['compact','sports','super'],['muscle','cabrio','luxury'],['suv','van','pickup']]
        await pg.evaluate("(()=>{const p=NICECITY.state.player;p.x+=45;})()"); await pg.wait_for_timeout(800)
        prev=[]
        for gi,grp in enumerate(groups):
            await pg.evaluate("""(T)=>{const N=NICECITY,p=N.state.player;for(const v of (window.__cv||[])){N.scene.remove(v.g);N.state.vehicles.splice(N.state.vehicles.indexOf(v),1)}
              window.__cv=T.map((t,i)=>{const v=N.ent.spawnVehicle(N.scene,t,p.x-6.5+i*6.5,p.z+3,0.45);v.ai=null;return v});}""", grp)
            await pg.evaluate("NICECITY.setCam(0.5,0.3,12)"); await pg.wait_for_timeout(2200)
            await pg.screenshot(path=f'/home/claude/shots/cars_{gi}.png', clip={'x':150,'y':150,'width':800,'height':480})
        print(logs[:5]); await b.close()
asyncio.run(main())
