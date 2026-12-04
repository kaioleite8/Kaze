(function(){'use strict';var panel=null,lastBase='dock',release=false,sidebarSelection='',statusNote='',editingUntil=0,PRESETS='luar.presets.v1';
 function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}function stage(){return document.getElementById('stage');}function toast(text){Settle.toast(text);}function cfg(key){return LuarRows.config(key);}function list(){return LuarRows.rows();}function key(row){return row.key||HomeEnhancements.rowKey(row);}function currentKey(){var row=Settle.ui.rowsInfo().filter(function(r){return r.index===Settle.state.row;})[0];return row&&row.row.key||'nuvio.movies';}
 function contentIndex(k){return Settle.ui.rowsInfo().filter(function(r){return r.row.key===k;})[0];}
 function close(silent){if(!panel)return;var previous=panel.previous||'dock';panel=null;var root=document.getElementById('luar-panel');if(root)root.classList.remove('open');stage().classList.remove('luar-open');Settle.state.zone=previous==='luar'?'dock':previous;if(!silent){Settle.ui.keepAwake();Settle.ui.paint();}}
 function open(type,title,entries,extra){statusNote='';if(window.SettleExperience)SettleExperience.closeOverlay(true);if(Settle.state.zone==='enhance')HomeEnhancements.closeRowsManager();Settle.ui.closeControlCenter();var previous=panel?panel.previous:Settle.state.zone;panel=Object.assign({type:type,title:title,entries:entries||[],index:0,col:0,previous:previous==='luar'?lastBase:previous},extra||{});lastBase=panel.previous;Settle.state.zone='luar';Settle.ui.keepAwake();Settle.ui.paint();render();}
 function call(entry){if(!entry||entry.disabled)return;if(entry.run)entry.run();}
 function nextOption(entries, index, step) {
     for (var n = index + step; n >= 0 && n < entries.length; n += step) {
         if (!entries[n].disabled) return n;
     }
     return index;
 }
 function menu(title, entries, back) {
     var index = nextOption(entries, -1, 1);
     var old = panel && panel.title === title && panel.entries[panel.index];
     if (old) entries.some(function (entry, n) {
         if (entry.disabled || entry.label !== old.label) return false;
         index = n;
         return true;
     });
     open('menu', title, entries, {back:back || null, index:index});
 }
 function text(title,value,save,back,maxLength){open('text',title,[],{value:value||'',saveText:save,maxLength:maxLength||72,back:back||null});}
 function sourceName(source,commit) {
     function save(name) {
         try { commit(name); }
         catch(error) { toast('Não foi possível salvar o nome da entrada.'); return; }
         close();
     }
     function choices() {
         var entries=[{label:'Digitar um nome',value:source.alias||source.port,run:function(){
             text('Nome de '+source.port,source.alias||'',save,choices,40);
         }}];
         ['Fire TV','PC','PlayStation','Xbox','Nintendo Switch'].forEach(function(name){
             entries.push({label:name,run:function(){save(name);}});
         });
         entries.push({label:'Restaurar nome original',run:function(){save('');}});
         menu('Nome de '+source.port,entries,function(){close();});
     }
     choices();
 }
 function submitText(){if(!panel||panel.type!=='text')return;var input=document.querySelector('.luar-input'),value=input.value.trim();if(!value)return toast('Digite um valor.');if(/Código da cor/.test(panel.title)&&!NimboTheme.validHex(value))return toast('Use # e seis caracteres, como #B69CFF.');var save=panel.saveText;editingUntil=Date.now()+1500;input.blur();save(value);}
 function openSidebar(selected){selected=typeof selected==='string'?selected:currentKey();open('sidebar','Fileiras',[],{selected:selected,index:Math.max(0,list().map(key).indexOf(selected))});sidebarSelection=selected;}
 function enterRow(k,keep){var found=contentIndex(k);if(!found||!found.row.list.length){toast('Esta fileira está oculta ou ainda não tem títulos. Use as opções para mostrar ou atualizar.');return;}var previous=panel;close(true);Settle.ui.goRow(found.index);if(keep){panel=previous;panel.previous='rail';Settle.state.zone='luar';Settle.ui.paint();render();}}
 function selectedRows(){return list();}
 function sidebarAction(col){var rows=selectedRows(),row=rows[panel.index];if(!row){var extra=panel.index-rows.length;if(extra===0)return creator();if(extra===1){var undone=LuarRows.undo();toast(undone?'Desfeito: '+undone:'Nenhuma alteração para desfazer.');render();return;}if(extra===2)return presets();if(extra===3)return sources();return;}var k=key(row);sidebarSelection=k;if(col===0)return enterRow(k,false);if(col===1)return editor(k);if(col===2){if(k==='nuvio.movies'){toast('Nuvio Filmes permanece na página inicial.');return;}panel.moving=!panel.moving;render();return;}if(k==='nuvio.movies'){toast('Nuvio Filmes permanece na página inicial.');return;}LuarRows.hide(k,LuarRows.isVisible(k));render();}
 function editor(k){var row=list().filter(function(r){return key(r)===k;})[0];if(!row)return;var c=cfg(k),entries=[];function cycle(label,prop,values,labels){entries.push({label:label,value:labels[values.indexOf(c[prop])],adjust:function(direction){var at=values.indexOf(cfg(k)[prop]);var change={};change[prop]=values[(at+direction+values.length)%values.length];LuarRows.update(k,change);reopenEditor(k,panel.index);}});}
  entries.push({label:'Nome',value:c.name,run:function(){text('Nome da fileira',cfg(k).name,function(value){if(!value.trim())return toast('Digite um nome.');LuarRows.update(k,{name:value});editor(k);});}});
  cycle('Ícone','icon',['movie','series','anime','video','music','globe','list','star'],['Filme','Série','Anime','Vídeo','Música','Mundo','Lista','Brilho']);cycle('Tamanho dos cards','size',['auto','compact','normal','large'],['Padrão geral','Compacto','Padrão','Grande']);cycle('Espaço entre cards','gap',[16,24,32,40,48],['16','24','32','40','48']);cycle('Mostrar títulos','titles',[true,false],['Sim','Não']);
  if(!row.kind){cycle('Mostrar ano','year',[true,false],['Sim','Não']);cycle('Mostrar nota','score',[true,false],['Sim','Não']);cycle('Mostrar ranking','rank',[true,false],['Sim','Não']);}
  if(row.kind!=='spotify')cycle('Ordenação','sort',row.kind==='youtube'?['original','title','recent']:['original','title','recent','rating'],row.kind==='youtube'?['Original','Nome','Mais recentes']:['Original','Nome','Mais recentes','Maior nota']);
  cycle('Cor da fileira','color',['theme','service'].concat(NimboTheme.palette().map(function(c){return c.value;})),['Tema geral','Cor do serviço'].concat(NimboTheme.palette().map(function(c){return c.name;})));
  cycle('Intensidade do fundo','background',['auto',15,30,45],['Padrão geral','Discreta','Equilibrada','Marcante']);cycle('Cinema nesta fileira','cinema',['auto',true,false],['Padrão geral','Ligado','Desligado']);
  if(row.kind!=='spotify'){var p;try{p=JSON.parse(localStorage.getItem('settle.interface.v1'))||{};}catch(e){p={};}var limit=p.limits&&p.limits[k]||0;entries.push({label:'Quantidade','value':limit?String(limit):'Todos',adjust:function(direction){var counts=row.kind==='youtube'?[10,20]:[0,10,20],at=counts.indexOf(limit);LuarRows.limit(k,counts[(at+direction+counts.length)%counts.length]);reopenEditor(k,panel.index);}});}else entries.push({label:'Quantidade e ordem',value:'Todas · prioridades preservadas',disabled:true});
  entries.push({label:LuarRows.isVisible(k)?'Ocultar fileira':'Mostrar fileira',disabled:k==='nuvio.movies',run:function(){LuarRows.hide(k,LuarRows.isVisible(k));editor(k);}});
  entries.push({label:'Mover para cima',disabled:k==='nuvio.movies',run:function(){LuarRows.move(k,-1);editor(k);}});entries.push({label:'Mover para baixo',disabled:k==='nuvio.movies',run:function(){LuarRows.move(k,1);editor(k);}});
  entries.push({label:row.kind==='spotify'?'Recarregar fileira salva':'Atualizar somente esta fileira',run:function(){refresh(k);}});entries.push({label:'Restaurar aparência desta fileira',run:function(){LuarRows.reset(k);editor(k);}});if(LuarRows.isCustom(k))entries.push({label:'Excluir fileira criada',run:function(){LuarRows.remove(k);openSidebar();}});open('editor',c.name,entries,{key:k});
 }
 function reopenEditor(k,index){editor(k);panel.index=Math.min(index,panel.entries.length-1);render();}
 function refresh(k){statusNote='Atualizando…';render();LuarRows.refreshRow(k).then(function(){statusNote='Conteúdo atualizado';if(panel)render();toast('Fileira atualizada.');},function(error){statusNote=String(error.message||'Não foi possível atualizar');if(panel)render();toast(statusNote);});}
 function creator(){menu('Criar fileira',[{label:'Catálogos do Nuvio',value:'Escolha fonte, prévia, nome e posição',run:function(){nuvioCatalogs(false);}},{label:'Organizar fileiras atuais',value:'Mover, ocultar e personalizar',run:openSidebar},{label:'Descobrir por tema no TMDB',value:'Gêneros, países e décadas',run:function(){menu('Escolha o tema',LuarRows.templates().map(function(t){return{label:t.title,run:function(){toast('Criando '+t.title+'…');LuarRows.addTemplate(t.id).then(function(){openSidebar();},function(error){openSidebar();toast(error.message);});}};}));}},{label:'Filtrar uma fileira existente',value:'Nuvio ou canais atuais do TizenTube',run:function(){menu('Escolha a fonte',list().filter(function(r){return r.kind!=='spotify'&&!LuarRows.isCustom(key(r));}).map(function(row){return{label:cfg(key(row)).name,run:function(){text('Filtrar títulos que contêm', '',function(term){if(!term.trim())return toast('Digite uma palavra.');text('Nome da nova fileira',term,function(name){try{var k=LuarRows.addFiltered(key(row),term,name);editor(k);}catch(error){toast(error.message);}});});}};}));}},{label:'Voltar',run:openSidebar}]);}
 function paged(title,entries,back,page){page=page||0;var size=18,start=page*size,buttons=entries.slice(start,start+size);if(start>0)buttons.push({label:'Página anterior',run:function(){paged(title,entries,back,page-1);}});if(start+size<entries.length)buttons.push({label:'Próxima página',value:(page+2)+' / '+Math.ceil(entries.length/size),run:function(){paged(title,entries,back,page+1);}});buttons.push({label:'Voltar',run:back});menu(title,buttons,back);}
 function nuvioCatalogs(force){menu('Catálogos do Nuvio',[{label:'Lendo fontes do perfil ativo…',value:'As suas conexões ficam na TV',disabled:true},{label:'Voltar',run:creator}],creator);NuvioSources.list(force).then(function(data){if(!panel||panel.title!=='Catálogos do Nuvio')return;var available=data.sources.filter(function(source){return source.supported;}),providers=[];available.forEach(function(source){if(providers.indexOf(source.provider)<0)providers.push(source.provider);});var entries=[{label:'Buscar um catálogo pelo nome',value:available.length+' catálogos disponíveis',run:function(){text('Nome do catálogo','',function(term){var normalized=HomeEnhancements.normalize(term),found=available.filter(function(source){return HomeEnhancements.normalize(source.name+' '+source.provider).indexOf(normalized)>=0;});if(!found.length){toast('Nenhum catálogo encontrado.');return nuvioCatalogs(false);}catalogList('Resultados da busca',found,function(){nuvioCatalogs(false);});},function(){nuvioCatalogs(false);});}}];providers.forEach(function(provider){var sources=available.filter(function(source){return source.provider===provider;});entries.push({label:provider,value:sources.length+' catálogos',run:function(){catalogList(provider,sources,function(){nuvioCatalogs(false);});}});});entries.push({label:'Sincronizar fontes do Nuvio',value:'Recarregar listas e perfil atual'+(data.failures?' · '+data.failures+' fontes indisponíveis':''),run:function(){nuvioCatalogs(true);}},{label:'Voltar',run:creator});if(!available.length)entries.unshift({label:'Nenhum catálogo disponível',value:'Abra o Nuvio e confira as fontes deste perfil',disabled:true});menu('Catálogos do Nuvio',entries,creator);},function(error){if(panel&&panel.title==='Catálogos do Nuvio')menu('Catálogos do Nuvio',[{label:'Não foi possível carregar',value:error.message,disabled:true},{label:'Tentar novamente',run:function(){nuvioCatalogs(true);}},{label:'Voltar',run:creator}],creator);});}
 function catalogList(title,sources,back){var entries=[{label:'Somente filmes',run:function(){catalogList('Filmes · '+title,sources.filter(function(s){return s.type==='movie';}),function(){catalogList(title,sources,back);});}},{label:'Somente séries',run:function(){catalogList('Séries · '+title,sources.filter(function(s){return s.type==='series';}),function(){catalogList(title,sources,back);});}}];sources.forEach(function(source){var existing=LuarRows.snapshot().rows.custom.some(function(c){return c.catalog===source.key;});entries.push({label:source.name,value:(source.type==='movie'?'Filmes':'Séries')+(existing?' · Já adicionada':'')+(source.genres.length?' · '+source.genres.length+' gêneros':''),run:function(){catalogDraft({catalog:source.key,genre:source.genreRequired?source.genres[0]:'',title:source.name,limit:25,after:currentKey()},source,function(){catalogList(title,sources,back);});}});});paged(title,entries,back);}
 function catalogDraft(draft,source,back,preview){function reopen(){catalogDraft(draft,source,back,preview);}var names=list().map(function(row){return{key:key(row),name:cfg(key(row)).name};}),anchor=names.filter(function(row){return row.key===draft.after;})[0];var entries=[{label:'Nome da fileira',value:draft.title,run:function(){text('Nome da nova fileira',draft.title,function(name){draft.title=name.slice(0,72);reopen();},reopen);}},{label:'Quantidade de títulos',value:String(draft.limit),adjust:function(direction){var values=[10,15,20,25],at=values.indexOf(draft.limit);draft.limit=values[(at+direction+values.length)%values.length];reopen();}},{label:'Posição',value:draft.after==='end'?'No fim':'Depois de '+(anchor?anchor.name:'Nuvio Filmes'),run:function(){paged('Adicionar depois de',[{label:'No fim das fileiras',run:function(){draft.after='end';reopen();}}].concat(names.map(function(row){return{label:row.name,run:function(){draft.after=row.key;reopen();}};})),reopen);}}];if(source.genres.length)entries.push({label:'Gênero',value:draft.genre||'Todos',run:function(){var genres=source.genreRequired?[]:[{label:'Todos',run:function(){draft.genre='';preview=null;reopen();}}];paged('Escolha o gênero',genres.concat(source.genres.map(function(genre){return{label:genre,run:function(){draft.genre=genre;preview=null;reopen();}};})),reopen);}});entries.push({label:preview?'Atualizar prévia':'Ver prévia dos títulos',value:preview?preview.length+' títulos já lançados':'Consulta somente este catálogo',run:function(){statusNote='Buscando títulos…';render();var requestedGenre=draft.genre;NuvioSources.items(source.key,requestedGenre,false).then(function(items){if(!panel||panel.title!=='Nova fileira · '+source.name||draft.genre!==requestedGenre)return;preview=items;reopen();},function(error){toast(error.message);statusNote=error.message;if(panel)render();});}});if(preview)entries.push({label:'Adicionar fileira',value:draft.limit+' títulos · '+source.provider,run:function(){LuarRows.addCatalog(draft,preview).then(function(k){toast('Fileira adicionada.');openSidebar(k);},function(error){toast(error.message);});}});if(preview)preview.slice(0,6).forEach(function(item){entries.push({label:item.title,value:(item.type==='tv'?'Série':'Filme')+' · '+String(item.released||'').slice(0,4),disabled:true});});entries.push({label:'Voltar',run:back});menu('Nova fileira · '+source.name,entries,back);}
 function readProfiles(){try{var value=JSON.parse(localStorage.getItem(PRESETS));return Array.isArray(value)?value.slice(0,5):[];}catch(e){return[];}}
 function presets(){var entries=[{label:'Compacto',value:'Capas menores · modo leve',run:function(){LuarRows.applyPreset('compact');toast('Perfil Compacto aplicado.');presets();}},{label:'Cinema',value:'Fundos e transições curtas',run:function(){LuarRows.applyPreset('cinema');toast('Perfil Cinema aplicado.');presets();}},{label:'Leve',value:'Capas e destaque sem animações',run:function(){LuarRows.applyPreset('light');toast('Perfil Leve aplicado.');presets();}},{label:'Salvar minha combinação',value:'Inclui organização e aparência das fileiras',run:function(){text('Nome do perfil','Meu perfil',function(name){var profiles=readProfiles();profiles=profiles.filter(function(p){return p.name!==name;});profiles.unshift({name:name.slice(0,40),value:LuarRows.snapshot()});localStorage.setItem(PRESETS,JSON.stringify(profiles.slice(0,5)));presets();});}}];readProfiles().forEach(function(profile){entries.push({label:profile.name,value:'Combinação salva',run:function(){menu(profile.name,[{label:'Aplicar',run:function(){LuarRows.applySnapshot(profile.value);presets();}},{label:'Excluir este perfil',run:function(){localStorage.setItem(PRESETS,JSON.stringify(readProfiles().filter(function(p){return p.name!==profile.name;})));presets();}},{label:'Voltar',run:presets}]);}});});entries.push({label:'Desfazer última alteração',run:function(){var label=LuarRows.undo();toast(label?'Desfeito: '+label:'Nenhuma alteração para desfazer.');presets();}});menu('Perfis de aparência',entries);}
 function age(at){if(!at)return'Sem atualização registrada';var hours=Math.max(0,Math.floor((Date.now()-at)/3600000));return hours<1?'Atualizado há menos de 1 h':hours===1?'Atualizado há 1 h':'Atualizado há '+hours+' h';}
 function sources(){var groups=[{id:'nuvio',label:'Nuvio · Filmes e séries'},{id:'youtube',label:'TizenTube · Canais e recomendados'},{id:'spotify',label:'Spotify · Playlists salvas'}];menu('Fontes atuais',[{label:'Explorar catálogos do Nuvio',value:'Adicionar novas fontes como fileiras',run:function(){nuvioCatalogs(false);}}].concat(groups.map(function(group){var rows=list().filter(function(row){return group.id==='nuvio'?!row.kind:row.kind===group.id;});return{label:group.label,value:rows.length+' fileiras disponíveis',run:function(){menu(group.label,rows.map(function(row){var k=key(row),s=LuarRows.status(k);return{label:cfg(k).name,value:(s.enabled?'Ativa':'Oculta')+' · '+s.count+' itens · '+(s.fixed?'Biblioteca fixa':age(s.at)),run:function(){menu(cfg(k).name,[{label:s.enabled?'Desativar fileira':'Ativar fileira',disabled:k==='nuvio.movies',run:function(){LuarRows.hide(k,s.enabled);sources();}},{label:s.fixed?'Recarregar conteúdo salvo':'Atualizar agora',run:function(){refresh(k);}},{label:'Personalizar fileira',run:function(){editor(k);}},{label:'Voltar',run:sources}]);}};}));}};})));}
 function colors(){var prefs=NimboTheme.preferences(),palette=NimboTheme.palette();menu('Cores e tema',[{label:'Cor principal',value:prefs.accent,run:function(){menu('Escolha a cor',palette.map(function(color){return{label:color.name,value:color.value,run:function(){NimboTheme.update({accent:color.value});colors();}};}).concat([{label:'Cor personalizada',value:'Código hexadecimal, como #B69CFF',run:function(){text('Código da cor principal',prefs.accent,function(value){if(!NimboTheme.validHex(value))return toast('Use # e seis caracteres, como #B69CFF.');NimboTheme.update({accent:value});colors();});}}]));}},{label:'Contorno de foco reforçado',value:prefs.strongFocus?'Ligado':'Desligado',adjust:function(){NimboTheme.update({strongFocus:!prefs.strongFocus});colors();}},{label:'Fundo dos painéis',value:prefs.surface,run:function(){menu('Fundo dos painéis',[{label:'Roxo escuro',run:function(){NimboTheme.update({surface:'#171426'});colors();}},{label:'Azul escuro',run:function(){NimboTheme.update({surface:'#101822'});colors();}},{label:'Grafite',run:function(){NimboTheme.update({surface:'#111316'});colors();}}]);}},{label:'Cores por serviço',value:prefs.serviceColors?'Ligadas':'Usar a cor do tema',adjust:function(){NimboTheme.update({serviceColors:!prefs.serviceColors});colors();}},{label:'Cor dos textos',value:prefs.text,run:function(){menu('Cor dos textos',[{label:'Branco suave',run:function(){NimboTheme.update({text:'#F4F2EE'});colors();}},{label:'Branco',run:function(){NimboTheme.update({text:'#FFFFFF'});colors();}},{label:'Lavanda clara',run:function(){NimboTheme.update({text:'#EEE8FF'});colors();}}]);}},{label:'Restaurar roxo padrão',run:function(){NimboTheme.reset();colors();}}]);}
 function backup() {
     var saved = null, invalid = false;
     try { saved = LuarBackup.loadLocal(); } catch (error) { invalid = true; }
     var entries = [], bridge = !window.KazeRoot || KazeRoot.available();
     function save() {
         try { LuarBackup.saveLocal(); }
         catch (error) { toast('Falha ao salvar a cópia. Confira o espaço disponível.'); return; }
         backup();
         toast('Organização salva neste Kaze.');
     }
     entries.push({
         label: 'Salvar organização neste Kaze',
         value: 'A cópia é apagada se você limpar os dados do Kaze',
         run: function () {
             if (!saved && !invalid) return save();
             menu('Substituir a cópia deste Kaze?', [
                 {label:'Manter cópia anterior',run:backup}, {label:'Substituir',run:save}
             ], backup);
         }
     });
     entries.push({label:'Restaurar cópia deste Kaze',disabled:!saved,
         value:saved ? new Date(saved.created).toLocaleString('pt-BR') : invalid ? 'Cópia ilegível' : 'Nenhuma cópia salva',
         run:function () { confirmRestore(saved); }});
     entries.push({label:'Exportar via Vetro',disabled:!bridge,value:bridge?'Salvar um arquivo na TV':'Requer acesso administrativo',
         run:function () {
             var source = panel;
             LuarBackup.exportLayout().then(function (file) {
                 if (panel === source) menu('Backup salvo', [{label:file.name,disabled:true},{label:'Voltar',run:backup}], backup);
             }, function () { if (panel === source) toast('O Vetro não conseguiu salvar o arquivo.'); });
         }});
     entries.push({label:'Importar via Vetro',disabled:!bridge,value:bridge?'Abrir um arquivo da TV':'Requer acesso administrativo',
         run:function () {
             var source = panel;
             LuarBackup.list().then(function (files) {
                 if (panel !== source) return;
                 if (!files.length) return toast('Nenhum arquivo de organização salvo.');
                 menu('Escolha o backup', files.map(function (name) {
                     return {label:name,run:function () {
                         var chooser = panel;
                         LuarBackup.load(name).then(function (data) {
                             if (panel === chooser) confirmRestore(data);
                         }, function () { if (panel === chooser) toast('Não foi possível ler o arquivo.'); });
                     }};
                 }), backup);
             }, function () { if (panel === source) toast('Não foi possível listar os arquivos.'); });
         }});
     entries.push({label:'Desfazer última alteração',run:function () {
         var name=LuarRows.undo();
         toast(name?'Desfeito: '+name:'Nenhuma alteração para desfazer.');
         openSidebar();
     }});
     menu('Backup da organização', entries);
 }

 function confirmRestore(data) {
     menu('Restaurar esta organização?', [
         {label:'Cancelar',run:backup},
         {label:'Restaurar e reabrir o Kaze',value:'Aplica o dock, as fileiras e a aparência',run:function () {
             try { LuarBackup.restore(data); }
             catch (error) { toast('Não foi possível restaurar esta organização.'); }
         }}
     ], backup);
 }

 function diagnostic() {
     var entries = [
         {label:'Kaze',value:window.SETTLE_BUILD || 'Kaze',disabled:true},
         {label:'Vetro',value:'Verificando conexão…',disabled:true},
         {label:'Memória disponível',value:'Aguardando o Vetro…',disabled:true}
     ];
     list().forEach(function (row) {
         var k = key(row), status = LuarRows.status(k);
         if (status.error || status.enabled && !status.fixed && status.at && Date.now()-status.at>6*3600000)
             entries.push({label:cfg(k).name,value:status.error||'Conteúdo salvo há mais de 6 h',run:function(){refresh(k);}});
     });
     entries.push({label:'Aerial',value:Screensaver.status().ms?Math.round(Screensaver.status().ms/60000)+' min de inatividade':'Desligado',run:aerial});
     menu('Estado do launcher',entries);
     var source = panel;
     function showStatus(vetro, memory) {
         if (panel !== source) return;
         entries[1].value = vetro;
         entries[2].value = memory;
         render();
     }
     if (!window.Vetro) return showStatus('Indisponível', 'Indisponível');
     Vetro.probe().then(function (mode) {
         if (panel !== source) return;
         var summary = window.KazeRoot ? KazeRoot.summary() :
             ['direct','readback','send-only'].indexOf(Vetro.mode())>=0?'Conectado':'Indisponível agora';
         if (mode === 'no-root') return showStatus(summary, 'Requer acesso administrativo');
         showStatus(summary, 'Consultando…');
         return Vetro.memAvailable().then(function (mb) {showStatus(summary, mb+' MB');},
             function () {showStatus(summary, 'Não foi possível consultar');});
     }, function () {showStatus('Indisponível agora', 'Não foi possível consultar');});
 }
 function aerial(){var ms=Screensaver.status().ms;menu('Aerial · Proteção de tela',[{label:'Iniciar após inatividade',value:ms?Math.round(ms/60000)+' minutos':'Desligado',adjust:function(direction){var values=[0,120000,300000,600000,1800000],at=values.indexOf(Screensaver.status().ms);Screensaver.setTimeoutMs(values[(at+direction+values.length)%values.length]);aerial();}},{label:'Visualizar agora',value:'Qualquer tecla de navegação retorna ao launcher',run:function(){Screensaver.preview().catch(function(){toast('Não foi possível abrir o Aerial.');});}},{label:'Configurar paisagens e reprodução',value:'Abre as opções do próprio Aerial',run:function(){Screensaver.settings().catch(function(){toast('Não foi possível abrir as opções do Aerial.');});}},{label:'Funcionamento',value:'Atua somente com o launcher visível e parado',disabled:true}]);}
 function revealSelection(root){var body=root.querySelector('.luar-sidebar-list,.luar-options');if(!body)return;body.scrollTop=panel.scrollTop||0;var selected=body.children[panel.index];if(!selected)return;var bounds=body.getBoundingClientRect(),item=selected.getBoundingClientRect(),scale=bounds.height?body.clientHeight/bounds.height:1,pad=10,top=(item.top-bounds.top)*scale,bottom=(item.bottom-bounds.top)*scale;if(top<pad)body.scrollTop+=top-pad;else if(bottom>body.clientHeight-pad)body.scrollTop+=bottom-body.clientHeight+pad;panel.scrollTop=body.scrollTop;}
 function paintFocus(){if(!panel)return;var root=document.getElementById('luar-panel'),body=root&&root.querySelector('.luar-sidebar-list,.luar-options');if(!body)return render();var old=root.querySelectorAll('.on');for(var n=0;n<old.length;n++)old[n].classList.remove('on');var previous=root.querySelector('.luar-sidebar-row.selected');if(previous)previous.classList.remove('selected');var line=body.children[panel.index];if(line){if(panel.type==='sidebar'&&line.classList.contains('luar-sidebar-row')){line.classList.add('selected');var button=line.children[panel.col];if(button)button.classList.add('on');}else line.classList.add('on');}revealSelection(root);}
 function renderSidebar(root){var rows=selectedRows(),body=el('div','luar-sidebar-list');root.appendChild(body);rows.forEach(function(row,index){var k=key(row),line=el('div','luar-sidebar-row');line.classList.toggle('selected',panel.index===index);line.classList.toggle('hidden-row',!LuarRows.isVisible(k));var labels=[cfg(k).name,'⚙',panel.moving&&panel.index===index?'↕':'↕',LuarRows.isVisible(k)?'◉':'○'];labels.forEach(function(label,col){var button=el('button',col?'luar-side-action':'luar-side-name',label);button.classList.toggle('on',panel.index===index&&panel.col===col);button.setAttribute('aria-label',col===1?'Personalizar':col===2?'Mover':col===3?'Visibilidade':label);button.onclick=function(){panel.index=index;panel.col=col;sidebarAction(col);};line.appendChild(button);});body.appendChild(line);});['Criar fileira','Desfazer alteração','Perfis de aparência','Fontes atuais'].forEach(function(label,n){var button=el('button','luar-side-footer',label);button.classList.toggle('on',panel.index===rows.length+n);button.onclick=function(){panel.index=rows.length+n;sidebarAction(0);};body.appendChild(button);});root.appendChild(el('p','luar-help',panel.moving?'↑ ↓ Mover · OK Concluir · Voltar':'↑ ↓ Fileiras · ← → Opções · OK Abrir'));revealSelection(root);}
 function render(){if(!panel)return;var root=document.getElementById('luar-panel');if(!root){root=el('section','luar-panel');root.id='luar-panel';root.setAttribute('role','dialog');stage().appendChild(root);}root.textContent='';root.className='luar-panel open '+(panel.type==='sidebar'?'luar-sidebar':panel.type==='editor'?'luar-editor':panel.type==='text'?'luar-text':'luar-menu');stage().classList.add('luar-open');root.appendChild(el('div','luar-brand','KAZE'));root.appendChild(el('h1',null,panel.title));if(panel.type==='sidebar'){renderSidebar(root);return;}if(panel.type==='text'){var input=el('input','luar-input');input.type='text';input.maxLength=panel.maxLength||72;input.value=panel.value;root.appendChild(input);var button=el('button','luar-text-save on','Salvar');button.onclick=submitText;root.appendChild(button);root.appendChild(el('p','luar-help','Concluir no teclado para salvar · Voltar cancela'));setTimeout(function(){input.focus();},20);return;}
 var body=el('div','luar-options');root.appendChild(body);panel.entries.forEach(function(entry,index){var button=el('button','luar-option');button.disabled=!!entry.disabled;button.classList.toggle('on',panel.index===index);button.appendChild(el('span','luar-option-label',entry.label));if(entry.value!=null)button.appendChild(el('strong','luar-option-value',entry.value));button.onclick=function(){panel.index=index;if(entry.adjust)entry.adjust(1);else call(entry);};body.appendChild(button);});root.appendChild(el('p','luar-help',statusNote||'↑ ↓ Escolher · ← → Ajustar · OK Confirmar · Voltar'));revealSelection(root);}
 function capture(event){if(!panel||!window.Settle)return;var code=event.keyCode,ok=code===13||code===65376,back=code===10009||code===65385||code===27;if(panel.type==='text'){event.stopImmediatePropagation();if(event.type==='keydown'&&back){event.preventDefault();editingUntil=Date.now()+1500;document.querySelector('.luar-input').blur();if(panel.back)panel.back();else openSidebar();}else if(event.type==='keydown'&&ok){event.preventDefault();submitText();}return;}if(!ok&&!back&&[37,38,39,40].indexOf(code)<0)return;event.preventDefault();event.stopImmediatePropagation();if(ok&&release){if(event.type==='keyup')release=false;return;}if(event.type!=='keydown')return;Settle.ui.keepAwake();if(back){if(panel.type==='sidebar'){if(panel.moving){panel.moving=false;render();}else close();}else if(panel.back)panel.back();else openSidebar();return;}if(panel.type==='sidebar'){var rows=selectedRows(),max=rows.length+3,wasMoving=!!panel.moving;if(panel.moving){if(code===38||code===40){var k=key(rows[panel.index]);LuarRows.move(k,code===38?-1:1);panel.index=selectedRows().map(key).indexOf(k);}else if(ok)panel.moving=false;}else if(code===38)panel.index=Math.max(0,panel.index-1);else if(code===40)panel.index=Math.min(max,panel.index+1);else if(code===37)panel.col=Math.min(3,panel.col+1);else if(code===39){if(panel.col===0&&panel.index<rows.length){enterRow(key(rows[panel.index]),false);return;}panel.col=Math.max(0,panel.col-1);}else if(ok){sidebarAction(panel.index<rows.length?panel.col:0);return;}if(wasMoving||panel.moving)render();else paintFocus();return;}
 if(code===38||code===40)panel.index=nextOption(panel.entries,panel.index,code===38?-1:1);else if(!panel.entries[panel.index]||panel.entries[panel.index].disabled)return;else if((code===37||code===39)&&panel.entries[panel.index].adjust){panel.entries[panel.index].adjust(code===37?-1:1);return;}else if(ok){var entry=panel.entries[panel.index];if(entry.adjust)entry.adjust(1);else call(entry);return;}paintFocus();}
 window.addEventListener('keydown',capture,true);window.addEventListener('keyup',capture,true);
 window.LuarUI={sourceName:sourceName,nuvioCatalogs:nuvioCatalogs,openSidebar:openSidebar,editor:editor,creator:creator,presets:presets,colors:colors,sources:sources,backup:backup,diagnostic:diagnostic,aerial:aerial,close:close,baseZone:function(){return panel?panel.previous:lastBase;},isOpen:function(){return!!panel;},isTextEditing:function(){return!!panel&&panel.type==='text'||Date.now()<editingUntil;},suspendForAerial:function(){return panel;},resumeAfterAerial:function(saved){panel=saved;Settle.state.zone='luar';Settle.ui.keepAwake();Settle.ui.paint();render();},onPaint:function(){if(panel&&Settle.state.zone!=='luar')Settle.state.zone='luar';},title:function(){return panel&&panel.title||'';}};
})();
