/* One landscape frame for every catalogue, including cached entries with only a poster. */
(function () {
    'use strict';
    var widths = {compact:272, normal:320, large:368};
    function width(size) { return widths[size] || widths.normal; }
    function cached(url) {
        var map = window.SETTLE_POSTER_MAP || {};
        if (!url) return '';
        return map[url] || map[url.split('/').pop().split('?')[0]] || '';
    }
    function sources(item, localOnly) {
        var wide = item.bd || item.background || '', poster = item.art || '';
        if (wide.charAt(0) === '/' && wide.charAt(1) !== '/') wide = 'https://image.tmdb.org/t/p/w780' + wide;
        var result = [];
        function add(url) { if (url && result.indexOf(url) < 0) result.push(url); }
        function addArt(url) {
            add(cached(url));
            if (!localOnly || /^(?:img\/|data:|blob:)/.test(url)) add(url);
        }
        addArt(wide);
        addArt(poster);
        return result;
    }
    function load(image, item, localOnly) {
        var options = sources(item, localOnly);
        if (!options.length) return;
        if (localOnly && image.kazeRequestedArt) return;
        if (image.kazeRequestedArt === options[0] &&
            (!image.kazeLocalOnly || image.classList.contains('poster-ready'))) return;
        image.kazeLocalOnly = !!localOnly;
        image.kazeRequestedArt = options[0];
        var index = 0;
        image.onload = function () {
            image.classList.remove('poster-error');
            image.classList.add('poster-ready');
        };
        image.onerror = function () {
            if (++index < options.length) image.src = options[index];
            else {
                image.classList.remove('poster-ready');
                image.classList.add('poster-error');
                image.onerror = null;
            }
        };
        image.decoding = 'async';
        image.src = options[0];
    }
    window.KazeArtwork = {width:width, load:load, sources:sources};
})();
