import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','Smoke'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""(()=>{const K=NICECITY.K;K.setTrack('profi','mech');K.setTrack('klein','koerper');K.openLog();
          const t=document.getElementById('logList').innerText;
          return {mech:t.includes('Bewegung & Kraft'),lvl:t.includes('Kl. 9/10'),k58:K.trackName('koerper','klein'),bio:K.trackName('genetik','profi'),phys:K.trackName('radio','klein'),
            heads:[...document.querySelectorAll('.logFach')].map(e=>e.textContent), txt:K.logText().split('\\n').filter(l=>/Bewegung|Stromkreise|Ernährung/.test(l)).slice(0,6)}})()""")
        print(r)
        await pg.screenshot(path='/home/claude/shots/smoke_log.png')
        print(logs[:5]); await b.close()
asyncio.run(main())
