/* Q60B: visible YouTube preview, playback remains TizenTube. No credentials. */
(function(){'use strict';
 var api=window.AppInfo;if(!api||api.q60bPreview)return;api.q60bPreview=true;
 var get=api.get;
 api.get=function(label){
  var item=get(label),box=document.getElementById('appinfo');
  if(box){
   var img=document.getElementById('ai-thumbnail');
   if(!img){img=document.createElement('img');img.id='ai-thumbnail';img.alt='';img.decoding='async';img.onerror=function(){box.classList.remove('has-thumbnail');};box.appendChild(img);}
   var url=item&&item.thumb;
   var safe=typeof url==='string'&&/^https:\/\/(?:i\.ytimg\.com|img\.youtube\.com)\//.test(url);
   box.classList.toggle('has-thumbnail',!!safe);
   if(safe&&img.getAttribute('src')!==url)img.src=url;
  }
  return item;
 };
})();
