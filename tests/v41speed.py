# v41: Pistole (bewusstlos), neue Endgeschwindigkeiten, Lenkstufen sehr sanft/sanft/mittel
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1024,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Speed'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        print('Lenkstufen:', await pg.evaluate("[...document.querySelectorAll('[data-s]')].map(b=>b.textContent+(b.classList.contains('sel')?'*':''))"))
        print('Pistole im Laden:', await pg.evaluate("(()=>{const w=NICECITY.shop.WEAPONS.find(w=>w.id==='pistol');return w&&[w.price,w.missions]})()"))
        r = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,pl=S.player,sl=t=>new Promise(r=>setTimeout(r,t));N.mission.save.weapons.push('pistol');N.arsenal.equip('pistol');N.wanted.wanted=0;
          const q=S.peds.find(q=>!q.spare&&q.kind==='street'&&q.st!=='lie'&&Math.abs(q.x)<200);pl.x=q.x;pl.z=q.z-6;pl.rot=0;q.st='idle';q.t=50;await sl(200);q.x=pl.x;q.z=pl.z+6;await sl(100);
          pl.punchT=0;const hit=N.ent.attack();await sl(600);const out={hit,pedSt:q.st,out:!!q.out,stars:Math.floor(N.wanted.wanted)};
          N.wanted.wanted=1.2;const o=N.wanted.spawnOfficerAt(pl.x,pl.z+5);o.x=pl.x;o.z=pl.z+5;await sl(150);pl.punchT=0;N.ent.attack();await sl(300);out.officerOut=o.out;
          return out})()""")
        print('Pistole:', r)
        r2 = await pg.evaluate("""(async()=>{const N=NICECITY,S=N.state,pl=S.player,E=N.ent,sl=t=>new Promise(r=>setTimeout(r,t));N.wanted.wanted=0;
          const W=N.world;let best=null;for(const e of W.edges){if(e.bridge)continue;const a=e.pts[0],c=e.pts[e.pts.length-1];if(Math.abs(a[0]-c[0])>1||e.pts.some(q=>Math.abs(q[0]-a[0])>1))continue;const L=Math.abs(a[1]-c[1]);if(!best||L>best.L)best={x:a[0]+e.half*0.5,z0:Math.min(a[1],c[1]),L}}
          for(const o of S.vehicles)if(o.ai&&Math.abs(o.x-best.x)<8)o.x+=500;
          const v=E.spawnVehicle(N.scene,'super',best.x,best.z0+5,0,'#ff0000');E.enterVehicleDirect(v);N.input.my=1;let mx=0;const t0=performance.now();
          while(performance.now()-t0<100000&&v.z<best.z0+best.L-5){mx=Math.max(mx,v.speed);v.x=best.x;v.h=0;v.vx=0;await sl(50)}N.input.my=0;return {maxKmh:Math.round(mx*3.6),def:Math.round(v.def.max*3.6),endZ:Math.round(v.z),sec:Math.round((performance.now()-t0)/1000),dmg:Math.round(v.damage||0),roadLen:Math.round(best.L)}})()""")
        print('Supersportwagen:', r2)
        print('ERRORS', errs[:3]); await b.close()
asyncio.run(main())
