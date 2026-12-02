(function(){'use strict';
 if(window.BRANDS)BRANDS.firetv={bg:'#111722',p:[14,12],always:true};
 try{
  localStorage.removeItem('settle.legacy.meta.v1');
  if(!localStorage.getItem('settle.dock-ten.v1')){
   var prior=JSON.parse(localStorage.getItem('settle.dock.v1')||'null');
   if(prior)localStorage.setItem('settle.dock.before-ten.v1',JSON.stringify(prior));
   var defaults=(window.LAUNCHER_CONFIG.apps||[]).map(function(a){return a.id;}).filter(Boolean),ids=['FireTVHDM1.Launcher'];
   (prior||defaults).concat(defaults).forEach(function(id){if(id==='LnLzvqrcEY.globo')id='org.tizen.globoplayapp';if(ids.indexOf(id)<0)ids.push(id);});
   localStorage.setItem('settle.dock.v1',JSON.stringify(ids));localStorage.setItem('settle.dock-ten.v1','1');
  }
 }catch(e){}
})();

(function(){try{if(!localStorage.getItem("settle.dock-eight.v1")){localStorage.setItem("settle.dock.before-eight.v1",localStorage.getItem("settle.dock.v1")||"null");localStorage.setItem("settle.dock.v1",JSON.stringify(["FireTVHDM1.Launcher", "xvvl3S1TT1.TizenTubeStandalone", "OGLLvqej7u.CrunchyrollWebApp", "NuvioTV002.Nuvio", "rJeHak5zRg.Spotify", "Jz7aUrV2Q4.Twitch", "MoonLightS.MoonlightWasm", "RtArchTzn0.RetroArch"]));localStorage.setItem("settle.dock-eight.v1","1");}}catch(e){}})();
