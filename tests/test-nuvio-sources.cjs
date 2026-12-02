const vm=require('vm'),fs=require('fs'),assert=require('assert');
(async()=>{
 let requests=0,active=0,peak=0,profile=1;
 const ctx={window:null,console,Promise,Date,JSON,Object,Array,Error,setTimeout,clearTimeout,setInterval(){},document:{addEventListener(){}},addEventListener(){},localStorage:{getItem(){return null},setItem(){}},LAUNCHER_CONFIG:{keys:{tmdb:'test'}},Vetro:{nuvioCatalogs(){return Promise.resolve({profile,sources:[{key:'a'.repeat(24),type:'movie',supported:true},{key:'not-valid',type:'movie',supported:true}]})},nuvioCatalogItems(){return Promise.resolve({items:[{id:'tt1',type:'movie'},{id:'tt2',type:'movie'},{id:'tmdb:3',type:'movie'},{id:'unknown:4',type:'movie'},{id:'tt1',type:'movie'}]})}},fetch:async url=>{requests++;active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,3));active--;const id=+(url.match(/find\/tt(\d+)/)?.[1]||url.match(/movie\/(\d+)/)?.[1]);const model={id,title:'Movie '+id,release_date:id===2?'2999-01-01':'2020-01-01',poster_path:'/poster.jpg',vote_average:8};return{ok:true,json:async()=>url.includes('/find/')?{movie_results:[model]}:model};}};ctx.window=ctx;
 for(const name of ['released-catalog.js','nuvio-sources.js'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/js/'+name,'utf8'),ctx);
 assert.equal((await ctx.NuvioSources.list()).sources.length,1);
 const items=await ctx.NuvioSources.items('a'.repeat(24),'',false);
 assert.deepEqual(Array.from(items,item=>item.tmdb),[1,3]);
 assert(items.every(item=>item.released==='2020-01-01'));
 assert(peak<=3);const before=requests;await ctx.NuvioSources.items('a'.repeat(24),'',false);assert(requests-before<=1,'Released metadata should be cached');
 profile=2;await ctx.NuvioSources.list(true);assert.equal(ctx.NuvioSources.profile(),2);
 await assert.rejects(ctx.NuvioSources.items('b'.repeat(24),'',false),/perfil atual/);
 console.log('PASS: catalog IDs, profile refresh, released-only titles, deduplication and bounded metadata requests.');
})().catch(error=>{console.error(error);process.exitCode=1});
