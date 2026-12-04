/* Kaze sem acesso administrativo.
 * O Vetro pode responder por HTTP com o agente root desconectado (ex.: firmware 1722.1). Nesse estado cada comando
 * /exec falha, e alguns fluxos esperavam essa falha antes de agir: o TizenTube nem abria. Este módulo pergunta ao
 * Vetro, uma vez e de forma leve (GET /exec -> {connected}), se o agente está ativo e, quando não está:
 *   - recusa na hora os comandos que dependem de root, com uma explicação simples (sem repetir tentativas);
 *   - deixa abrir TizenTube e vídeos pelo caminho público do Tizen (ensureTizenTube/playTizenVideo viram no-op);
 *   - mantém o conteúdo salvo das fileiras (as fileiras só trocam o cache em caso de sucesso).
 * Nada aqui executa comandos, altera o Vetro ou tenta recuperar o root. Reavalia a cada 5 min e ao voltar ao launcher.
 */
(function () {
    'use strict';
    var V = window.Vetro;
    if (!V || window.MOCK && window.MOCK.vetro) return;
    var CC = (window.LAUNCHER_CONFIG || {}).controlCenter || {}, PORT = CC.vetroPort || 8099;
    var HOSTS = ['127.0.0.1'].concat(CC.vetroHost ? [CC.vetroHost] : []);
    var KEY = 'kaze.root.v1', RECHECK = 5 * 60 * 1000;
    var state = { known: false, root: false, http: false, at: 0 };
    try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved && typeof saved.root === 'boolean') { state = saved; state.known = true; } } catch (e) { /* sem cache */ }

    var SOFT = { ensureTizenTube: 1, playTizenVideo: 1 };              // sem root: segue pelo caminho público
    var KEEP = { probe: 1, mode: 1, adapter: 1, trace: 1, setBackend: 1 };                       // tratados à parte
    var MSG = 'Indisponível sem acesso administrativo ao Vetro. O launcher segue com o conteúdo salvo.';

    function noRoot() { var e = new Error(MSG); e.code = 'no-root'; return e; }
    function blocked() { return state.known && !state.root; }

    function ask(host) {
        return new Promise(function (ok, no) {
            var x = new XMLHttpRequest(), done = false;
            x.open('GET', 'http://' + host + ':' + PORT + '/exec?t=' + Date.now());
            x.timeout = 2500;
            x.onload = function () {
                if (done) return; done = true;
                if (x.status === 401 || x.status === 403) return ok({ http: true, root: false, pairing: true });
                if (x.status !== 200) return no(new Error('status'));
                try { var j = JSON.parse(x.responseText || '{}'); ok({ http: true, root: j.connected === true }); }
                catch (e) { ok({ http: true, root: false }); }
            };
            x.onerror = x.ontimeout = function () { if (!done) { done = true; no(new Error('down')); } };
            try { x.send(); } catch (e) { no(e); }
        });
    }
    var checking = null;
    function check() {
        if (checking) return checking;
        var i = 0;
        function next() {
            if (i >= HOSTS.length) return Promise.resolve({ http: false, root: false });
            return ask(HOSTS[i++]).catch(next);
        }
        checking = next().then(function (r) {
            state = { known: true, root: r.root, http: r.http, pairing: !!r.pairing, at: Date.now() };
            try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* silencioso */ }
            checking = null;
            return state;
        });
        return checking;
    }

    function guarded(target, name) {
        var original = target[name];
        return function () {
            var args = arguments;
            function run() {
                if (!state.root) return SOFT[name] ? Promise.resolve() : Promise.reject(noRoot());
                return original.apply(target, args);
            }
            return state.known ? run() : check().then(run);
        };
    }
    Object.keys(V).forEach(function (name) {
        if (typeof V[name] === 'function' && !KEEP[name]) V[name] = guarded(V, name);
    });
    if (V.adapter) {
        // Descriptions and cached values are synchronous inputs to the settings UI.
        ['read', 'act'].forEach(function (name) {
            if (typeof V.adapter[name] === 'function') V.adapter[name] = guarded(V.adapter, name);
        });
    }
    var origProbe = V.probe, origMode = V.mode;
    V.probe = function () {
        var args = arguments;
        var recent = state.known && Date.now() >= state.at && Date.now() - state.at < RECHECK;
        var status = checking || (recent ? Promise.resolve(state) : check());
        return status.then(function (s) { return s.root ? origProbe.apply(V, args) : 'no-root'; });
    };
    V.mode = function () { return blocked() ? 'no-root' : origMode.apply(V, arguments); };

    window.KazeRoot = {
        check: check,
        available: function () { return !blocked(); },
        state: function () { return { known: state.known, root: state.root, http: state.http, at: state.at }; },
        summary: function () {
            if (!state.known) return 'Verificando…';
            if (state.root) return 'Conectado com acesso administrativo';
            if (state.pairing) return 'Vetro requer autorização para consultar o estado';
            return state.http ? 'Vetro aberto, sem acesso administrativo' : 'Vetro não respondeu';
        },
        unavailable: 'Sem acesso administrativo: fileiras do Nuvio e do Spotify, recomendações da TV, memória livre, ' +
            'controles da TV, backup via Vetro e fechamento de apps ficam com o último conteúdo salvo ou indisponíveis. ' +
            'Abrir apps, TizenTube, vídeos, Aerial e o restante continuam normais.'
    };
    check();
    setInterval(function () { if (!document.hidden && blocked()) check(); }, RECHECK);
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden && Date.now() - state.at > 60000) check();
    });
})();
