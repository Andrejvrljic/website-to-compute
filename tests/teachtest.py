import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1180,'height':820})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=120000)
        await pg.fill('#pname','Lena'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        # simulate: rkern done today, rschutz running
        await ev("""(()=>{const M=NICECITY.mission.save;M.finished=(M.finished||[]).concat(['k_rkern']);M.log.push({id:'k_rkern',title:'Radioaktivität 1',t:Date.now()-3600e3,facts:[]});
          M.kurs.rschutz={s:2};M.active='k_rschutz';dispatchEvent(new CustomEvent('ncStart',{detail:{key:'k_rschutz'}}));
          for(const ok of [true,false,true])dispatchEvent(new CustomEvent('ncAnswer',{detail:{ok,first:true}}));
          dispatchEvent(new CustomEvent('ncPuzzle',{detail:{ok:true,tries:2}}));localStorage.setItem('nc_teach_subj','radio')})()""")
        await pg.wait_for_timeout(4000)
        await ev("NICECITY.gk.startAct('rschutz',1)"); await pg.wait_for_timeout(3000)
        await ev("document.querySelectorAll('.actOv').forEach(o=>o.remove());NICECITY.gk.unbusy()")
        await ev("document.getElementById('teachBtn').click()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/shots/v17_teach.png')
        print(await ev("document.querySelector('.tVerdict').textContent"), await ev("JSON.stringify(NICECITY.mission.save.tl)"))
        print(logs); await b.close()
asyncio.run(main())
