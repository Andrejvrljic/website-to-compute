import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':400,'height':300})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        await pg.fill('#pname','Probe'); await pg.click('#startBtn'); await pg.wait_for_timeout(1500)
        await pg.evaluate("NICECITY.renderer.setSize(16,16)")
        res = await pg.evaluate("""()=>{const N=NICECITY,W=N.world;const pts=[];
          const add=(tag,x,z,kind)=>{if(typeof x==='number'&&typeof z==='number'&&z>-1500)pts.push({tag,x,z,kind})};
          for(const [id,k] of Object.entries(W.KURS)){add(id+'.g',k.g[0],k.g[1],'npc');k.s.forEach((s,i)=>add(id+'.s'+i,s[0],s[1],'step'))}
          for(const n of N.mission.npcs)add('npc:'+n.id,n.x,n.z,'npc');
          const walk=(o,path)=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach((v,i)=>walk(v,path+'['+i+']'));return}
            if(typeof o.x==='number'&&typeof o.z==='number'&&o.x0===undefined)add('SPOT'+path,o.x,o.z,'door');for(const [k,v] of Object.entries(o))if(typeof v==='object')walk(v,path+'.'+k)};
          walk(W.SPOTS,'');
          for(const v of N.venues.VEN)add('venue:'+v.id,v.door[0],v.door[1],'door');
          for(const m of N.gk.MIS)m.steps.forEach((s,i)=>add('step:'+m.id+i,s.x,s.z,'step'));
          for(const q of W.POIS)add('poi:'+q.id,q.x,q.z,'step');
          const bad=[];
          for(const p of pts){const issues=[];
            if(W.pointInBuilding(p.x,1,p.z))issues.push('inBuilding');
            const rd=W.roadDist(p.x,p.z);if(rd<0&&p.kind!=='step')issues.push('onRoad '+rd.toFixed(1));
            let obs=0;W.nearObstacles(p.x,p.z,2,(o)=>{if(o.dead)return;const d=o.b?Math.hypot(Math.max(o.x0-p.x,0,p.x-o.x1),Math.max(o.z0-p.z,0,p.z-o.z1)):Math.hypot(o.x-p.x,o.z-p.z)-o.r;if(d<0.35&&!(o.r&&o.r<0.5&&p.kind==='npc'&&Math.hypot(o.x-p.x,o.z-p.z)<0.05))obs++});
            if(obs)issues.push('blocked x'+obs);
            const t=W.terrainAt(p.x,p.z);if(W.isWater(t)&&p.kind!=='step')issues.push('water');
            if(issues.length)bad.push([p.tag,Math.round(p.x*10)/10,Math.round(p.z*10)/10,issues.join(',')])}
          return {n:pts.length,bad}}""")
        print('points', res['n']); 
        for b2 in res['bad']: print(b2)
        print(logs); await b.close()
asyncio.run(main())
