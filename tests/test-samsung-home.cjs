const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function verifyHome() {
    const ids = ['unavailable', 'accepted', 'home'];
    const launches = [], timers = new Map(), listeners = new Map();
    let serial = 0;
    const events = {
        addEventListener(type, callback) { listeners.set(type,callback); },
        removeEventListener(type, callback) {
            if (listeners.get(type) === callback) listeners.delete(type);
        }
    };
    const ctx = {
        ...events, document:{...events,hidden:false},
        LAUNCHER_CONFIG:{samsungHome:ids},
        localStorage:{getItem:()=>null},
        setTimeout(callback) { timers.set(++serial,callback); return serial; },
        clearTimeout(id) { timers.delete(id); },
        tizen:{application:{launch(id,ok,fail) {
            launches.push(id);
            if (id==='unavailable') fail(Error('Unavailable')); else ok();
        }}}
    };
    ctx.window=ctx;
    const src=fs.readFileSync(path.join(__dirname,'../src/js/platform.js'),'utf8');
    vm.runInNewContext(src,ctx);
    const pending=ctx.Platform.openSamsungHome();
    assert.equal(ctx.Platform.openSamsungHome(),pending);
    await new Promise(setImmediate);
    assert.deepEqual(launches,['unavailable','accepted']);
    assert.equal(timers.size,1);
    Array.from(timers.values())[0]();
    assert.deepEqual(launches,ids);
    ctx.document.hidden=true;
    listeners.get('visibilitychange')();
    await pending;
    assert.equal(timers.size,0);
    assert.equal(listeners.size,0);

    ctx.document.hidden=false;
    ctx.tizen.application.launch=(id,ok,fail)=>fail(Error('Permission denied'));
    await assert.rejects(ctx.Platform.openSamsungHome(), /botão Home/);
    assert.equal(timers.size,0);
    assert.equal(listeners.size,0);
    console.log('PASS: Samsung Home tries configured IDs, stops on focus transfer, debounces and handles firmware refusal.');
}
verifyHome().catch(error=>{console.error(error);process.exitCode=1;});
