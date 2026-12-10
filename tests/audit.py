import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':400,'height':300})
        logs=[]; pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
        await pg.goto('file:///home/claude/miami/dist/index.html')
        await pg.wait_for_function("document.getElementById('loading').textContent==='Bereit!'", timeout=150000)
        res = await pg.evaluate("""(()=>{const N=NICECITY,W=N.world,D=N.built().deco;const R={};
          const inR=(l,x,z,m)=>l.find(q=>x>q.x0-m&&x<q.x1+m&&z>q.z0-m&&z<q.z1+m);
          const inB=(x,z,m)=>W.buildings.find(q=>x>q.x0+m&&x<q.x1-m&&z>q.z0+m&&z<q.z1-m);
          const add=(k,v)=>{(R[k]=R[k]||[]).push(v)};
          const veg=[...D.palms.map(q=>['palm',q.x,q.z,0.6]),...D.trees.filter(q=>q.sx<0.45).map(q=>['tree',q.x,q.z,0.8]),...D.shrubs.filter(q=>q.s).map(q=>['shrub',q.x,q.z,0.5])];
          for(const [t,x,z,r] of veg){
            if(inR(W.pools,x,z,r))add('veg_in_pool',[t,Math.round(x),Math.round(z)]);
            if(inB(x,z,-r+0.2))add('veg_in_building',[t,Math.round(x),Math.round(z)]);
            if(W.onRoad(x,z,0.2))add('veg_on_road',[t,Math.round(x),Math.round(z)]);
            if(W.isWater(W.terrainAt(x,z))&&t!=='tree')add('veg_in_water',[t,Math.round(x),Math.round(z)]);
            if(inR(W.parking,x,z,0))add('veg_on_parking',[t,Math.round(x),Math.round(z)]);}
          // Pools
          for(const q of W.pools){const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;
            if(W.buildings.some(b=>b.kind!=='podium'&&q.x0<b.x1&&q.x1>b.x0&&q.z0<b.z1&&q.z1>b.z0))add('pool_overlaps_building',[Math.round(cx),Math.round(cz)]);
            if(W.roadDist(cx,cz)<Math.max(q.x1-q.x0,q.z1-q.z0)/2+0.5)add('pool_near_road',[Math.round(cx),Math.round(cz),W.roadDist(cx,cz).toFixed(1)]);}
          // Gebäude
          const Bs=W.buildings;for(let i=0;i<Bs.length;i++){const a=Bs[i];
            for(let j=i+1;j<Bs.length;j++){const c=Bs[j];if(a.kind==='podium'||c.kind==='podium')continue;if(a.garage===c||c.garage===a)continue;const ox=Math.min(a.x1,c.x1)-Math.max(a.x0,c.x0),oz=Math.min(a.z1,c.z1)-Math.max(a.z0,c.z0);if(ox>0.3&&oz>0.3)add('building_overlap',[a.kind,c.kind,Math.round(a.x0),Math.round(a.z0)])}
            let hit=false;for(let x=a.x0+0.5;x<a.x1;x+=1.5)for(let z=a.z0+0.5;z<a.z1;z+=1.5)if(W.onRoad(x,z,-0.3))hit=true;if(hit)add('building_on_road',[a.kind,Math.round(a.x0),Math.round(a.z0),Math.round(a.x1),Math.round(a.z1)]);
            const cx=(a.x0+a.x1)/2,cz=(a.z0+a.z1)/2;if(W.isWater(W.terrainAt(cx,cz)))add('building_in_water',[a.kind,Math.round(cx),Math.round(cz)])}
          for(const a of Bs){if(a.kind==='podium')continue;let near=false;for(let x=a.x0;x<=a.x1;x+=1)for(const z of [a.z0,a.z1])if(W.roadDist(x,z)<2.4)near=true;for(let z=a.z0;z<=a.z1;z+=1)for(const x of [a.x0,a.x1])if(W.roadDist(x,z)<2.4)near=true;if(near)add('building_on_sidewalk',[a.kind,Math.round(a.x0),Math.round(a.z0)])}
          // Fußgänger
          const peds=(N.state.peds||[]).filter(q=>W.pointInBuilding(q.x,1,q.z));if(peds.length)add('ped_in_building',peds.length);
          // Parkplätze
          for(const q of W.parking){const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;if(Bs.some(b=>q.x0<b.x1&&q.x1>b.x0&&q.z0<b.z1&&q.z1>b.z0))add('parking_overlaps_building',[Math.round(cx),Math.round(cz)])}
          // Bodenmöbel (y=0, klein) in Gebäuden, Pools, auf Straßen
          for(const q of D.props){if(q.y!==0||Math.max(q.sx,q.sz)>2||q.sy>7)continue;
            if(inR(W.pools,q.x,q.z,0))add('prop_in_pool',[Math.round(q.x),Math.round(q.z),q.color]);
            if(inB(q.x,q.z,0.6))add('prop_in_building',[Math.round(q.x),Math.round(q.z),q.color,q.sy]);
            if(W.onRoad(q.x,q.z,-0.4))add('prop_on_road',[Math.round(q.x),Math.round(q.z),q.color,q.sy])}
          const out={};for(const [k,v] of Object.entries(R))out[k]={n:v.length,ex:v.slice(0,6)};
          return {counts:{veg:veg.length,props:D.props.length,pools:W.pools.length,bld:Bs.length},out}})()""")
        print(json.dumps(res, indent=0)); print(logs); await b.close()
asyncio.run(main())
