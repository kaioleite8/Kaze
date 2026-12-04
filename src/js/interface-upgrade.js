/* Settle personal interface: local preferences, cached content and remote navigation. */
(function(){
 'use strict';
 var PREF_KEY='settle.interface.v1',prefs={},allRows=[],index=[],indexSignature='',lastShelf='',shelfTimer=0,shelfImageToken=0,lastAccent='',manager=null,categoryFocus=false;
 try{prefs=JSON.parse(localStorage.getItem(PREF_KEY))||{};}catch(error){}
 if(!Array.isArray(prefs.order))prefs.order=[];if(!prefs.hidden||typeof prefs.hidden!=='object')prefs.hidden={};if(!prefs.limits||typeof prefs.limits!=='object')prefs.limits={};
 var categories=[{id:'all',label:'Todos'},{id:'pinned',label:'Fixados'},{id:'recent',label:'Recentes'},{id:'video',label:'Vídeo'},{id:'music',label:'Música'},{id:'games',label:'Jogos'},{id:'tools',label:'Ferramentas'}];
 if(!categories.some(function(c){return c.id===prefs.category;}))prefs.category='all';
 function save(){try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs));}catch(error){}}
 function normalize(value){var text=String(value||'').toLowerCase();return text.normalize?text.normalize('NFD').replace(/[\u0300-\u036f]/g,''):text;}
 function node(tag,cls,text){var el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
 function ui(){return window.Settle&&Settle.ui;}
 function toast(text){if(window.Settle)Settle.toast(text);}
 function rowId(row){if(row.key)return row.key;var title=normalize(row.title);if(row.kind==='spotify')return 'spotify.library';if(row.kind==='youtube'){if(/recomendad/.test(title))return 'youtube.recommended';var channel=(window.SETTLE_YOUTUBE_CHANNELS||[]).filter(function(c){return title.indexOf(normalize(c.name))>=0;})[0];return 'youtube.'+(channel?channel.id:title);}if(/em alta.*filmes/.test(title))return 'nuvio.movies';if(/em alta.*series/.test(title))return 'nuvio.series';if(/anime/.test(title))return 'nuvio.anime';return 'nuvio.'+title.replace(/[^a-z0-9]+/g,'-');}
 function rowTitle(row){return String(row.title||'').replace(/^Em alta no Nuvio · /,'Nuvio · ').replace(/^TizenTube · /,'TizenTube · ');}
 function identity(item){return item.kind==='youtube'?'youtube:'+item.videoId:item.kind==='spotify'?'spotify:'+item.playlistId:item.tmdb?(item.type||'movie')+':'+item.tmdb:item.id||item.title;}
 function buildIndex(){var signature=allRows.map(function(row){return rowId(row)+':'+row.items.map(function(item){return identity(item)+'='+item.title;}).join('|');}).join('\n');if(signature===indexSignature)return;indexSignature=signature;index=[];var seen={};allRows.forEach(function(row){(row.items||[]).forEach(function(item){var key=identity(item);if(seen[key])return;seen[key]=true;index.push({key:key,item:item,text:normalize([item.title,item.prov,item.meta,row.title].join(' '))});});});}
 function prepareCollections(rows){allRows=(rows||[]).filter(function(row){return row&&Array.isArray(row.items);});buildIndex();var ranked=allRows.map(function(row,i){var id=rowId(row),rank=prefs.order.indexOf(id);return {row:row,id:id,rank:id==='nuvio.movies'?-1:rank<0?1000+i:rank};}).filter(function(r){return r.id==='nuvio.movies'||!prefs.hidden[r.id];});ranked.sort(function(a,b){return a.rank-b.rank;});return ranked.map(function(entry){var row=entry.row,limit=entry.id==='spotify.library'?0:prefs.limits[entry.id];return {key:entry.id,title:row.title,subtitle:row.subtitle||'',kind:row.kind,items:limit>0?row.items.slice(0,limit):row.items};});}
 function search(query){var terms=normalize(query).trim().split(/\s+/).filter(Boolean);if(!terms.length)return[];return index.filter(function(record){return terms.every(function(term){return record.text.indexOf(term)>=0;});}).slice(0,24).map(function(record){return record.item;});}
 function mergeSearch(items){var seen={};return (items||[]).filter(function(item){var key=item.app?'app:'+item.app.id:identity(item);if(!item.title||seen[key])return false;seen[key]=true;return true;}).slice(0,32);}
 function categoryOf(app){var text=normalize((app.id||'')+' '+(app.label||app.name||''));if(/spotify|deezer|navidrome|apple.?music|tidal|music/.test(text))return 'music';if(/moonlight|retroarch|xbox|geforce|steam|game.?pass|gaming/.test(text))return 'games';if(/nuvio|youtube|tizentube|netflix|prime.?video|globoplay|crunchyroll|twitch|kick.?tv|tessel|vlc|aquaplay|iptv|stremio|disney|paramount|plex|pluto|fire.?tv|hbo|max\b/.test(text))return 'video';return 'tools';}
 function filterApps(apps, dock) {
     if (prefs.category === 'all') return apps;
     if (prefs.category === 'pinned') {
         var byId = Object.create(null);
         var pinned = [];
         apps.forEach(function (app) { byId[app.id] = app; });
         (dock || []).forEach(function (app) {
             if (app.id && byId[app.id]) {
                 pinned.push(byId[app.id]);
                 delete byId[app.id];
             }
         });
         return pinned;
     }
     if (prefs.category === 'recent') {
         var history = Platform.launchHistory();
         return apps.filter(function (app) {
             return Number(history[app.id]) > 0;
         }).sort(function (a, b) {
             return history[b.id] - history[a.id] || a.label.localeCompare(b.label);
         });
     }
     return apps.filter(function (app) { return categoryOf(app) === prefs.category; });
 }
 function syncCategories(){var apps=document.getElementById('apps');if(!apps)return;var bar=document.getElementById('app-categories');if(!bar){bar=node('div','app-categories');bar.id='app-categories';bar.setAttribute('aria-label','Categorias de aplicativos');categories.forEach(function(c){var button=node('button','app-category',c.label);button.setAttribute('data-category',c.id);button.onclick=function(){setCategory(c.id);};bar.appendChild(button);});apps.insertBefore(bar,document.getElementById('a-clip'));var empty=node('div','app-category-empty','Nenhum aplicativo nesta categoria');empty.id='app-category-empty';apps.appendChild(empty);}
  if (!document.getElementById('a-grid').firstElementChild) categoryFocus = true;
  apps.classList.toggle('browsing-categories', categoryFocus);
  Array.prototype.forEach.call(bar.children,function(button){var selected=button.getAttribute('data-category')===prefs.category;button.classList.toggle('selected',selected);button.classList.toggle('on',selected&&categoryFocus);button.setAttribute('aria-selected',String(selected));});
  var empty=document.getElementById('app-category-empty');
  var hasApps=!!document.getElementById('a-grid').firstElementChild;
  var message=prefs.category==='recent'?'Os apps abertos pelo Kaze aparecem aqui.':prefs.category==='pinned'?'Fixe um app no dock para vê-lo aqui.':'Nenhum aplicativo nesta categoria';
  if(empty.textContent!==message) empty.textContent=message;
  empty.style.display=hasApps?'none':'';
  var hint=document.getElementById('a-hint');if(hint)hint.textContent=categoryFocus?'← → Categorias · ↓ Aplicativos · Voltar': '↑ Categorias · Segure OK para organizar · Voltar';
 }
 function setCategory(id) {
     if (id === prefs.category) return;
     prefs.category = id;
     save();
     if (ui()) ui().refreshApps(true);
 }
 function providerAccent(item){return item&&item.kind==='spotify'?'#4CE18A':item&&item.kind==='youtube'?'#FF7777':'#FFB94F';}
 function localArt(source){if(!source)return '';var name=source.split('/').pop(),map=window.SETTLE_POSTER_MAP||{};return map[source]||map[name]||source.replace('/w342/','/w185/');}
 var shelf=null;
 function createShelf(){if(shelf)return;shelf=node('section','app-shelf');shelf.id='app-shelf';shelf.setAttribute('aria-label','Destaque do aplicativo');var info=node('div','app-shelf-info');info.appendChild(node('div','app-shelf-tag'));info.appendChild(node('div','app-shelf-title'));info.appendChild(node('div','app-shelf-meta'));var art=node('div','app-shelf-art'),image=node('img');image.alt='';image.decoding='async';art.appendChild(image);shelf.appendChild(info);shelf.appendChild(art);document.getElementById('stage').appendChild(shelf);}
 function featured(app){var id=String(app.id||''),row=null;if(/Nuvio/i.test(id))row=allRows.filter(function(r){return rowId(r)==='nuvio.movies';})[0];else if(id==='rJeHak5zRg.Spotify')row=allRows.filter(function(r){return r.kind==='spotify';})[0];else if(id==='xvvl3S1TT1.TizenTubeStandalone')row=allRows.filter(function(r){return rowId(r)==='youtube.recommended';})[0]||allRows.filter(function(r){return r.kind==='youtube';})[0];if(!row||!row.items.length)return null;return row.items[0];}
 function updateShelf(view){var stage=document.getElementById('stage'),active=stage.getAttribute('data-home-layout')==='panorama'&&view.zone==='dock'&&view.app&&!view.app.kind&&view.app.id;stage.classList.toggle('app-shelf-visible',!!active);if(!active){clearTimeout(shelfTimer);lastShelf='';shelfImageToken++;return;}createShelf();var app=view.app,item=featured(app),key=[app.id,item&&identity(item),item&&item.art,app.label].join('|');if(key===lastShelf)return;lastShelf=key;clearTimeout(shelfTimer);var token=++shelfImageToken;var youtube=app.id==='xvvl3S1TT1.TizenTubeStandalone',spotify=app.id==='rJeHak5zRg.Spotify',nuvio=/Nuvio/i.test(app.id),accent=spotify?'#4CE18A':youtube?'#FF7777':nuvio?'#FFB94F':'#B6C8F4';shelf.style.setProperty('--shelf-accent',accent);
  shelf.querySelector('.app-shelf-tag').textContent=(youtube?'TizenTube':app.label)+(item?(spotify?' · Sua playlist':youtube?' · Vídeo em destaque':' · Em alta'):'');shelf.querySelector('.app-shelf-title').textContent=item?item.title:app.label;shelf.querySelector('.app-shelf-meta').textContent=item?(spotify?'OK abre o Spotify · ↓ Explorar fileiras':youtube?'OK abre o TizenTube · ↓ Explorar fileiras':'OK abre o Nuvio · ↓ Explorar filmes'):/FireTV/i.test(app.id)?'Entrada HDMI 1 · OK para abrir':'OK para abrir · Segure OK para organizar';
  var image=shelf.querySelector('img');image.style.opacity='0';shelf.classList.toggle('shelf-square',!!(item&&item.kind==='spotify'));var source=item?localArt(item.art):view.cell&&view.cell.querySelector('img')&&view.cell.querySelector('img').src||'';shelf.classList.toggle('shelf-no-art',!source);if(!source){image.removeAttribute('src');return;}shelfTimer=setTimeout(function(){if(token!==shelfImageToken)return;image.onload=function(){if(token===shelfImageToken)image.style.opacity='1';};image.onerror=function(){if(token===shelfImageToken)shelf.classList.add('shelf-no-art');};image.src=source;},220);
 }
 function onPaint(view){var accent=window.NimboTheme?NimboTheme.accent(view.row):providerAccent(view.item);if(accent!==lastAccent){document.getElementById('stage').style.setProperty('--content-accent',accent);lastAccent=accent;}updateShelf(view);if(view.zone==='apps')syncCategories();else categoryFocus=false;}
 function orderedRows(){return allRows.map(function(row,i){var id=rowId(row),rank=prefs.order.indexOf(id);return {row:row,id:id,rank:id==='nuvio.movies'?-1:rank<0?1000+i:rank};}).sort(function(a,b){return a.rank-b.rank;});}
 function limitOptions(entry){return entry.id==='spotify.library'?[0]:entry.row.kind==='youtube'?[10,20]:[10,20,0];}
 function limitLabel(entry){var limit=prefs.limits[entry.id]||0;return entry.id==='spotify.library'?'Todas':limit?String(limit):'Todos';}
 function commitOrder(){prefs.order=manager.entries.map(function(e){return e.id;});save();}
 function renderManager(){var list=document.getElementById('row-manager-list');list.textContent='';manager.entries.forEach(function(entry,index){var line=node('div','row-manager-row');line.classList.toggle('moving',manager.moving&&manager.row===index);line.classList.toggle('disabled-row',!!prefs.hidden[entry.id]);line.appendChild(node('span','row-manager-name',rowTitle(entry.row)));var locked=entry.id==='nuvio.movies',values=[locked?'Na Home':prefs.hidden[entry.id]?'Oculta':'Visível',limitLabel(entry),locked?'Fixa':manager.moving&&manager.row===index?'↑ ↓ Mover':'Mover'];values.forEach(function(text,col){var button=node('button','row-manager-action',text);button.classList.toggle('on',manager.row===index&&manager.col===col);button.disabled=locked&&(col===0||col===2)||entry.id==='spotify.library'&&col===1;button.onclick=function(){manager.row=index;manager.col=col;activateManager();};line.appendChild(button);});list.appendChild(line);});var foot=document.getElementById('row-manager-actions');Array.prototype.forEach.call(foot.children,function(button,col){button.classList.toggle('on',manager.row===manager.entries.length&&manager.col===col);});var selected=manager.row<manager.entries.length?list.children[manager.row]:null;if(selected&&selected.scrollIntoView)selected.scrollIntoView({block:'nearest'});document.getElementById('row-manager-help').textContent=manager.moving?'↑ ↓ Mover a fileira · OK Confirmar · Voltar Cancelar movimento':'↑ ↓ Fileiras · ← → Opções · OK Alterar · Alterações salvas automaticamente';}
 function applyRows(){if(ui())(ui().applyRowsNow||ui().applyRows)(allRows);}
 function closeManager(){if(!manager)return;if(manager.moving&&manager.orderBefore){prefs.order=manager.orderBefore;manager.entries=orderedRows();}var previous=manager.previous;manager=null;document.getElementById('row-manager').classList.remove('open');Settle.state.zone=previous==='cc'||previous==='enhance'?'dock':previous;applyRows();if(ui()){ui().keepAwake();ui().paint();}}
 function activateManager(){if(manager.row===manager.entries.length){if(manager.col===0)return closeManager();closeManager();Settle.ask({title:'Restaurar as fileiras?',lines:['A ordem, a visibilidade e a quantidade de itens voltarão ao padrão. Seus docks e playlists serão mantidos.'],yes:'Restaurar',no:'Cancelar'},function(){prefs.order=[];prefs.hidden={};prefs.limits={};save();applyRows();});return;}var entry=manager.entries[manager.row];if(manager.col===0){if(entry.id==='nuvio.movies'){toast('Nuvio Filmes permanece na página inicial.');return;}prefs.hidden[entry.id]=!prefs.hidden[entry.id];save();}else if(manager.col===1){var options=limitOptions(entry);if(options.length===1)return;var at=options.indexOf(prefs.limits[entry.id]||0);prefs.limits[entry.id]=options[(at+1)%options.length];save();}else{if(entry.id==='nuvio.movies')return;if(manager.moving){manager.moving=false;commitOrder();}else{manager.orderBefore=prefs.order.slice();manager.moving=true;}}renderManager();}
 function openManager(){if(!ui()||!allRows.length){toast('Aguarde os conteúdos carregarem.');return;}ui().closeControlCenter();var previous=Settle.state.zone;manager={entries:orderedRows(),row:0,col:0,moving:false,previous:previous};var panel=document.getElementById('row-manager');if(!panel){panel=node('section','row-manager');panel.id='row-manager';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Gerenciar fileiras');var head=node('div','row-manager-head');head.appendChild(node('h1',null,'Suas fileiras'));head.appendChild(node('p',null,'Organize o que aparece no Settle'));panel.appendChild(head);var labels=node('div','row-manager-columns');['Fileira','Exibir','Itens','Posição'].forEach(function(text){labels.appendChild(node('span',null,text));});panel.appendChild(labels);var list=node('div','row-manager-list');list.id='row-manager-list';panel.appendChild(list);var actions=node('div','row-manager-actions');actions.id='row-manager-actions';['Concluído','Restaurar fileiras'].forEach(function(text,col){var button=node('button',null,text);button.onclick=function(){manager.row=manager.entries.length;manager.col=col;activateManager();};actions.appendChild(button);});panel.appendChild(actions);var help=node('p','row-manager-help');help.id='row-manager-help';panel.appendChild(help);document.getElementById('stage').appendChild(panel);}Settle.state.zone='enhance';ui().keepAwake();ui().paint();panel.classList.add('open');renderManager();}
 function managerKey(code){var back=code===10009||code===27||code===8,ok=code===13||code===65376;if(back){if(manager.moving){prefs.order=manager.orderBefore;manager.entries=orderedRows();manager.moving=false;renderManager();}else closeManager();return;}if(manager.moving){if(ok){manager.moving=false;commitOrder();}else if(code===38||code===40){var target=manager.row+(code===38?-1:1);if(target>0&&target<manager.entries.length){var entry=manager.entries[manager.row];manager.entries[manager.row]=manager.entries[target];manager.entries[target]=entry;manager.row=target;}}}else if(code===38)manager.row=Math.max(0,manager.row-1);else if(code===40){manager.row=Math.min(manager.entries.length,manager.row+1);if(manager.row===manager.entries.length)manager.col=Math.min(manager.col,1);}else if(code===37)manager.col=Math.max(0,manager.col-1);else if(code===39)manager.col=Math.min(manager.row===manager.entries.length?1:2,manager.col+1);else if(ok)return activateManager();renderManager();}
 function capture(event) {
     if (!window.Settle) return;
     var code = event.keyCode;
     if (manager) {
         event.preventDefault(); event.stopImmediatePropagation();
         if (event.type === 'keydown') { ui().keepAwake(); managerKey(code); }
         return;
     }
     if (Settle.state.zone !== 'apps' || event.type !== 'keydown') return;
     var hasApps = !!document.getElementById('a-grid').firstElementChild;
     if (!categoryFocus && !(code === 38 && ui().appsIndex() < 6) && hasApps) return;
     var back = code === 10009 || code === 65385 || code === 27 || code === 8;
     if (!hasApps && back) return; // the normal library handler returns to the dock
     if (!categoryFocus && hasApps) categoryFocus = true;
     else if (code === 37 || code === 39) {
         categoryFocus = true;
         var at = categories.map(function (c) { return c.id; }).indexOf(prefs.category);
         var next = Math.max(0, Math.min(at + (code === 37 ? -1 : 1), categories.length - 1));
         setCategory(categories[next].id);
     } else if (code === 40 || code === 13 || code === 65376 || back) {
         categoryFocus = !hasApps;
     } else if (code === 38) categoryFocus = true;
     else return;
     syncCategories();
     ui().keepAwake(); event.preventDefault(); event.stopImmediatePropagation();
 }
 document.addEventListener('keydown',capture,true);document.addEventListener('keyup',capture,true);
 document.addEventListener('visibilitychange',function(){if(document.hidden){clearTimeout(shelfTimer);if(manager)closeManager();}});
 var searchInput=document.getElementById('sr-in');if(searchInput)searchInput.placeholder='Filmes, séries, vídeos, playlists e apps';
 window.HomeEnhancements={prepareCollections:prepareCollections,search:search,mergeSearch:mergeSearch,onPaint:onPaint,filterApps:filterApps,afterAppsList:syncCategories,reloadPreferences:function(){try{prefs=JSON.parse(localStorage.getItem(PREF_KEY))||{};}catch(e){prefs={};}if(!Array.isArray(prefs.order))prefs.order=[];if(!prefs.hidden)prefs.hidden={};if(!prefs.limits)prefs.limits={};if(!prefs.category)prefs.category='all';},rawRows:function(){return allRows.slice();},rowKey:rowId,setRowLimit:function(key,limit){if(key==='spotify.library')return;prefs.limits[key]=limit;save();applyRows();},hideRow:function(key){if(key==='nuvio.movies')return;prefs.hidden[key]=true;save();applyRows();},openRowsManagerAt:function(key,col,moving){openManager();if(!manager)return;var at=manager.entries.map(function(entry){return entry.id;}).indexOf(key);manager.row=Math.max(0,at);manager.col=col||0;if(moving)activateManager();else renderManager();},openRowsManager:openManager,closeRowsManager:closeManager,normalize:normalize,categoryOf:categoryOf};
})();
