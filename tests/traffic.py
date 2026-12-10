import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':600,'height':400})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','T'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("NICECITY.renderer.setSize(16,16)")
        for k in range(4):
            await pg.wait_for_timeout(15000)
            print(await pg.evaluate("""(()=>{const W=NICECITY.world,V=NICECITY.state.vehicles.filter(v=>v.ai);let mv=0,off=0,offl=[];for(const v of V){if(Math.abs(v.speed)>2)mv++;const d=W.roadDist(v.x,v.z);if(d>1.5){off++;offl.push([Math.round(v.x),Math.round(v.z),d.toFixed(1)])}}return {n:V.length,moving:mv,off,offl:offl.slice(0,6)}})()"""))
        print(logs); await b.close()
asyncio.run(main())
