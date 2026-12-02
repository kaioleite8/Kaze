/* Selected YouTube channels and read-only Spotify library. No credential is bundled here. */
(function(){
 'use strict';
 var KEY='settle.personal.rows.v2',base=[],cached={},busy=false,spotifyPoll=0,original=Settle.setCollections;
 try{cached=JSON.parse(localStorage.getItem(KEY))||{};}catch(error){}
 var seed=window.SETTLE_YOUTUBE_SEED,channels=window.SETTLE_YOUTUBE_CHANNELS||[];
 if(cached.youtube&&cached.youtube.items){var kept=cached.youtube.items.filter(function(item){return channels.some(function(channel){return item.prov===channel.name;});});if(kept.length!==cached.youtube.items.length){cached.youtube.items=kept;save();}}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(cached));}catch(error){}}
 function rows(){var extras=[],yt=cached.youtube&&cached.youtube.items&&cached.youtube.items.length?cached.youtube:seed,music=cached.spotify&&cached.spotify.items||[];
 channels.forEach(function(channel,index){var items=yt&&yt.items.filter(function(item){return item.prov===channel.name;})||[];if(items.length)extras[index===0?0:index+2]={title:'TizenTube · '+channel.name,kind:'youtube',items:items};});
 if(music.length)extras[1]={title:'Spotify · Suas playlists',kind:'spotify',items:music.filter(function(item){return item.preferred;}).concat(music.filter(function(item){return !item.preferred;}))};
 if(cached.recommended&&cached.recommended.items&&cached.recommended.items.length)extras[2]={title:'TizenTube · Recomendados',kind:'youtube',items:cached.recommended.items.slice(0,20)};
 return extras;}
 function paint(){if(!base.length)return;var extras=rows(),mixed=[];base.forEach(function(row,index){mixed.push(row);if(extras[index])mixed.push(extras[index]);});original(mixed.concat(extras.slice(base.length)).filter(function(row){return !!row;}));}
 Settle.setCollections=function(input){base=input.filter(function(row){return row.kind!=='youtube'&&row.kind!=='spotify';});paint();};
 function json(url){return fetch(url).then(function(response){if(!response.ok)throw Error('personal_http_'+response.status);return response.json();});}
 function google(path,params){var key=(window.LAUNCHER_CONFIG.keys||{}).youtube;if(!key)return Promise.reject(Error('youtube_key'));params.key=key;var query=Object.keys(params).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(params[k]);}).join('&');return json('https://www.googleapis.com/youtube/v3/'+path+'?'+query);}
 function seconds(duration){var m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(duration||'');return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0;}
 function youtube(force,only){
  if(!cached.youtubeChannelAt){cached.youtubeChannelAt={};channels.forEach(function(channel){cached.youtubeChannelAt[channel.id]=cached.youtubeAt||0;});}var active=channels.filter(function(channel){var key='youtube.'+channel.id;return (!window.LuarRows||LuarRows.enabled(key))&&(!only||only===key)&&(force||Date.now()-(cached.youtubeChannelAt[channel.id]!=null?cached.youtubeChannelAt[channel.id]:cached.youtubeAt||0)>=6*3600000);});if(!active.length)return Promise.resolve();
  return Promise.all(active.map(function(channel){return google('playlistItems',{part:'snippet,contentDetails',playlistId:channel.uploads,maxResults:50}).then(function(data){return {channel:channel,videos:data.items||[]};});})).then(function(lists){
   var ids=[];lists.forEach(function(list){list.videos.forEach(function(video){ids.push(video.contentDetails.videoId);});});
   var batches=[];for(var offset=0;offset<ids.length;offset+=50)batches.push(google('videos',{part:'snippet,contentDetails',id:ids.slice(offset,offset+50).join(',')}));return Promise.all(batches).then(function(pages){var byId={},items=[];pages.forEach(function(data){(data.items||[]).forEach(function(video){byId[video.id]=video;});});
    lists.forEach(function(list){var count=0;list.videos.forEach(function(value){var video=byId[value.contentDetails.videoId],sn=video&&video.snippet;if(count>=20||!sn||sn.liveBroadcastContent!=='none'||seconds(video.contentDetails.duration)<=180)return;items.push({id:'youtube:'+video.id,kind:'youtube',videoId:video.id,title:sn.title,art:sn.thumbnails.medium.url,provider:'TizenTube',prov:list.channel.name,meta:list.channel.name+' · '+sn.publishedAt.slice(0,10),desc:'',streaming:true,note:''});count++;});});
    if(items.length){var previous=cached.youtube&&cached.youtube.items||seed&&seed.items||[],names=active.map(function(c){return c.name;});cached.youtube={title:'TizenTube · Seus canais',kind:'youtube',items:previous.filter(function(item){return names.indexOf(item.prov)<0;}).concat(items)};active.forEach(function(channel){cached.youtubeChannelAt[channel.id]=Date.now();});cached.youtubeAt=Date.now();save();paint();}
   });
  });
 }
 function spotify(){if(window.LuarRows&&!LuarRows.enabled('spotify.library'))return Promise.resolve();if(cached.spotifyFrozen&&cached.spotify&&cached.spotify.items&&cached.spotify.items.length)return Promise.resolve();if(!window.Vetro||!Vetro.personalPlaylists)return Promise.resolve();return Vetro.personalPlaylists().then(function(data){
  if(data.items&&data.items.length){cached.spotifyFrozen=true;cached.spotifyAt=data.at||Date.now();cached.spotify={title:'Spotify · Suas playlists',kind:'spotify',items:data.items};save();paint();spotifyPoll=0;}
  if(data.connected&&data.needsRefresh&&spotifyPoll++<8)setTimeout(function(){spotify().catch(function(){});},2000);
 });}
 function recommended(){if(window.LuarRows&&!LuarRows.enabled('youtube.recommended'))return Promise.resolve();if(!window.Vetro||!Vetro.tizenRecommendations)return Promise.resolve();return Vetro.tizenRecommendations().then(function(data){if(data.items&&data.items.length&&data.at!==cached.recommendedAt){cached.recommended={items:data.items};cached.recommendedAt=data.at;save();paint();}});}
 function refresh(){if(busy)return;busy=true;Promise.all([youtube().catch(function(){}),spotify().catch(function(){}),recommended().catch(function(){})]).then(function(){busy=false;});}
 function launch(app,payload,operation){return new Promise(function(resolve,reject){if(!window.tizen||!tizen.application){resolve({app:app,payload:payload});return;}try{var control=new tizen.ApplicationControl(operation||'http://samsung.com/appcontrol/operation/eden_resume',null,null,null,[new tizen.ApplicationControlData('PAYLOAD',[JSON.stringify(payload)])]);tizen.application.launchAppControl(control,app,resolve,reject);}catch(error){reject(error);}});}
 var preview=null,previewImage=null,previewTimer=0,previewId='';
 function focus(item,zone){var stage=document.getElementById('stage'),active=zone==='rail'&&item&&(item.kind==='youtube'||item.kind==='spotify');stage.classList.toggle('personal-preview-on',!!active);if(!active){clearTimeout(previewTimer);previewId='';return;}if(!preview){preview=document.createElement('div');preview.id='personal-preview';previewImage=document.createElement('img');previewImage.alt='';preview.appendChild(previewImage);stage.appendChild(preview);}preview.className=item.kind==='spotify'?'spotify-cover':'video-cover';var id=item.id;if(previewId===id)return;previewId=id;clearTimeout(previewTimer);previewImage.style.opacity='0';previewTimer=setTimeout(function(){var fallback=item.art,source=item.kind==='youtube'?'https://i.ytimg.com/vi/'+item.videoId+'/hq720.jpg':fallback;previewImage.onload=function(){if(item.kind==='youtube'&&previewImage.naturalWidth<300&&previewImage.src!==fallback){previewImage.src=fallback;return;}previewImage.style.opacity='1';};previewImage.onerror=function(){if(fallback&&previewImage.getAttribute('src')!==fallback)previewImage.src=fallback;else{previewImage.onerror=null;previewImage.style.opacity='0';}};if(source)previewImage.src=source;else previewImage.removeAttribute('src');},160);}
 window.PersonalRows={repaint:paint,refreshRow:function(key){if(key==='youtube.recommended')return recommended();return youtube(true,key);},refresh:refresh,focus:focus,open:function(item){
  if(item.kind==='youtube'&&/^[A-Za-z0-9_-]{11}$/.test(item.videoId))return (window.tizen&&window.Vetro&&Vetro.playTizenVideo?Vetro.playTizenVideo(item.videoId):Promise.resolve()).then(function(){return launch('xvvl3S1TT1.TizenTubeStandalone',{args:'v='+item.videoId},'http://tizen.org/appcontrol/operation/default');});
  if(item.kind==='spotify'&&/^[A-Za-z0-9]{22}$/.test(item.playlistId))return launch('rJeHak5zRg.Spotify',{values:JSON.stringify({uri:'spotify:playlist:'+item.playlistId,origin:'music_id'})});
  return Promise.reject(Error('invalid_item'));
 }};
 window.addEventListener('load',function(){setTimeout(refresh,2000);});
 (window.onWake=window.onWake||[]).push(function(){spotifyPoll=0;refresh();});
 setInterval(function(){if(!document.hidden)refresh();},30*60000);
})();
