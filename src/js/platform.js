!function(){"use strict";var n="undefined"!=typeof tizen&&!!tizen.application,t="settle.dock.v1",e=[],i="settle.apps.v1",r="none",o=null,a=0,u=0,c=!1,l=[],s=[],f=[];function p(n,t,e){f.push({t:(new Date).toTimeString().slice(0,8),kind:n,id:t||"",name:e&&e.name||"Erro",message:e&&e.message||String(e)}),f.length>8&&f.shift()}function d(n,t){return new Promise(function(e,i){var r=setTimeout(function(){i(new Error("timeout"))},t);n.then(function(n){clearTimeout(r),e(n)},function(n){clearTimeout(r),i(n)})})}function m(){try{return tizen.application.getCurrentApplication().appInfo.id}catch(n){return null}}var h=/service|worker|preview|promotion|plugin|launcher|sdk|daemon|agent|dummy|factory|e-?manual/i,w=/test|account|privacy|security|adplayer|^ep[ -]/i,v=/^[A-Za-z0-9]{10}\.[A-Za-z0-9_-]+$/,g=/^\d{9,13}$/,y=/^mock\./,k=["org.tizen.netflix-app","org.tizen.primevideo","org.tizen.apple.apple-music","org.tizen.browser","com.samsung.tv.aria-video"],O=[[/youtube|tizentube/i,"youtube"],[/netflix/i,"netflix"],[/prime ?video/i,"primevideo"],[/spotify/i,"spotify"],[/plex/i,"plex"],[/xbox/i,"xbox"],[/disney/i,"disneyplus"],[/apple ?tv|aria-video/i,"appletv"],[/stremio/i,"stremio"],[/apple ?music|apple-music/i,"applemusic"],[/ org\.tizen\.browser$/,"samsunginternet"]],C=["adplatform.ADPlayer","WykOS4t4F0.cmsWebApp","25emanual3.emanual","ZODRT12q2l.WebAccountExtension","ByJlgt0XeD.CastSettingsApp","tv6pbVMQFF.PrivacyChoices","2022ePop01.SmartTV","w2VwCK465D.OTApp","J9fZJDMi1v.SecurityCenter"];function A(n){return!(!(k.indexOf(n.id)>=0||y.test(n.id))&&(!1===n.show||!n.name||!v.test(n.id)&&!g.test(n.id)||h.test(n.id+" "+n.name)||w.test(n.id+" "+n.name)))}function I(n,t){return t.apps.filter(function(t){return t.id?t.id===n.id:(new RegExp(t.match,"i").test(n.id)||new RegExp(t.match,"i").test(n.name))&&!h.test(n.id+" "+n.name)})[0]}function b(n,t,e){var i,r=(e=e||I(n,t)||{}).label||((i=n.name).split(/\s+[-:|–]\s+/)[0]||i).trim(),o=e.brand;o||O.some(function(t){if(t[0].test(n.name+" "+n.id))return o=t[1],!0});var a=o&&window.BRANDS&&window.BRANDS[o],u=(!0===e.useBrand||a&&!0===a.always)&&a,c=!0===e.chip||!!u;return{id:n.id,pkg:c||e.logo?"":n.packageId||"",label:r,tone:e.tone,brand:o,brandFirst:!!u,icon:e.logo||(c?"":n.iconPath||"")}}var P="settle.hide.v1";function S(){try{return JSON.parse(localStorage.getItem(P))||{}}catch(n){return{}}}function z(){try{var n=JSON.parse(localStorage.getItem(t));return Array.isArray(n)?n:null}catch(n){return null}}function M(n,t){for(var i=n.prefer||[],r=0;r<i.length;r++){var o=e.filter(function(n){return n.id===i[r]&&!(t&&t[n.id])})[0];if(o)return o}return null}function x(n,t){return(t.apps||[]).some(function(t){if(!t.prefer||!t.match)return!1;var e=M(t);if(!e||e.id===n.id)return!1;var i=new RegExp(t.match,"i"),r=G(n.name);return(i.test(n.id)||i.test(n.name||""))&&(r===G(e.name)||r===G(t.label))})}function E(n){var t=m(),i={},r=[];return n.apps.forEach(function(o){if(!1!==o.dock){var a=o.match?new RegExp(o.match,"i"):null,u=M(o,i)||e.filter(function(n){return!i[n.id]&&n.id!==t&&(o.id?n.id===o.id:(a.test(n.id)||a.test(n.name))&&!h.test(n.id+" "+n.name))})[0];u&&(i[u.id]=1,r.push(b(u,n,o)))}}),r}function N(n){return n.apps.filter(function(n){return!1!==n.dock}).map(function(n){var t=!0===n.useBrand&&n.brand&&window.BRANDS&&window.BRANDS[n.brand];return{id:n.id||"",pkg:"",label:n.label,tone:n.tone,brand:t?n.brand:"",brandFirst:!!t,icon:n.logo||"",placeholder:!0}})}function K(n){if(!e.length){var t=N(n).slice(0,8);return s=[],t}var i,r=z();return(i=r?r.map(function(n){return e.filter(function(t){return t.id===n})[0]}).filter(Boolean).map(function(t){if(!x(t,n))return t;var e=(n.apps||[]).filter(function(e){return e.prefer&&M(e)&&I(t,n)===e})[0];return e&&M(e)||t}).filter(function(n,t,e){return e.indexOf(n)===t}).map(function(t){return b(t,n)}):E(n)).length||(i=E(n)),i=i.slice(0,8),s=i.map(function(n){return n.id}),i}function D(n){var t={},i=m(),r=[];E(n).concat(e.filter(function(t){return t.id!==i&&A(t)&&!x(t,n)}).map(function(t){return b(t,n)})).forEach(function(n){t[n.id]||(t[n.id]=1,r.push(n))}),l=r}var R=null,L={shown:0,hidden:[]},J=null;function F(n){return clearTimeout(u),d(new Promise(function(n,t){tizen.application.getAppsInfo(n,t)}),8e3).then(function(t){var u=function(n){return(n||[]).map(function(n){return{id:n.id,name:n.name,packageId:n.packageId||"",iconPath:n.iconPath||"",show:!1!==n.show}})}(t);if(!u.length)throw new Error("empty");var l=JSON.stringify(u)!==JSON.stringify(e);e=u,a=0,function(n){try{localStorage.setItem(i,JSON.stringify(n))}catch(n){}}(u);var s=r;return r="live",D(n),c&&o&&(l||"live"!==s)&&o(),l}).catch(function(t){p("getAppsInfo","",t);var e=Math.min(6e4,1e3*Math.pow(2,a++));throw u=setTimeout(function(){F(n).catch(function(){})},e),t})}function T(){if(!n){var t=window.MOCK&&window.MOCK.installLater||[],i=window.MOCK&&window.MOCK.removeLater||[];return i.length&&(e=e.filter(function(n){return i.indexOf(n.id)<0}),window.MOCK.removeLater=[],!t.length)?(D(R),Promise.resolve(!0)):t.length?(e=e.concat(t.map(function(n){return{id:"mock."+n,name:n,packageId:"",iconPath:"",show:!0}})),window.MOCK.installLater=[],D(R),Promise.resolve(!0)):Promise.resolve(!1)}return R?F(R).catch(function(){return!1}):Promise.resolve(!1)}try{n&&tizen.package&&tizen.package.setPackageInfoEventListener&&tizen.package.setPackageInfoEventListener({oninstalled:function(){T()},onupdated:function(){T()},onuninstalled:function(){T()}})}catch(n){p("packageListener","",n)}function H(n){var t,e=B();e[n]=Date.now(),(t=Object.keys(e)).length>30&&t.sort(function(n,t){return e[n]-e[t]}).slice(0,t.length-30).forEach(function(n){delete e[n]});try{localStorage.setItem(V,JSON.stringify(e))}catch(n){}}var V="settle.launchedat.v1";function B(){try{var n=JSON.parse(localStorage.getItem(V));return n&&"object"==typeof n?n:{}}catch(n){return{}}}function U(t,e){if(t==='xvvl3S1TT1.TizenTubeStandalone'&&n&&window.Vetro&&Vetro.ensureTizenTube){Vetro.ensureTizenTube().then(function(){q60bRawLaunch(t,e);},function(error){p('launch',t,error);if(window.Settle)Settle.toast(error.message);if(e)e(error);});return;}return q60bRawLaunch(t,e);}function q60bRawLaunch(id, onError) {
    if (!id) return;
    if (!n) { H(id); console.log('[launch]', id); return; }
    function failed(error) { p('launch', id, error); if (onError) onError(error); }
    try { tizen.application.launch(id, function () { H(id); }, failed); }
    catch (error) { failed(error); }
}
function _(){for(var n=window.LAUNCHER_CONFIG.nuvio||{},t=n.apps||[],i=0;i<t.length;i++){var r=t[i]||{},o=r.appId;if(o&&r.link&&e.some(function(n){return n.id===o}))return{appId:o,link:r.link,operation:r.operation||n.operation,key:r.key||n.key,types:r.types||n.types||{}}}return null}function j(n,t){var e=_();return e?e.link.replace("{type}",e.types[n]||e.types.movie||n).replace("{tmdb}",encodeURIComponent(t)):""}var Z=/^(com\.samsung\.tv\.csfs|com\.samsung\.tv\.coba\.|org\.tizen\.tv-viewer)|tv-?viewer|hdmi|vetro/i;function G(n){return String(n||"").toLowerCase().replace(/[^a-z0-9]/g,"")}function W(n){var t=G(n);return t?l.filter(function(n){return G(n.label)===t})[0]:null}var sourceNamesKey='kaze.source-names.v1';
function sourceNames() {
    try {
        var names=JSON.parse(localStorage.getItem(sourceNamesKey));
        if(names && typeof names==='object' && !Array.isArray(names)) return names;
    } catch(ignored) {}
    return {};
}
function describeSource(source,connected,current,names) {
    var port=source.type==='TV' ? 'TV' : source.type+' '+source.number;
    var original=port;
    if (source.type === 'TV') original='TV ao vivo';
    if (source.type === 'HDMI' && source.number === 1) original='Fire TV (HDMI 1)';
    var key=source.type+':'+source.number,alias=names[key];
    var label=typeof alias==='string' && alias ? (alias===port ? port : alias+' ('+port+')') : original;
    return {n:source.number,port:port,key:key,alias:alias||'',label:label,on:connected,
        active:!!current && current.type===source.type && current.number===source.number,src:source};
}
function renameSource(entry,name) {
    var names=sourceNames();
    name=String(name||'').trim();
    if(name.length>40) throw Error('Use até 40 caracteres.');
    if(name) names[entry.key]=name;
    else delete names[entry.key];
    localStorage.setItem(sourceNamesKey,JSON.stringify(names));
    entry.alias=name;
    return describeSource(entry.src,entry.on,null,names).label;
}
var samsungHomeRequest = null;
function openSamsungHome() {
    if (samsungHomeRequest) return samsungHomeRequest;
    if (!n) return Promise.reject(Error('Home Samsung está disponível na TV.'));
    var candidates = (window.LAUNCHER_CONFIG.samsungHome || []).slice();
    var request = new Promise(function(resolve, reject) {
        var nextIndex = 0, timer, finished = false;
        function finish(opened) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('blur', onLeave);
            if (opened) resolve();
            else reject(Error('O Smart Hub não abriu. Use o botão Home do controle.'));
        }
        function onLeave() { finish(true); }
        function onVisibility() { if (document.hidden) onLeave(); }
        function attempt() {
            if (finished) return;
            clearTimeout(timer);
            if (document.hidden) return onLeave();
            if (nextIndex >= candidates.length) return finish(false);
            var id = candidates[nextIndex++];
            var attemptNumber = nextIndex;
            // Some firmwares accept an ID without bringing the Smart Hub forward.
            timer = setTimeout(attempt, 1500);
            window.Platform.tryLaunch(id).catch(function(){
                if (nextIndex === attemptNumber && !finished) attempt();
            });
        }
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('blur', onLeave);
        attempt();
    });
    samsungHomeRequest = request;
    function clearRequest(){ samsungHomeRequest = null; }
    request.then(clearRequest, clearRequest);
    return request;
}
window.Platform={openSamsungHome:openSamsungHome,apps:function(t,l){return R=t,o=l||null,J=function(t){if(!n)return e=t.apps.map(function(n){return{id:n.id||"mock."+n.label,name:n.label,packageId:"",iconPath:"",show:!0}}).concat((window.MOCK&&window.MOCK.apps||[]).map(function(n){return{id:(window.MOCK.ids||{})[n]||"mock."+n,name:n,packageId:"",iconPath:"",show:!0}})).concat((window.MOCK&&window.MOCK.hidden||[]).map(function(n){return{id:n,name:n,packageId:"",iconPath:"",show:!0}})),window.MOCK&&window.MOCK.tvApps&&(e=window.MOCK.tvApps.map(function(n){return{id:n.id,name:n.name,packageId:"",iconPath:"",show:!0}})),window.MOCK&&window.MOCK.appsFail?function(n){var t=e;return e=[],r="none",u=setTimeout(function i(){window.MOCK.appsFail-- >0?u=setTimeout(i,Math.min(6e4,1e3*Math.pow(2,a++))):(e=t,r="live",a=0,D(n),o&&o())},50),Promise.resolve(K(n))}(t):(r="live",D(t),Promise.resolve(K(t)));var l=function(){try{var n=JSON.parse(localStorage.getItem(i));return Array.isArray(n)&&n.length?n:null}catch(n){return null}}();l&&(e=l,r="cache",D(t));var s=F(t);return l?(c=!0,s.catch(function(){}),Promise.resolve(K(t))):s.then(function(){return c=!0,K(t)},function(){return c=!0,K(t)})}(t)},ready:function(){return J||Promise.resolve()},isInstalled:function(n){return!!W(n)},launch:U,launchProvider:function(n){var t=W((window.LAUNCHER_CONFIG.providerApps||{})[n])||W(n);t&&U(t.id)},launchDeep:function(t,e){return new Promise(function(i,r){if(!n)return H(t),console.log("[deeplink]",t,e),i(t);try{var o=new tizen.ApplicationControl("http://samsung.com/appcontrol/operation/eden_resume",null,null,null,[new tizen.ApplicationControlData("PAYLOAD",[JSON.stringify({values:e})])]);tizen.application.launchAppControl(o,t,function(){H(t);i(t)},function(n){p("deeplink",t,n),r(n)})}catch(n){p("deeplink",t,n),r(n)}})},providerApp:function(n){return W((window.LAUNCHER_CONFIG.providerApps||{})[n])||W(n)||null},nuvioLink:j,launchNuvio:function(t,e){var i=_();if(!i)return Promise.reject(new Error("Nuvio não está instalado"));var r=j(t,e),o=i.appId;return new Promise(function(t,e){if(!n)return H(o),console.log("[nuvio] "+r),t();try{var a=new tizen.ApplicationControl(i.operation,null,null,null,[new tizen.ApplicationControlData(i.key,[r])]);tizen.application.launchAppControl(a,o,function(){H(o);t()},function(n){p("nuvio",o,n),e(n)})}catch(n){p("nuvio",o,n),e(n)}})},hasNuvio:function(){return!!_()},nuvioApp:function(){var n=_();return n?n.appId:null},canUninstall:function(t){var i=e.filter(function(n){return n.id===t})[0];return!(!i||n&&!i.packageId||i.id===m()||/vetro/i.test(i.id+" "+(i.name||""))||/^SettleTv01\./.test(i.id))},renameSource:renameSource,sources:function(){
    var names=sourceNames();
    if (!n) return Promise.resolve([1,2,3,4].map(function(port){
        return describeSource({type:'HDMI',number:port},port!==3,null,names);
    }));
    return d(new Promise(function(resolve,reject){
        tizen.systeminfo.getPropertyValue('VIDEOSOURCE',resolve,reject);
    }),8000).then(function(info){
        var current;
        try { current=tizen.tvwindow.getSource('MAIN'); } catch (ignored) {}
        var entries=[];
        function add(source,connected) {
            if(!source || !source.type) return;
            entries.push(describeSource(source,connected,current,names));
        }
        (info.connected||[]).forEach(function(source){add(source,true);});
        (info.disconnected||[]).forEach(function(source){add(source,false);});
        return entries.sort(function(a,b){return a.src.type.localeCompare(b.src.type)||a.n-b.n;});
    });
},openSource:function(entry){
    if(!n) return Promise.resolve();
    return d(new Promise(function(resolve,reject){
        function failed(){reject(Error('A TV não permitiu abrir '+entry.label+'.'));}
        try {
            tizen.tvwindow.setSource(entry.src,function(){
                try { tizen.application.launch('org.tizen.tv-viewer',resolve,function(){reject(Error('Entrada selecionada, mas a TV não abriu o visualizador.'));}); }
                catch(error){reject(error);}
            },failed,'MAIN');
        } catch(error){failed();}
    }),8000);
},exit:function(){try{tizen.application.getCurrentApplication().exit()}catch(n){}},allInstalled:function(){var n=m(),t={},i=[],r=[],o=R||{apps:[]},a={};return e.length?(E(o).forEach(function(n){a[n.id]=1}),e.forEach(function(e){e.id!==n&&!t[e.id]&&e.name&&(t[e.id]=1,function(n,t,e){var i=t.allApps||{};return!S()[n.id]&&(!!(e[n.id]||(i.include||[]).indexOf(n.id)>=0)||!(i.hide||[]).some(function(t){return new RegExp(t,"i").test(n.id+" "+n.name)})&&!(C.indexOf(n.id)>=0||x(n,t))&&A(n))}(e,o,a)?i.push(b(e,o)):!1!==e.show&&r.push(e.name))}),L={shown:i.length,hidden:r},i.sort(function(n,t){return n.label.replace(/^[^A-Za-z0-9]+/,"").localeCompare(t.label.replace(/^[^A-Za-z0-9]+/,""),void 0,{sensitivity:"base"})})):(L={shown:0,hidden:[]},N(o))},appStats:function(){return L},hideApp:function(n){var t=S();t[n]=1;try{localStorage.setItem(P,JSON.stringify(t))}catch(n){}},unhideAll:function(){try{localStorage.removeItem(P)}catch(n){}},appInfo:function(n){var t=e.filter(function(t){return t.id===n})[0];return t?{id:t.id,pkg:t.packageId||"",version:t.version||"",icon:t.iconPath||""}:null},hiddenCount:function(){return Object.keys(S()).length},installedIds:function(){return e.map(function(n){return n.id})},source:function(){return r},refresh:T,findApp:function(n){var t=e.filter(function(t){return n.test(t.id)||n.test(t.name||"")})[0];return t?{id:t.id,name:t.name}:null},errors:function(){return f.slice()},launchFirst:function(t){return t.reduce(function(t,e){return t.catch(function(){return new Promise(function(t,i){if(!n)return console.log("[launch]",e),t(e);try{tizen.application.launch(e,function(){t(e)},function(n){p("launch",e,n),i(n)})}catch(n){p("launch",e,n),i(n)}})})},Promise.reject(new Error("none")))},dockIds:function(){return s.slice()},running:function(){return d(n?new Promise(function(n,t){try{tizen.application.getAppsContext(n,t)}catch(n){t(n)}}):Promise.resolve((window.MOCK&&window.MOCK.running||[]).map(function(n,t){return{id:"ctx"+t,appId:n}})),5e3).then(function(n){var t,i=R||window.LAUNCHER_CONFIG,r=(t=B(),Object.keys(t).sort(function(n,e){return t[e]-t[n]})),o={},a={},u=[];return l.forEach(function(n){o[n.id]=1}),(n||[]).forEach(function(n){var t=e.filter(function(t){return t.id===n.appId})[0];!t||!1===t.show||a[t.id]||function(n){var t=window.LAUNCHER_CONFIG.samsungHome||[];return n.id===m()||t.indexOf(n.id)>=0||Z.test(n.id)||/vetro/i.test(n.name||"")}(t)||!o[t.id]&&!A(t)&&r.indexOf(t.id)<0||(a[t.id]=1,u.push({ctx:n.id,it:b(t,i)}))}),u.map(function(n,t){var e=r.indexOf(n.it.id);return{x:n,k:e<0?1e3+t:e}}).sort(function(n,t){return n.k-t.k}).map(function(n){return n.x})},function(n){throw p("running","",n),n})},kill:function(t,e){return d(n?new Promise(function(n,e){try{tizen.application.kill(t,n,e)}catch(n){e(n)}}):Promise.resolve(window.MOCK&&window.MOCK.running&&(window.MOCK.running=window.MOCK.running.filter(function(n){return n!==e}))),5e3).catch(function(n){if(p("kill",e,n),console.warn("[switcher] kill() refused for "+e+" ("+(n&&n.name||"Erro")+"): trying Vetro"),!window.Vetro||!window.Vetro.killApp)throw n;return window.Vetro.killApp(e)})},tryLaunch:function(t){return new Promise(function(e,i){if(!n)return console.log("[launch]",t),e(t);try{tizen.application.launch(t,function(){e(t)},function(n){p("launch",t,n),i(n)})}catch(n){p("launch",t,n),i(n)}})},launchHistory:B,launchedAt:function(n){return B()[n]||0},note:function(n,t,e){p(n,t,{name:"Note",message:e})},layout:K,setDock:function(n){try{n?localStorage.setItem(t,JSON.stringify(n)):localStorage.removeItem(t)}catch(n){}},hasSavedDock:function(){return!!z()},maxApps:8}}();