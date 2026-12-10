import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':400,'height':300})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Pz'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("NICECITY.renderer.setSize(16,16)")
        print(await pg.evaluate("""(()=>{const N=NICECITY,out=[];for(const t of ['profi','klein']){for(const S of N.K.SUBJECTS)N.K.setTrack(t,S.id);for(const m of N.gk.MIS)m.steps.forEach((s,k)=>{try{const c=s.pz();if(!c.check(c.answer).ok)out.push([t,m.id,k])}catch(e){out.push([t,m.id,k,String(e)])}})}
          const qs=[];for(const m of N.gk.MIS)for(const ids of Object.values(m.quiz))for(const i of ids)if(!N.mission.qById(i))qs.push(i);
          const noact=[];for(const m of N.gk.MIS)m.steps.forEach((s,k)=>{if(!s.act&&!s.geiger)noact.push(m.id+'_'+k)});
          const labs=Object.keys(N.gk.MIS.reduce((a,m)=>{m.steps.forEach(s=>{if(s.act&&s.act.lab)a[s.act.lab]=1});return a},{}));
          N.mission.save.track={};return {missions:N.gk.MIS.length,badPuzzles:out,missingQ:qs,stepsWithoutAct:noact,labsLinked:labs.length}})()"""))
        print(logs); await b.close()
asyncio.run(main())
