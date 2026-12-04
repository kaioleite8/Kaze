(function(){'use strict';var KEYS=['nimbo.theme.v1','luar.rows.v1','luar.presets.v1','settle.interface.v1','settle.experience.v1','settle.dock.v1','settle.dock.secondary.v1','kaze.dock.v2','kaze.source-names.v1','settle.hide.v1','settle.screensaver.v1'];
 function blocked(value,depth){if(depth>20)throw Error('Estrutura muito profunda');if(value&&typeof value==='object')Object.keys(value).forEach(function(key){if(['__proto__','constructor','prototype'].indexOf(key)>=0||/^(api_?key|access_?token|refresh_?token|password|secret|client_?secret|authorization)$/i.test(key))throw Error('Campo inválido no backup');blocked(value[key],depth+1);});}
 function snapshot(){var values={};KEYS.forEach(function(key){var raw=localStorage.getItem(key);if(raw!==null)values[key]=JSON.parse(raw);});return{format:'luar-home-layout',version:1,created:new Date().toISOString(),values:values};}
 function validate(data){if(typeof data==='string'){if(data.length>131072)throw Error('Backup maior que o permitido');data=JSON.parse(data);}if(!data||data.format!=='luar-home-layout'||data.version!==1||!data.values||typeof data.values!=='object')throw Error('Arquivo não é um backup de organização compatível');blocked(data,0);Object.keys(data.values).forEach(function(key){if(KEYS.indexOf(key)<0)throw Error('Backup contém um campo não permitido');});var rows=data.values['luar.rows.v1'];if(rows){if(!rows.rows||typeof rows.rows!=='object'||!Array.isArray(rows.custom)||rows.custom.length>20)throw Error('Configuração de fileiras inválida');Object.keys(rows.rows).forEach(function(key){if(!/^[a-zA-Z0-9._-]{1,120}$/.test(key))throw Error('Identificação de fileira inválida');var cfg=rows.rows[key];if(!cfg||typeof cfg!=='object'||cfg.name&&String(cfg.name).length>72)throw Error('Nome de fileira inválido');if(cfg.size&&['auto','compact','normal','large'].indexOf(cfg.size)<0)throw Error('Tamanho inválido');if(cfg.gap!=null&&[16,24,32,40,48].indexOf(cfg.gap)<0)throw Error('Espaçamento inválido');});rows.custom.forEach(function(custom){if(!custom||!/^custom\.[a-zA-Z0-9._-]+$/.test(custom.key)||String(custom.title||'').length>72)throw Error('Fileira criada inválida');if(custom.catalog&&!/^[a-f0-9]{24}$/.test(custom.catalog))throw Error('Catálogo inválido');if(custom.genre&&String(custom.genre).length>200)throw Error('Gênero inválido');if(custom.template&&!LuarRows.templates().some(function(t){return t.id===custom.template;}))throw Error('Modelo desconhecido');if(custom.source&&!/^(nuvio|youtube)\./.test(custom.source))throw Error('Fonte não permitida');});}return data;}
 function exportLayout(){var data=snapshot();return Vetro.saveLayoutBackup(data).then(function(result){if(!result||!result.name)throw Error('O backup não foi salvo');return result;});}
 function list(){return Vetro.listLayoutBackups();}function load(name){return Vetro.readLayoutBackup(name).then(validate);}
 var localKey = 'kaze.layout-copy.v1';

 function saveLocal() {
     var raw = JSON.stringify(snapshot());
     validate(raw);
     // A single storage write also keeps the previous copy intact if quota is exceeded.
     localStorage.setItem(localKey, raw);
 }

 function loadLocal() {
     var raw = localStorage.getItem(localKey);
     return raw === null ? null : validate(raw);
 }

 function restore(data) {
     data = validate(data);
     var previous = {}, changed = [];
     KEYS.forEach(function (key) { previous[key] = localStorage.getItem(key); });
     var undoKey = 'luar.undo.v1', oldUndo = localStorage.getItem(undoKey);
     LuarRows.checkpoint('Restaurar backup');
     try {
         KEYS.forEach(function (key) {
             var value = Object.prototype.hasOwnProperty.call(data.values, key) ? JSON.stringify(data.values[key]) : null;
             if (value === previous[key]) return;
             if (value === null) localStorage.removeItem(key);
             else localStorage.setItem(key, value);
             changed.push(key);
         });
     } catch (error) {
         changed.forEach(function (key) { localStorage.removeItem(key); });
         if (oldUndo === null) localStorage.removeItem(undoKey);
         else localStorage.setItem(undoKey, oldUndo);
         changed.forEach(function (key) {
             if (previous[key] !== null) localStorage.setItem(key, previous[key]);
         });
         throw error;
     }
     location.reload();
 }

 window.LuarBackup={snapshot:snapshot,validate:validate,exportLayout:exportLayout,list:list,load:load,
     saveLocal:saveLocal,loadLocal:loadLocal,restore:restore,keys:KEYS.slice()};
})();
