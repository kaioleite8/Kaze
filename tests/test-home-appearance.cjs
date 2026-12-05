const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const values = new Map([['nimbo.theme.v1', JSON.stringify({accent:'#83B8FF',surface:'#171426'})]]);
let pixels = [0, 0, 0, 0];
let samples = 0;
const ctx = {
    localStorage: {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value)
    },
    document: {
        getElementById: () => null,
        createElement: () => ({
            getContext: () => ({
                drawImage() {},
                fillRect() {},
                getImageData: () => { samples++; return {data:pixels}; }
            }),
            toDataURL() { return 'data:rendered/' + this.width + 'x' + this.height; }
        })
    }
};
ctx.window = ctx;
for (const name of ['artwork', 'dock', 'luar-theme', 'icons']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', name + '.js'), 'utf8'), ctx);
}
const art = ctx.KazeArtwork;
const item = {bd:'/wide.jpg',art:'https://example.org/tall.jpg'};
const wide = 'https://image.tmdb.org/t/p/w780/wide.jpg';
const local = 'img/posters/cached.jpg';
ctx.SETTLE_POSTER_MAP = {'tall.jpg':local};
assert.deepEqual(Array.from(art.sources(item, false)), [wide, local, item.art]);
assert.deepEqual(Array.from(art.sources(item, true)), [local]);
assert.deepEqual(Array.from(art.sources({art:'img/old.jpg'}, true)), ['img/old.jpg']);
assert.deepEqual(Array.from(art.sources({}, false)), []);
assert.deepEqual(['compact','normal','large','old'].map(art.width), [272,320,368,320]);
function photo() {
    const classes = new Set();
    return {classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c)}};
}
const image = photo();
art.load(image,item,true);
assert.equal(image.src,local);
art.load(image,item,false);
assert.equal(image.src,wide);
art.load(image,item,true);
assert.equal(image.src,wide);
image.onerror();
assert.equal(image.src,local);
image.onerror();
assert.equal(image.src,item.art);
image.onload();
assert.ok(image.classList.contains('poster-ready'));
art.load(image,item,false);
assert.equal(image.src,item.art);

// A failed local prefetch should be retried with the remote fallbacks when it becomes visible.
ctx.SETTLE_POSTER_MAP['wide.jpg'] = local;
const second = photo();
art.load(second,item,true);
second.onerror();
assert.ok(second.classList.contains('poster-error'));
art.load(second,item,false);
second.onerror();
assert.equal(second.src,wide);

const tile = {style:{setProperty(key,value) { assert.equal(key,'--app-focus'); this.color=value; }}};
function color(id,image) {
    ctx.KazeDock.tint(tile, {id},image);
    return tile.style.color;
}
assert.equal(color('Nuvio.Legacy'),'#43D9ED');
assert.equal(color('Spotify'),'#57D58A');
pixels = [240,10,10,255,128,128,128,255,255,255,0,8];
const red = color('custom-red',{});
const before = samples;
assert.equal(color('custom-red',{}),red);
assert.equal(samples,before);
pixels = [10,10,240,255];
assert.notEqual(color('custom-blue',{}),red);
pixels = [180,180,180,255];
assert.equal(color('monochrome',{}),'#E3E5E6');
assert.equal(ctx.NimboTheme.preferences().surface,'#191C1F');
assert.equal(ctx.NimboTheme.preferences().accent,'#83B8FF');
const writeSetting=ctx.localStorage.setItem;
ctx.localStorage.setItem=()=>{throw Error('quota');};
assert.throws(()=>ctx.NimboTheme.update({accent:'#FF97BC'}),/quota/);
assert.equal(ctx.NimboTheme.preferences().accent,'#83B8FF');
ctx.localStorage.setItem=writeSetting;
ctx.NimboTheme.update({accent:'#FF97BC'});
ctx.NimboTheme.load();
assert.equal(ctx.NimboTheme.preferences().accent,'#FF97BC');

function thumbnail(id,width,height) {
    ctx.Image = class {
        set src(url) { this.naturalWidth=width; this.naturalHeight=height; this.onload(); }
    };
    pixels = [Math.min(240,width),height%255,36,255];
    let received;
    ctx.Icons.get({id,icon:id+'.png'}, url=>{received=url;});
    return received;
}
assert.equal(thumbnail('banner',1280,720),'data:rendered/320x180');
assert.equal(thumbnail('compact',120,120),'data:rendered/120x120');
assert.equal(thumbnail('square',512,512),'data:rendered/180x180');
const original = {p:'old.png',d:'data:cached',sig:'old-signature',bg:null};
values.set('settle.ic.old',JSON.stringify(original));
ctx.Image = class { set src(url) { this.onerror(); } };
let recovered;
ctx.Icons.get({id:'old',icon:'old.png'},url=>{recovered=url;});
assert.equal(recovered,original.d);
console.log('PASS: landscape sources, cached fallbacks, app colours, neutral panel migration and native icon proportions.');
