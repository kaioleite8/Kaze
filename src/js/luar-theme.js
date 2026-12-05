(function(){'use strict';var KEY='nimbo.theme.v1',palette=[{name:'Roxo',value:'#B69CFF'},{name:'Violeta',value:'#9B7BFF'},{name:'Azul',value:'#83B8FF'},{name:'Verde',value:'#6BDBAB'},{name:'Âmbar',value:'#FFC56D'},{name:'Rosa',value:'#FF97BC'},{name:'Branco',value:'#F4F2EE'}],defaults={accent:'#B69CFF',surface:'#191C1F',text:'#F4F2EE',serviceColors:true,strongFocus:false},value={};
function validHex(text){return/^#[0-9a-f]{6}$/i.test(String(text));}function load(){try{value=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){value={};}['accent','surface','text'].forEach(function(k){if(!validHex(value[k]))value[k]=defaults[k];});if(String(value.surface).toLowerCase()==='#171426')value.surface=defaults.surface;value.strongFocus=value.strongFocus===true;value.serviceColors=typeof value.serviceColors==='boolean'?value.serviceColors:defaults.serviceColors;try{localStorage.setItem(KEY,JSON.stringify(value));}catch(e){}apply();}
function apply(){var stage=document.getElementById('stage');if(!stage)return;stage.classList.add('nimbo-theme');stage.classList.toggle('kaze-strong-focus',value.strongFocus);stage.setAttribute('data-service-colors',String(value.serviceColors));stage.style.setProperty('--nimbo-accent',value.accent);stage.style.setProperty('--nimbo-surface',value.surface);stage.style.setProperty('--nimbo-text',value.text);if(window.Settle&&Settle.ui)Settle.ui.paint();}
function update(changes){
 var next=Object.assign({},value);
 ['accent','surface','text'].forEach(function(k){if(changes[k]&&validHex(changes[k]))next[k]=changes[k].toUpperCase();});
 if(typeof changes.strongFocus==='boolean')next.strongFocus=changes.strongFocus;
 if(typeof changes.serviceColors==='boolean')next.serviceColors=changes.serviceColors;
 if(window.LuarRows)LuarRows.checkpoint('Alterar cores');
 localStorage.setItem(KEY,JSON.stringify(next));value=next;apply();
}
function accent(row){var config=window.LuarRows&&row&&row.key?LuarRows.config(row.key):{},color=config.color;if(validHex(color))return color;var service=color==='service'||value.serviceColors;if(service&&row)return row.kind==='spotify'?'#4CE18A':row.kind==='youtube'?'#FF7777':'#FFB94F';return value.accent;}
window.NimboTheme={load:load,apply:apply,update:update,preferences:function(){return Object.assign({},value);},palette:function(){return palette.slice();},validHex:validHex,accent:accent,reset:function(){update(defaults);}};load();
})();
