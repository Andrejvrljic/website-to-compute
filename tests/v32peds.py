# v32: Fußgängerdichte je Viertel + Fahrer fällt beim Autoklau raus und läuft weiter
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Peds'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""(()=>{const N=NICECITY,W=N.world,c={};let vis=0,sp=0;
          for(const q of N.state.peds){if(q.spare){sp++;continue}vis++;const d=q.kind==='beach'?'Strand(beach)':W.districtAt(q.x,q.z);c[d]=(c[d]||0)+1}
          return {total:N.state.peds.length,visible:vis,spare:sp,byDistrict:c}})()""")
        print(r)
        r2 = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,sl=t=>new Promise(r=>setTimeout(r,t));
          const pl=S.player;if(pl.inVeh)N.ent.exitVehicle();
          const v=S.vehicles.find(v=>v.ai&&v.type!=='police'&&!v.def.water&&Math.abs(v.x)<300);
          if(!v)return 'kein KI-Auto';
          const lx=Math.cos(v.h),lz=-Math.sin(v.h);pl.x=v.x-lx*(v.def.wid/2+1);pl.z=v.z-lz*(v.def.wid/2+1);pl.cooldown=0;
          N.input.action=true;await sl(300);N.input.action=false;
          const q=S.peds.find(q=>q.spare&&q.st!=='off');if(!q)return {fail:'kein Fahrer',inVeh:!!pl.inVeh};
          const log=[];for(let i=0;i<24;i++){log.push(q.st+'/'+q.fall.toFixed(1)+'/'+q.kind);await sl(500)}
          return {inVeh:pl.inVeh===v,carPos:[+v.x.toFixed(1),+v.z.toFixed(1)],startDist:+Math.hypot(q.home.x-v.x,q.home.z-v.z).toFixed(2),
            nowDist:+Math.hypot(q.x-v.x,q.z-v.z).toFixed(1),states:[...new Set(log)],wanted:+N.wanted.wanted.toFixed(2)}})()""")
        print(r2)
        await pg.screenshot(path='/home/claude/shots/v32_jack.png')
        # Mehrfachklau: Reserve rotiert ohne Fehler
        r3 = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,sl=t=>new Promise(r=>setTimeout(r,t));let n=0;
          for(let k=0;k<11;k++){const pl=S.player;if(pl.inVeh){N.ent.exitVehicle();await sl(200)}
            const v=S.vehicles.find(v=>v.ai&&v.type!=='police'&&!v.def.water);if(!v)break;
            pl.x=v.x+Math.cos(v.h)*2.2;pl.z=v.z-Math.sin(v.h)*2.2;pl.cooldown=0;N.input.action=true;await sl(250);N.input.action=false;if(pl.inVeh===v)n++}
          N.wanted.wanted=0;return {jacked:n,spareActive:S.peds.filter(q=>q.spare&&q.st!=='off').length}})()""")
        print(r3)
        # Downtown-Screenshot zu Fuß
        await pg.evaluate("(()=>{const N=NICECITY,pl=N.state.player;if(pl.inVeh)N.ent.exitVehicle();pl.x=20;pl.z=-60})()"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/shots/v32_downtown.png')
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
