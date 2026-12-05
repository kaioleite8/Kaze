/* One ordered strip. The old keys are read only when no unified order exists. */
(function () {
    'use strict';
    var key = 'kaze.dock.v2';
    if (window.BRANDS) BRANDS.firetv = {bg:'#111722', p:[14,12], always:true};

    function unique(apps) {
        var seen = Object.create(null);
        return apps.filter(function (app) {
            if (!app || typeof app.id !== 'string' || !app.id || seen[app.id]) return false;
            seen[app.id] = true;
            return true;
        });
    }

    function save(pins) {
        var entries = unique(pins).map(function (app) {
            return {id:app.id, label:app.label || app.id, pkg:app.pkg || ''};
        });
        localStorage.setItem(key, JSON.stringify(entries));
    }

    function read(primary, secondary, installed, ready) {
        var saved;
        try { saved = JSON.parse(localStorage.getItem(key)); } catch (ignored) {}
        var legacy = unique(primary.concat(secondary));
        var known = Object.create(null);
        legacy.concat(installed).forEach(function (app) { known[app.id] = app; });
        var pins = Array.isArray(saved) ? unique(saved).map(function (app) {
            return known[app.id] || app;
        }) : legacy;
        if (!Array.isArray(saved) && ready) {
            try { save(pins); } catch (ignored) { /* Use the old layout until a later save. */ }
        }
        return {pins:pins, apps:unique(pins.concat(installed))};
    }

    function firstVisible(focus, first, total, count) {
        var max = Math.max(0, total - count);
        return Math.max(0, Math.min(max, Math.max(focus - count + 1, Math.min(first, focus))));
    }

    function step(index, delta, total) {
        return Math.max(0, Math.min(index + delta, total - 1));
    }

    // Some TV icons have a black or transparent frame. Use the coloured pixels inside it.
    var brandColors = [
        [/nuvio/i,'#43D9ED'], [/tizentube/i,'#39CED9'], [/youtube|netflix/i,'#FF595D'],
        [/spotify|xbox/i,'#57D58A'], [/prime.?video/i,'#54C8FF'], [/twitch|stremio/i,'#B79AFF'],
        [/crunchyroll|fire.?tv|plex/i,'#FFA04C'], [/kick/i,'#79E94C'], [/globoplay/i,'#FF705F'],
        [/disney/i,'#77B7FE'], [/apple.?music/i,'#FF768B']
    ];
    var sampledColors = Object.create(null);
    function iconColor(image) {
        var canvas = document.createElement('canvas');
        canvas.width = canvas.height = 12;
        var context = canvas.getContext('2d');
        context.drawImage(image,0,0,12,12);
        var data = context.getImageData(0,0,12,12).data;
        var bins = Object.create(null), best = null;
        for (var n=0; n<data.length; n+=4) {
            var r=data[n], g=data[n+1], b=data[n+2];
            var high=Math.max(r,g,b), chroma=high-Math.min(r,g,b);
            if (data[n+3]<160 || high<48 || chroma<28) continue;
            var key=(r>>5)+','+(g>>5)+','+(b>>5);
            var bin=bins[key] || (bins[key]={r:0,g:0,b:0,count:0,weight:0});
            bin.r+=r; bin.g+=g; bin.b+=b; bin.count++; bin.weight+=chroma;
            if (!best || bin.weight>best.weight) best=bin;
        }
        if (!best) return '';
        return 'rgb('+[best.r,best.g,best.b].map(function(sum){
            return Math.round(46 + .82*sum/best.count);
        }).join(',')+')';
    }
    function tint(tile, app, image) {
        var name=[app.brand,app.label,app.id].join(' ');
        var known=brandColors.find(function(entry){return entry[0].test(name);});
        var key=app.id+'|'+(app.icon||'');
        var color=known && known[1] || sampledColors[key];
        if (!color && image) {
            try { color=iconColor(image); } catch (ignored) {}
            color=sampledColors[key]=color||'#E3E5E6';
        }
        tile.style.setProperty('--app-focus',color||'#E3E5E6');
    }

    window.KazeDock = {read:read, save:save, firstVisible:firstVisible, step:step, tint:tint};
})();
