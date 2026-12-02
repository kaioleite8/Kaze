/* Catalog descriptors contain opaque IDs only. Private addon URLs stay in the TV bridge. */
(function(){'use strict';
 var registry=null,pending=null,itemsPending={},metaCache={},generation=0,lastProfile=null;
 function timed(work,ms){var timer;return Promise.race([work,new Promise(function(resolve,reject){timer=setTimeout(function(){reject(Error('A fonte demorou para responder. Tente novamente.'));},ms);})]).then(function(value){clearTimeout(timer);return value;},function(error){clearTimeout(timer);throw error;});}
 function list(force){if(pending)return pending;if(!force&&registry&&Date.now()-registry.loaded<3600000)return Promise.resolve(registry);if(!window.Vetro||!Vetro.nuvioCatalogs)return Promise.reject(Error('A ponte do Nuvio não está instalada.'));
  pending=timed(Vetro.nuvioCatalogs(!!force),70000).then(function(data){if(data.error)throw Error(data.error);if(!Array.isArray(data.sources))throw Error('Resposta de fontes inválida');if(lastProfile!==null&&lastProfile!==data.profile){generation++;metaCache={};}lastProfile=data.profile;registry={sources:data.sources.filter(function(s){return /^[a-f0-9]{24}$/.test(s.key)&&['movie','series'].indexOf(s.type)>=0;}).map(function(s){s.genres=Array.isArray(s.genres)?s.genres:[];return s;}),profile:data.profile,failures:data.failures||0,loaded:Date.now()};pending=null;return registry;},function(error){pending=null;throw error;});return pending;
 }
 function json(url){return timed(fetch(url).then(function(r){if(!r.ok)throw Error('Metadados indisponíveis');return r.json();}),12000);}
 function resolve(meta){var type=meta.type==='series'?'tv':'movie',id=String(meta.id||''),imdb=/^tt\d+$/.test(id)?id:meta.imdb_id,match=/^tmdb:(?:(?:movie|tv|series):)?(\d+)$/.exec(id),tmdb=match&&match[1]||(/^\d+$/.test(String(meta.tmdb_id||''))?meta.tmdb_id:null),key=(window.LAUNCHER_CONFIG.keys||{}).tmdb,cacheKey=type+':'+(tmdb||imdb);
  if(!key||!tmdb&&!/^tt\d+$/.test(imdb||''))return Promise.resolve(null);if(metaCache[cacheKey])return Promise.resolve(metaCache[cacheKey]);
  var url='https://api.themoviedb.org/3/'+(tmdb?type+'/'+tmdb:'find/'+imdb)+'?api_key='+encodeURIComponent(key)+'&language=pt-BR'+(tmdb?'':'&external_source=imdb_id');
  return json(url).then(function(data){var model=tmdb?data:(type==='tv'?data.tv_results:data.movie_results||[])[0];if(!model)return null;var item=ReleasedCatalog.item(model,type,0);if(item){item.released=type==='tv'?model.first_air_date:model.release_date;if(Object.keys(metaCache).length>=500)delete metaCache[Object.keys(metaCache)[0]];metaCache[cacheKey]=item;}return item;}).catch(function(){return null;});
 }
 function fetchItems(source,genre,force){var id=source+'|'+(genre||''),version=generation;if(itemsPending[id])return itemsPending[id];
  itemsPending[id]=list(false).then(function(data){if(!data.sources.some(function(s){return s.key===source&&s.supported;}))throw Error('Esta fonte não está disponível no perfil atual.');return timed(Vetro.nuvioCatalogItems(source,genre||'',!!force),30000);}).then(function(data){if(data.error)throw Error(data.error);var input=(data.items||[]).slice(0,40),output=[],next=0;
   function worker(){var n=next++;if(n>=input.length)return Promise.resolve();return resolve(input[n]).then(function(item){output[n]=item;}).then(worker);}return Promise.all([worker(),worker(),worker()]).then(function(){if(version!==generation)throw Error('O perfil do Nuvio mudou. Abra as fontes novamente.');var seen={};return output.filter(function(item){if(!item||seen[item.id])return false;seen[item.id]=true;return true;}).slice(0,25);});
  }).then(function(items){delete itemsPending[id];if(!items.length)throw Error('Nenhum título já lançado e compatível foi encontrado nesta fonte.');return items;},function(error){delete itemsPending[id];throw error;});return itemsPending[id];
 }
 window.NuvioSources={list:list,items:fetchItems,profile:function(){return lastProfile;}};
})();
