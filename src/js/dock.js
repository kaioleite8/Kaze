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

    window.KazeDock = {read:read, save:save, firstVisible:firstVisible, step:step};
})();
