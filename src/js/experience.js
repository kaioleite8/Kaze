/* Local-only navigation memory and visual controls. No permanent polling service. */
(function(){'use strict';
 var KEY='settle.experience.v1',MEM='settle.row-memory.v1',defaults={layout:'panorama',surface:'solid',wall:'photo',labels:'always',cinema:true,lite:true,size:'normal',background:30,motion:180},settings={},memory={},memoryTimer=0,panel=null,header=false,releaseOK=false,launch=null,pending=null,lastView=null,cinema=null,cinemaKey='',cinemaTimer=0,imageToken=0,currentOptions='',fallback=null,backdropRequest=null;
 function parse(key){try{return JSON.parse(localStorage.getItem(key))||{};}catch(e){return{};}}
 function clean(value){return{
     layout:['panorama','catalog','apps'].indexOf(value.layout)>=0?value.layout:defaults.layout,
     surface:value.surface==='glass'?'glass':'solid',
     wall:value.wall==='plain'?'plain':'photo', labels:value.labels==='focus'?'focus':'always',
     cinema:typeof value.cinema==='boolean'?value.cinema:defaults.cinema,lite:typeof value.lite==='boolean'?value.lite:defaults.lite,size:['compact','normal','large'].indexOf(value.size)>=0?value.size:defaults.size,background:[15,30,45].indexOf(value.background)>=0?value.background:defaults.background,motion:[0,180,300].indexOf(value.motion)>=0?value.motion:defaults.motion};}
 settings=clean(parse(KEY));memory=parse(MEM);if(!memory||typeof memory!=='object'||Array.isArray(memory))memory={};
 function node(tag,cls,text){var el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
 function stage(){return document.getElementById('stage');}function api(){return window.Settle&&Settle.ui;}function options(){if(panel&&panel.type==='appearance'&&panel.draft)return panel.draft;var value=settings;if(window.LuarRows&&window.Settle&&Settle.ui){var row=Settle.ui.rowsInfo().filter(function(r){return r.index===Settle.state.row;})[0];if(row&&row.row.key){var cfg=LuarRows.config(row.row.key);value=Object.assign({},settings);if(cfg.size!=='auto')value.size=cfg.size;if(cfg.background!=='auto')value.background=cfg.background;if(cfg.cinema!=='auto')value.cinema=cfg.cinema;}}return value;}
 function keyOf(row){if(row.key)return row.key;return window.HomeEnhancements?HomeEnhancements.rowKey({title:row.title||'',kind:row.kind}):row.title||'';}
 function itemKey(item){return item?(item.kind==='youtube'?'yt:'+item.videoId:item.kind==='spotify'?'sp:'+item.playlistId:item.id||(item.type||'movie')+':'+item.tmdb):'';}
 function flushMemory(){clearTimeout(memoryTimer);try{localStorage.setItem(MEM,JSON.stringify(memory));}catch(e){}}
 function rememberRow(row,index){if(!row||!row.list||!row.list[index]||!row.title)return;var key=keyOf(row),id=itemKey(row.list[index]),old=memory[key];if(old&&old.id===id&&old.index===index)return;memory[key]={id:id,index:index};clearTimeout(memoryTimer);memoryTimer=setTimeout(flushMemory,800);}
 function rowIndex(row,index){var saved=memory[keyOf(row)];if(!saved||!row.list||!row.list.length)return Math.max(0,Math.min(index||0,(row.list||[]).length-1));var found=row.list.map(itemKey).indexOf(saved.id);return found>=0?found:Math.max(0,Math.min(+saved.index||0,row.list.length-1));}
 function rows(){return api()?api().rowsInfo():[];}function current(){var info=rows();for(var n=0;n<info.length;n++)if(info[n].index===Settle.state.row)return info[n];return null;}
 function willLaunch(item){if(!item||!api())return;var row=current();if(!row)return;rememberRow(row.row,Settle.state.ri);launch={row:keyOf(row.row),id:itemKey(row.row.list[Settle.state.ri]),index:Settle.state.ri,at:Date.now()};flushMemory();}
 function beforeHide(){clearTimeout(cinemaTimer);if(backdropRequest){backdropRequest.onload=null;backdropRequest.removeAttribute('src');backdropRequest=null;}imageToken++;flushMemory();if(launch&&Date.now()-launch.at<20000){pending=launch;launch=null;}}
 function restoreAfterReturn(){if(!pending||document.hidden||!api())return false;var saved=pending;pending=null;var info=rows(),found=info.filter(function(r){return keyOf(r.row)===saved.row;})[0];if(!found)return false;var index=found.row.list.map(itemKey).indexOf(saved.id);api().goRow(found.index,index>=0?index:Math.min(saved.index,found.row.list.length-1));return true;}
 function applyOptions(){var value=options(),signature=JSON.stringify(value);if(signature===currentOptions)return;currentOptions=signature;var el=stage();if(!el)return;el.setAttribute('data-home-layout',value.layout);
 el.setAttribute('data-surface',value.surface);
 el.setAttribute('data-home-wall',value.wall);el.setAttribute('data-dock-labels',value.labels);
 if(api() && api().paintDock) api().paintDock();
 el.classList.toggle('experience-lite',value.lite);el.classList.toggle('experience-cinema',value.cinema);el.setAttribute('data-poster-size',value.size);el.style.setProperty('--experience-motion',(value.lite?0:value.motion)+'ms');el.style.setProperty('--cinema-opacity',String(value.background/100));el.style.setProperty('--poster-width',KazeArtwork.width(value.size)+'px');el.style.setProperty('--video-width',KazeArtwork.width(value.size)+'px');cinemaKey='';if(api()&&window.Settle){var state=Settle.state;if(state.zone==='rail'||state.zone==='rowhead')api().paint();}}
 function cardStep(){return KazeArtwork.width(options().size)+40;}
 function localArt(source){if(!source)return'';var map=window.SETTLE_POSTER_MAP||{},name=source.split('/').pop().split('?')[0];return map[source]||map[name]||source.replace('/w342/','/w185/');}
 function makeCinema(){if(cinema)return;cinema=node('div','cinema-layer');cinema.id='cinema-layer';cinema.setAttribute('aria-hidden','true');var image=node('img');image.alt='';image.decoding='async';cinema.appendChild(image);cinema.appendChild(node('div','cinema-shade'));stage().insertBefore(cinema,document.getElementById('bdload'));}
 function updateCinema(view){var value=options(),zone=view.zone==='luar'&&window.LuarUI?LuarUI.baseZone():view.zone==='exp-panel'&&panel?panel.previous:view.zone,active=value.cinema&&(zone==='rail'||zone==='rowhead')&&view.item&&!view.item.kind;stage().classList.toggle('cinema-active',!!active);if(!active){clearTimeout(cinemaTimer);if(backdropRequest){backdropRequest.onload=null;backdropRequest.removeAttribute('src');backdropRequest=null;}cinemaKey='';imageToken++;return;}makeCinema();var item=view.item,key=itemKey(item)+':'+value.lite+':'+(item.bd||item.art||'');if(key===cinemaKey)return;cinemaKey=key;clearTimeout(cinemaTimer);if(backdropRequest){backdropRequest.onload=null;backdropRequest.removeAttribute('src');backdropRequest=null;}var token=++imageToken,image=cinema.firstChild,wide=!!item.bd,source=wide?(item.bd.charAt(0)==='/'?'https://image.tmdb.org/t/p/'+(value.lite?'w780':'w1280')+item.bd:item.bd):localArt(item.art);cinema.classList.add('poster-fallback');cinema.classList.remove('ready');if(!source)return;cinemaTimer=setTimeout(function(){if(token!==imageToken||document.hidden)return;image.onload=function(){if(token===imageToken)cinema.classList.add('ready');};image.onerror=function(){if(token===imageToken)cinema.classList.remove('ready');};image.src=localArt(item.art)||source;if(wide){var backdrop=backdropRequest=new Image();backdrop.onload=function(){if(token!==imageToken||document.hidden)return;cinema.classList.remove('poster-fallback');image.src=source;};backdrop.src=source;}},value.lite?320:450);}
 function ensureFallback(){if(fallback)return;fallback=node('div','poster-fallback-label');fallback.appendChild(node('span','poster-service'));fallback.appendChild(node('span','poster-name'));}
 function decorateRows(){if(!api())return;ensureFallback();rows().forEach(function(info){var row=info.row;row.el.firstElementChild.setAttribute('aria-label',row.title||'Fileira');row.cells.forEach(function(cell,index){var item=row.list[index],tile=cell.firstElementChild;if(!item||tile.querySelector('.poster-fallback-label'))return;var label=fallback.cloneNode(true);label.querySelector('.poster-service').textContent=item.kind==='spotify'?'Spotify':item.kind==='youtube'?'TizenTube':'Nuvio';label.querySelector('.poster-name').textContent=item.title||'';tile.insertBefore(label,tile.firstChild);var image=tile.querySelector('img');if(image){image.setAttribute('aria-label',item.title||'');image.addEventListener('load',function(){tile.classList.add('cover-loaded');});image.addEventListener('error',function(){if(image.classList.contains('poster-error'))tile.classList.remove('cover-loaded');});if(image.complete&&image.naturalWidth)tile.classList.add('cover-loaded');}});});}
 var decoratedCell=null;
 function onPaint(view){lastView=view;applyOptions();if(view.zone==='rail')rememberRow(view.row,view.index);stage().classList.toggle('row-header-focused',view.zone==='rowhead'||view.zone==='exp-panel'&&panel&&panel.previous==='rowhead');updateCinema(view);var cell=view.row&&view.row.cells&&view.row.cells[view.index];if(cell!==decoratedCell){decoratedCell=cell;}if(panel&&panel.type==='appearance')updatePreview();}
 function focusHeader(){if(window.LuarUI){LuarUI.openSidebar();return;}var row=current();if(!row)return;header=true;Settle.state.zone='rowhead';api().keepAwake();api().paint();}
 function openPanel(type,title,entries,held){closeOverlay(true);var previous=Settle.state.zone;panel={type:type,title:title,entries:entries,index:0,previous:previous};while(panel.index+1<entries.length&&entries[panel.index].disabled)panel.index++;releaseOK=!!held;Settle.state.zone='exp-panel';api().keepAwake();api().paint();renderPanel();}
 function closeOverlay(silent){if(!panel)return;var previous=panel.previous,isAppearance=panel.type==='appearance';panel=null;var el=document.getElementById('experience-panel');if(el)el.classList.remove('open');Settle.state.zone=previous==='exp-panel'?'rail':previous;if(isAppearance){currentOptions='';applyOptions();}if(!silent){api().keepAwake();api().paint();}}
 function openItemMenu(item,held){if(!item)return;var entries=[{label:item.kind==='youtube'?'Abrir vídeo':item.kind==='spotify'?'Abrir playlist':'Abrir no Nuvio',run:function(){api().openItem(item);}}];if(item.tmdb)entries.push({label:'Ver detalhes',run:function(){api().details(item);}});else entries.push({label:item.kind==='youtube'?'Sobre o vídeo':'Sobre a playlist',run:function(){openPanel('info',item.title,[{label:item.meta||item.prov||item.provider||'',disabled:true},{label:'Voltar',run:function(){}}]);}});entries.push({label:'Editar esta fileira',run:openRowMenu});entries.push({label:'Cancelar',run:function(){}});openPanel('item',item.title,entries,held);}
 function openRowMenu(held){if(window.LuarUI){var active=current();if(active)LuarUI.editor(keyOf(active.row));return;}var info=current();if(!info)return;var key=keyOf(info.row),locked=key==='nuvio.movies';var entries=[];if(!locked)entries.push({label:'Mover fileira',run:function(){HomeEnhancements.openRowsManagerAt(key,2,true);}});if(key!=='spotify.library')entries.push({label:'Quantidade de títulos',run:function(){var entry={title:info.row.title,kind:info.row.kind},choices=[10,20];if(entry.kind!=='youtube')choices.push(0);openPanel('quantity',entry.title,choices.map(function(count){return{label:count?count+' títulos':'Todos os títulos',run:function(){HomeEnhancements.setRowLimit(key,count);api().paint();Settle.toast('Quantidade atualizada.');}};}));}});if(!locked)entries.push({label:'Ocultar fileira',run:function(){Settle.state.zone='rail';HomeEnhancements.hideRow(key);api().paint();Settle.toast('Fileira oculta. Você pode reativá-la em Gerenciar fileiras.');}});entries.push({label:'Gerenciar todas as fileiras',run:function(){Settle.state.zone='rail';HomeEnhancements.openRowsManagerAt(key,0,false);}});entries.push({label:'Cancelar',run:function(){}});openPanel('row',info.row.title,entries,held===true);}
 var accentOption={key:'accent',label:'Cor de destaque',icon:'M12 3a9 9 0 1 0 0 18h1a2.4 2.4 0 0 0 1.7-4.1 1.7 1.7 0 0 1 1.2-2.9H18a3 3 0 0 0 3-3c0-4.6-4.1-8-9-8z M7.5 10h.1 M10.5 6.9h.1 M15 7h.1 M17.8 10h.1',values:[],labels:[]};
 var appearanceItems=[
     {group:'Tela inicial',key:'layout',label:'Layout',icon:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M3 13h18 M10 13v7',values:['panorama','catalog','apps'],labels:['Panorama','Catálogo','Só apps']},
     {key:'wall',label:'Fundo',icon:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M3 16l5-5 4 4 3-3 6 6 M16 8h.1',values:['photo','plain'],labels:['Papel de parede','Cor lisa']},
     {key:'labels',label:'Nomes dos apps',icon:'M3 6h11l7 7-7 7L3 9V6z M7.5 8.5h.1',values:['always','focus'],labels:['Sempre visíveis','Só no foco']},
     {group:'Menus',key:'surface',label:'Superfícies',icon:'M3 8l9-5 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',values:['solid','glass'],labels:['Sólidas','Vidro']},
     accentOption,
     {group:'Capas e destaques',key:'cinema',label:'Modo cinema',icon:'M3 8l16-5 1 4-16 5-1-4z M8 6.5l3 3 M14 4.7l3 3 M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8',values:[true,false],labels:['Ligado','Desligado']},
     {key:'size',label:'Tamanho das capas',icon:'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5 M8 9h8v6H8z',values:['compact','normal','large'],labels:['Compacto','Padrão','Grande']},
     {key:'background',label:'Intensidade do fundo',icon:'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16z M12 4v16 M15 6v12 M18 8.5v7',values:[15,30,45],labels:['Discreta','Equilibrada','Marcante']},
     {group:'Movimento',key:'lite',label:'Modo leve',icon:'M20 3c.8 8.2-1.5 14.7-8.2 14.7a6 6 0 0 1-6-6C5.8 6.5 12 6 20 3z M4 21l10-11',values:[true,false],labels:['Ligado','Desligado']},
     {key:'motion',label:'Transições',icon:'M3 7h9 M5 12h5 M3 17h9 M15 6l6 6-6 6',values:[0,180,300],labels:['Sem animação','Curtas','Suaves']}];
 function optionIcon(path) {
     var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), shape=document.createElementNS(ns,'path');
     svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
     shape.setAttribute('d',path);svg.appendChild(shape);return svg;
 }
 function openAppearance(){
     if(!api())return;
     api().closeControlCenter();openPanel('appearance','Personalizar',[],false);
     panel.draft=clean(settings);panel.original=clean(settings);
     var palette=NimboTheme.palette(),accent=NimboTheme.preferences().accent.toUpperCase();
     if(!palette.some(function(color){return color.value===accent;}))palette.push({name:'Personalizada',value:accent});
     accentOption.values=palette.map(function(color){return color.value;});
     accentOption.labels=palette.map(function(color){return color.name;});
     panel.draft.accent=accent;panel.original.accent=accent;panel.index=0;renderPanel();
 }
 function markPanelFocus() {
     var root = document.getElementById('experience-panel');
     var buttons = root.querySelectorAll('button');
     var old = root.querySelector('button.on');
     if (old) old.classList.remove('on');
     var button=buttons[panel.index];
     if (!button) return;
     button.classList.add('on');
     var list=root.querySelector('.experience-options');
     if (!list || button.parentNode!==list) return;
     var top=button.offsetTop,bottom=top+button.offsetHeight;
     if(top<list.scrollTop) list.scrollTop=top;
     else if(bottom>list.scrollTop+list.clientHeight) list.scrollTop=bottom-list.clientHeight;
 }
 function changeAppearance(direction){var entry=appearanceItems[panel.index];if(!entry)return;var at=entry.values.indexOf(panel.draft[entry.key]);panel.draft[entry.key]=entry.values[(at+direction+entry.values.length)%entry.values.length];currentOptions='';applyOptions();
     var root = document.getElementById('experience-panel');
     if(entry===accentOption)root.style.setProperty('--menu-accent',panel.draft.accent);
     root.querySelectorAll('.experience-option strong')[panel.index].textContent =
         entry.labels[entry.values.indexOf(panel.draft[entry.key])];
     markPanelFocus();
     updatePreview();
 }
 function updatePreview(){var box=document.getElementById('experience-preview');if(!box||!panel||panel.type!=='appearance'||!panel.draft)return;var value=panel.draft;box.setAttribute('data-size',value.size);
 box.setAttribute('data-home-wall',value.wall);box.setAttribute('data-dock-labels',value.labels);box.setAttribute('data-layout',value.layout);box.setAttribute('data-surface',value.surface);box.classList.toggle('preview-cinema',value.cinema);box.classList.toggle('preview-lite',value.lite);box.style.setProperty('--preview-opacity',String(value.background/100));var caption=box.querySelector('.preview-caption');var message=value.lite?'Modo leve · capas preservadas · sem efeitos animados':'Modo completo · transições '+(value.motion?value.motion+' ms':'desligadas');if(caption.textContent!==message)caption.textContent=message;}
 function renderPanel(){if(!panel)return;var el=document.getElementById('experience-panel');if(!el){el=node('section','experience-panel');el.id='experience-panel';el.setAttribute('role','dialog');stage().appendChild(el);}el.className='experience-panel open '+(panel.type==='appearance'?'appearance-panel':'context-panel');el.textContent='';el.setAttribute('aria-label',panel.title);el.appendChild(node('h1',null,panel.title));var list=node('div','experience-options');el.appendChild(list);
 if(panel.type==='appearance'){
  if(!panel.draft)return;el.style.setProperty('--menu-accent',panel.draft.accent);appearanceItems.forEach(function(entry,index){
      if(entry.group) list.appendChild(node('h2','preference-group',entry.group));
      var button=node('button','experience-option');button.appendChild(optionIcon(entry.icon));button.classList.toggle('on',panel.index===index);button.appendChild(node('span',null,entry.label));button.appendChild(node('strong',null,entry.labels[entry.values.indexOf(panel.draft[entry.key])]));button.onclick=function(){panel.index=index;changeAppearance(1);};list.appendChild(button);});
  var preview=node('div','experience-preview');preview.id='experience-preview';preview.appendChild(node('p','preview-title','Prévia'));var screen=node('div','preview-screen');var scene=node('img','preview-scene');scene.alt='';var info=current(),item=info&&info.row.list[Settle.state.ri]||rows()[0]&&rows()[0].row.list[0];if(item)KazeArtwork.load(scene,item,false);screen.appendChild(scene);screen.appendChild(node('div','preview-shade'));var clock=node('span','preview-clock','20');clock.appendChild(node('i',null,':'));clock.appendChild(document.createTextNode('30'));screen.appendChild(clock);screen.appendChild(node('span','preview-film',item&&item.title||'Seu conteúdo'));var cards=node('div','preview-cards');var samples=info?info.row.list.slice(0,3):rows()[0]?rows()[0].row.list.slice(0,3):[];samples.forEach(function(sample){var image=node('img');image.alt='';KazeArtwork.load(image,sample,false);cards.appendChild(image);});screen.appendChild(cards);
  var dock=node('div','preview-dock');dock.setAttribute('aria-hidden','true');
  for(var index=0;index<10;index++) dock.appendChild(node('i'));
  screen.appendChild(dock);preview.appendChild(screen);preview.appendChild(node('p','preview-caption'));el.appendChild(preview);
  var actions=node('div','experience-actions');['Aplicar','Cancelar','Restaurar padrão'].forEach(function(label,index){var button=node('button',null,label);button.classList.toggle('on',panel.index===appearanceItems.length+index);button.onclick=function(){appearanceAction(index);};actions.appendChild(button);});el.appendChild(actions);updatePreview();
 }else {el.style.removeProperty('--menu-accent');panel.entries.forEach(function(entry,index){var button=node('button','experience-option',entry.label);button.classList.toggle('on',panel.index===index);button.disabled=!!entry.disabled;button.onclick=function(){activate(index);};list.appendChild(button);});}
 el.appendChild(node('p','experience-help',panel.type==='appearance'?'↑ ↓ Escolher · ← → Ajustar · Aplicar para salvar · Voltar cancela':'↑ ↓ Escolher · OK Confirmar · Voltar'));}
 function appearanceAction(index){
     if(index===1){closeOverlay();return;}
     if(index===2){
         panel.draft=clean(defaults);panel.draft.accent=NimboTheme.palette()[0].value;
         currentOptions='';applyOptions();renderPanel();return;
     }
     var next=clean(panel.draft),oldRaw,appearanceWritten=false;
     try{
         oldRaw=localStorage.getItem(KEY);
         if(JSON.stringify(next)!==JSON.stringify(settings)){
             localStorage.setItem(KEY,JSON.stringify(next));appearanceWritten=true;
         }
         if(panel.draft.accent!==panel.original.accent)NimboTheme.update({accent:panel.draft.accent});
     }catch(error){
         if(appearanceWritten){if(oldRaw===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,oldRaw);}
         Settle.toast('Não foi possível salvar a aparência.');return;
     }
     settings=next;
     var resumeWall=settings.wall==='photo' && panel.original.wall==='plain';
     closeOverlay();
     if(resumeWall&&window.Wallpaper&&Wallpaper.resume)Wallpaper.resume();
     Settle.toast('Aparência salva.');
 }
 function activate(index){if(!panel)return;if(panel.type==='appearance'){if(index<appearanceItems.length)changeAppearance(1);else appearanceAction(index-appearanceItems.length);return;}var entry=panel.entries[index];if(!entry||entry.disabled)return;closeOverlay();entry.run();}
 function handlePanel(code,type){if((code===13||code===65376)&&releaseOK){if(type==='keyup')releaseOK=false;return;}if(type!=='keydown')return;if(code===10009||code===65385||code===27||code===8){closeOverlay();return;}var appearance=panel.type==='appearance',count=appearance?appearanceItems.length+3:panel.entries.length;if(code===38||code===40){
     var step=code===38?-1:1;
     for(var n=panel.index+step;n>=0&&n<count;n+=step){
         if(appearance||!panel.entries[n].disabled){panel.index=n;markPanelFocus();break;}
     }
 }else if(appearance&&(code===37||code===39)&&panel.index<appearanceItems.length){changeAppearance(code===37?-1:1);return;}else if(code===13||code===65376){activate(panel.index);return;}}
 function capture(event){if(!window.Settle||!api())return;var code=event.keyCode;
 if ([8,13,27,37,38,39,40,10009,65376,65385].indexOf(code)<0) return;
 if(panel){event.preventDefault();event.stopImmediatePropagation();api().keepAwake();handlePanel(code,event.type);return;}if(Settle.state.zone==='rowhead'){
  event.preventDefault();event.stopImmediatePropagation();if(event.type!=='keydown')return;api().keepAwake();if(code===13||code===65376){openRowMenu(true);return;}if(code===40||code===39||code===10009||code===65385||code===27){header=false;Settle.state.zone='rail';api().paint();return;}if(code===38){var list=rows(),at=list.map(function(r){return r.index;}).indexOf(Settle.state.row);if(at>0){api().goRow(list[at-1].index);focusHeader();}else{header=false;Settle.state.zone='dock';api().paint();}}return;
 }if(event.type==='keydown'&&Settle.state.zone==='rail'&&code===37&&Settle.state.ri===0){event.preventDefault();event.stopImmediatePropagation();focusHeader();}}
 window.addEventListener('keydown',capture,true);window.addEventListener('keyup',capture,true);
 document.addEventListener('visibilitychange',function(){if(document.hidden){beforeHide();closeOverlay(true);}else restoreAfterReturn();});
 window.addEventListener('blur',beforeHide);window.addEventListener('focus',function(){if(pending&&!document.hidden)setTimeout(restoreAfterReturn,0);});
 window.SettleExperience={reloadPreferences:function(){settings=clean(parse(KEY));currentOptions='';applyOptions();},onPaint:onPaint,rememberRow:rememberRow,rowIndex:rowIndex,willLaunch:willLaunch,beforeHide:beforeHide,restoreAfterReturn:restoreAfterReturn,openItemMenu:openItemMenu,openRowMenu:openRowMenu,openAppearance:openAppearance,closeOverlay:closeOverlay,cardStep:cardStep,isLite:function(){return options().lite;},ownsBackdrop:function(){return options().cinema;},overlayBase:function(){return panel?panel.previous:null;},decorateRows:decorateRows,preferences:function(){return clean(settings);},flushMemory:flushMemory};
 applyOptions();window.addEventListener('load',function(){decorateRows();});
})();
