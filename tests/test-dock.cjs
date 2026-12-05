const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const storage = new Map();
const ctx = {
    localStorage: {
        getItem: key => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, value)
    },
    document: {addEventListener() {}, getElementById() { return null; }}
};
ctx.window = ctx;
function load(name) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', name + '.js'), 'utf8'), ctx);
}
function ids(apps) { return Array.from(apps, app => app.id); }

load('dock');
const dock = ctx.KazeDock;
const app = id => ({id, label:id});
const primary = ['B','A'].map(app);
const secondary = ['B','D','C'].map(app);
const installed = ['A','B','C','D','E'].map(app);
assert.deepEqual(ids(dock.read(primary,secondary,installed,false).apps), ['B','A','D','C','E']);
assert.equal(storage.has('kaze.dock.v2'), false);
assert.deepEqual(ids(dock.read(primary,secondary,installed,true).pins), ['B','A','D','C']);
dock.save([app('D'), app('B')]);
assert.deepEqual(ids(dock.read(primary,secondary,installed,true).apps), ['D','B','A','C','E']);
dock.save([]);
assert.deepEqual(ids(dock.read(primary,secondary,installed,true).pins), []);
// Separate taps and continued key repeats must both stop at each boundary.
for (const length of [0, 1, 3, 20]) {
    let index = 0;
    for (let i=0; i<length+4; i++) index=dock.step(index,1,length);
    assert.equal(index,Math.max(0,length-1));
    for (let i=0; i<length+4; i++) index=dock.step(index,-1,length);
    assert.equal(index,0);
}
for (const count of [5,6,8,10]) {
    for (const total of [3,8,18,64]) {
        let first = 0;
        for (const index of [...Array(total).keys(), ...Array.from({length:total}, (_,n) => total-1-n)]) {
            first = dock.firstVisible(index,first,total,count);
            assert.ok(first <= index && index < first+count);
            assert.ok(first >= 0 && first <= Math.max(0,total-count));
        }
    }
}

ctx.tizen = {application:{launch(id,success,failure) {
    if (id==='E') failure(Error('Unavailable')); else success();
}}};
load('platform');
ctx.Platform.launch('B');
ctx.Platform.launch('E');
assert.deepEqual(Object.keys(ctx.Platform.launchHistory()), ['B']);
storage.set('settle.interface.v1', '{"category":"recent"}');
load('interface-upgrade');
assert.deepEqual(ids(ctx.HomeEnhancements.filterApps(installed,primary)), ['B']);
storage.set('settle.interface.v1', '{"category":"pinned"}');
ctx.HomeEnhancements.reloadPreferences();
assert.deepEqual(ids(ctx.HomeEnhancements.filterApps(installed,primary.concat(secondary))), ['B','A','D','C']);
console.log('PASS: migration, one scrollable order, visible focus, independent pins, recent successful launches.');

async function verifySources() {
    ctx.setTimeout = setTimeout;
    ctx.clearTimeout = clearTimeout;
    const input = {type:'HDMI',number:2};
    ctx.tizen.systeminfo = {getPropertyValue(name,success) {
        assert.equal(name,'VIDEOSOURCE');
        success({connected:[{type:'TV',number:1}],disconnected:[input,{type:'HDMI',number:1}]});
    }};
    let selected;
    ctx.tizen.tvwindow = {
        getSource: () => input,
        setSource(source,success,failure,windowName) {
            assert.equal(windowName,'MAIN'); selected=source; success();
        }
    };
    const entries = await ctx.Platform.sources();
    assert.equal(entries.length,3);
    assert.equal(entries[2].label,'TV ao vivo');
    assert.equal(entries[1].active,true);
    assert.equal(entries[0].on,false);
    assert.equal(entries[1].on,false);
    assert.equal(ctx.Platform.renameSource(entries[1], ' PC '), 'PC (HDMI 2)');
    const renamed = await ctx.Platform.sources();
    assert.equal(renamed[1].label,'PC (HDMI 2)');
    assert.equal(renamed[1].src,input);
    assert.equal(renamed[0].label,entries[0].label);
    assert.throws(() => ctx.Platform.renameSource(renamed[1],'a'.repeat(41)), /40/);
    assert.equal(ctx.Platform.renameSource(renamed[1], ''), 'HDMI 2');
    assert.equal((await ctx.Platform.sources())[1].alias,'');
    assert.equal(selected,undefined);
    await ctx.Platform.openSource(entries[1]);
    assert.equal(selected,input);
    ctx.tizen.tvwindow.setSource = (source,success,failure) => failure();
    await assert.rejects(ctx.Platform.openSource(entries[1]), /HDMI 2/);
    console.log('PASS: input names survive enumeration and reset; standby active input, TV viewer and refusals.');
}
verifySources().catch(error => {console.error(error); process.exitCode=1;});
