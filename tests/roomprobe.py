import asyncio
from playwright.async_api import async_playwright
ROOMS=['jenny','apt','aptBath','aptKitchen','villa','uni','depot','lab','cl_beach','cl_havana','cl_downtown','furn','weap','craft','v_cafe','v_lounge','v_arcade','v_diner','library']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':400,'height':300})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Room'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("NICECITY.renderer.setSize(16,16)")
        for rid in ROOMS:
            r = await pg.evaluate(f"""(()=>{{const N=NICECITY,I=N.interior,W=N.world;try{{I.enter('{rid}',{{x:0,z:0,rot:0}})}}catch(e){{return 'ENTER-ERR '+e}}
              const r=I.current();if(!r)return 'no room';const d=r.def;const blk=(lx,lz)=>{{const q=W.resolveCircle(d.ox+lx,d.oz+lz,0.4);return Math.hypot(q.x-(d.ox+lx),q.z-(d.oz+lz))>0.05}};
              const bad=[];if(blk(d.entry.x,d.entry.z))bad.push('entry');
              for(const s of r.spots){{if(s.show&&!s.show())continue;if(blk(s.x,s.z))bad.push('spot:'+s.label)}}
              const p=N.state.player;p.x=d.ox+d.exit.x;p.z=d.oz+d.d/2-0.6;const c=I.context(p);if(!c)bad.push('noExit');
              const n=r.spots.length;I.exit();return {{n,bad}}}})()""")
            print(rid, r)
        print(logs); await b.close()
asyncio.run(main())
