const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(name, context) {
    const filename = path.join(__dirname, '../src/js', name + '.js');
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), context, {filename});
}

(async function () {
    const saved = new Map();
    let failOn, reloads = 0, requests = 0, authorized = false, httpStatus = 200;
    const context = {
        localStorage: {
            getItem: key => saved.get(key) ?? null,
            setItem(key, raw) {
                if (key === failOn) {
                    failOn = undefined;
                    throw Error('QuotaExceededError');
                }
                saved.set(key, raw);
            },
            removeItem: key => saved.delete(key)
        },
        document: {addEventListener() {}}, setInterval() {},
        location: {reload() {reloads++;}}, LAUNCHER_CONFIG: {controlCenter: {}},
        XMLHttpRequest: class {
            open(method) { assert.equal(method, 'GET'); }
            send() {
                requests++;
                if (!httpStatus) return this.onerror();
                this.status = httpStatus;
                this.responseText = JSON.stringify({connected:authorized});
                this.onload();
            }
        },
        LuarRows: {checkpoint() {saved.set('luar.undo.v1', '[]');}}
    };
    context.window = context;
    load('vetro', context);
    load('no-root', context);
    const {Vetro, KazeRoot} = context;
    await Promise.all([KazeRoot.check(), assert.rejects(Vetro.memAvailable(), {code:'no-root'})]);
    assert.equal(KazeRoot.available(), false);
    const before = requests;
    assert.equal(await Vetro.probe(), 'no-root');
    assert.equal(requests, before);
    assert.ok(Array.isArray(Vetro.trace()));
    assert.ok(Array.isArray(Vetro.adapter.controls()));
    assert.ok(Array.isArray(Vetro.adapter.page('picture')));
    assert.ok(Array.isArray(Vetro.adapter.options('p.mode')));
    assert.equal(typeof Vetro.adapter.cached().then, 'undefined');
    await assert.rejects(Vetro.adapter.act('brightness', 1), {code:'no-root'});
    await Vetro.ensureTizenTube();
    load('launcher-controls', context);
    const controls = context.LauncherControls.compose(Vetro.adapter);
    assert.ok(controls.controls().some(c => c.id === 'settle'));
    assert.ok(controls.page('settle').some(c => c.id === 'layoutBackup'));
    assert.ok((await controls.read()).layoutBackup);
    assert.equal(requests, before);

    load('luar-backup', context);
    const backup = context.LuarBackup;
    saved.set('settle.dock.v1', '["Netflix"]');
    saved.set('settle.dock.secondary.v1', '["Spotify"]');
    saved.set('personal-account', '"private"');
    assert.equal(backup.loadLocal(), null);
    backup.saveLocal();
    saved.set('settle.dock.v1', '["Nuvio"]');
    saved.set('settle.dock.secondary.v1', '["Twitch"]');
    const copy = backup.loadLocal();
    assert.deepEqual(Object.keys(copy.values), ['settle.dock.v1','settle.dock.secondary.v1']);
    failOn = 'kaze.layout-copy.v1';
    assert.throws(() => backup.saveLocal(), /Quota/);
    assert.equal(JSON.stringify(backup.loadLocal()), JSON.stringify(copy));
    const beforeRestore = new Map(saved);
    failOn = 'settle.dock.secondary.v1';
    assert.throws(() => backup.restore(copy), /Quota/);
    assert.deepEqual(saved, beforeRestore);
    assert.equal(reloads, 0);
    saved.set('kaze.dock.v2','[{"id":"New"}]');
    assert.ok(backup.snapshot().values['kaze.dock.v2']);
    saved.set('kaze.source-names.v1','{"HDMI:2":"PC"}');
    backup.saveLocal();
    saved.delete('kaze.source-names.v1');
    backup.restore(backup.loadLocal());
    assert.equal(saved.get('kaze.source-names.v1'),'{"HDMI:2":"PC"}');
    backup.restore(copy);
    assert.equal(saved.has('kaze.dock.v2'), false);
    assert.equal(saved.has('kaze.source-names.v1'), false);
    assert.equal(saved.get('settle.dock.v1'), '["Netflix"]');
    assert.equal(saved.get('settle.dock.secondary.v1'), '["Spotify"]');
    assert.equal(saved.get('personal-account'), '"private"');
    assert.equal(reloads, 2);
    assert.equal(requests, before);
    httpStatus = 401;
    await KazeRoot.check();
    assert.match(KazeRoot.summary(), /autorização/);
    httpStatus = 0;
    await KazeRoot.check();
    assert.match(KazeRoot.summary(), /não respondeu/);
    await Vetro.playTizenVideo();
    httpStatus = 200;
    authorized = true;
    await KazeRoot.check();
    assert.equal(KazeRoot.available(), true);
    console.log('PASS: offline controls, cached probe, public launch, local backup and quota rollback.');
})().catch(error => {console.error(error); process.exitCode = 1;});
