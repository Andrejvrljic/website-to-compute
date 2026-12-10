import asyncio, json, sys
N=int(sys.argv[1]) if len(sys.argv)>1 else 12
MIN=float(sys.argv[2]) if len(sys.argv)>2 else 22
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':400,'height':300})
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        r = await pg.evaluate("""((MIN)=>{const W=NICECITY.world;
          const used=[...Object.values(W.KURS).flatMap(k=>[k.g,...k.s]),...W.NPC_PTS];
          const out=[];
          for(let x=-410;x<=400;x+=3)for(let z=-370;z<=370;z+=3){
            const d=W.roadDist(x,z); if(d<1.0||d>3.2) continue;
            const t=W.terrainAt(x,z); if(t!==5&&t!==2&&t!==3) continue;
            let bad=false; for(let a=0;a<8&&!bad;a++){const ax=x+Math.cos(a)*2.2,az=z+Math.sin(a)*2.2; if(W.pointInBuilding(ax,1,az)||W.pools.some(q=>ax>q.x0-1&&ax<q.x1+1&&az>q.z0-1&&az<q.z1+1)) bad=true;}
            if(bad) continue;
            if(used.some(([ux,uz])=>Math.hypot(ux-x,uz-z)<MIN)) continue;
            if(W.bridges && W.segs.some(s=>s.bridge && Math.hypot((s.ax+s.bx)/2-x,(s.az+s.bz)/2-z)<40)) continue;
            out.push([x,z,W.districtAt(x,z)]);
          }
          return out})""", MIN)
        import math
        pts=[]
        while len(pts)<N:
            best=None;bd=-1
            for x,z,n in r:
                m=min([math.hypot(x-a,z-b) for a,b,_ in pts] or [999])
                if m>bd: bd=m;best=(x,z,n)
            if not best or bd<MIN: break
            pts.append(best)
        print(json.dumps(pts)); print('frei', len(r))
        await b.close()
asyncio.run(main())
