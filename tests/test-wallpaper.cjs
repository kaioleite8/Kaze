const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

async function checkPlainWallpaper() {
    let wall = 'plain';
    let storageChecks = 0;
    const listeners = {};
    const stage = {getAttribute: () => wall};
    const context = {
        LAUNCHER_CONFIG: {keys:{unsplash:'example'}},
        document: {getElementById: id => id === 'stage' ? stage : {style:{}}},
        addEventListener: (name, callback) => { listeners[name] = callback; },
        get indexedDB() { storageChecks++; return undefined; }
    };
    context.window = context;
    const filename = path.join(__dirname, '../src/js/wallpaper.js');
    vm.runInNewContext(fs.readFileSync(filename,'utf8'), context, {filename});

    listeners.load();
    context.onWake[0]();
    context.onRest[0]();
    await assert.rejects(context.Wallpaper.refreshNow(), /Cor lisa/);
    assert.equal(storageChecks, 0);

    wall = 'photo';
    context.Wallpaper.resume();
    assert.equal(storageChecks, 1);
    console.log('PASS: plain wallpaper skips photo storage at startup and on wake, photo mode resumes.');
}
checkPlainWallpaper().catch(error => { console.error(error); process.exitCode = 1; });
