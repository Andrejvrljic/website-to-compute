import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for url in sys.argv[1:]:
            pg = await b.new_page(viewport={'width':400,'height':300})
            await pg.goto(url)
            await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
            print(url, await pg.evaluate("""(()=>{const W=NICECITY.world,c={};for(const b of W.buildings){const d=W.districtAt((b.x0+b.x1)/2,(b.z0+b.z1)/2);c[d]=(c[d]||0)+1}return {total:W.buildings.length,c}})()"""))
            await pg.close()
        await b.close()
asyncio.run(main())
