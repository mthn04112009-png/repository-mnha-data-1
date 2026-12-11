#!/usr/bin/env node
/**
 * Chạy thử các code C++ trong tài liệu "Phân tích và thiết kế thuật toán" (PTTKTK - TICHPX).
 *
 * Mỗi chương trình có thể chạy bằng 3 cách ("backend"), mặc định chạy 2 cách đầu rồi SO KẾT QUẢ:
 *   gpp     g++ thật (-std=c++17)                         → kết quả chuẩn, không cần cài gì ngoài g++
 *   js      trình thông dịch trình duyệt public/js/cppJs.js → đúng cái chạy khi bấm "Chạy" trên web
 *   server  CppSession của services/code/cppRunner.js      → runner phía máy chủ (cần config của repo)
 *
 * Cách dùng:
 *   node examples/ptttk/run_all.js                  # tất cả ví dụ, backend gpp + js, so khớp nhau
 *   node examples/ptttk/run_all.js 01_euclid        # chỉ ví dụ có tên bắt đầu bằng 01_euclid
 *   node examples/ptttk/run_all.js --js             # chỉ trình thông dịch JS (không cần g++)
 *   node examples/ptttk/run_all.js --server         # thêm runner máy chủ
 *   node examples/ptttk/run_all.js --dir=test/cpp-pdf   # bộ 36 chương trình gốc (nguyên văn PDF)
 *   node examples/ptttk/run_all.js -j 8             # chạy song song 8 chương trình (mặc định = số nhân CPU)
 *   node examples/ptttk/run_all.js --update         # ghi lại <tên>.out từ kết quả g++
 *   node examples/ptttk/run_all.js --show           # in luôn output của từng chương trình
 *
 * Quy ước thư mục: <tên>.cpp là mã nguồn; <tên>.in là input (thêm <tên>.2.in, <tên>.3.in … là ví dụ khác);
 * <tên>.out là kết quả chuẩn (nếu không có g++ thì dùng file này để so).
 *
 * Tối ưu so với bản chạy tuần tự cũ:
 *   - g++ chỉ biên dịch MỘT lần cho mỗi chương trình (đệm theo hash nội dung), mọi input dùng lại file chạy;
 *   - nhiều chương trình chạy song song (pool theo số nhân CPU), mỗi chương trình có giới hạn thời gian riêng;
 *   - input đưa thẳng vào stdin (không phải dò trạng thái phiên mỗi 30 ms như trước).
 * Trên web MNHA: vào /code/cpp, dán code, dán input vào ô nhập, bấm Chạy.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (name) => { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.slice(name.length + 3) : null; };
const jIdx = args.indexOf('-j');
const JOBS = Math.max(1, jIdx >= 0 ? parseInt(args[jIdx + 1], 10) || 1 : os.cpus().length);
const DIR = path.resolve(ROOT, opt('dir') || path.join('examples', 'ptttk'));
const TIME_LIMIT = 15000;
const filters = args.filter((a, i) => !a.startsWith('-') && !(jIdx >= 0 && i === jIdx + 1));

const wantJs = flag('--js') || (!flag('--gpp') && !flag('--server')) || flag('--all');
const wantGpp = flag('--gpp') || (!flag('--js') && !flag('--server')) || flag('--all') || flag('--update');
const wantServer = flag('--server') || flag('--all');
const haveGpp = spawnSync('g++', ['--version']).status === 0;

// ---------- liệt kê chương trình + các input ----------
function listPrograms() {
    const all = fs.readdirSync(DIR);
    return all.filter((f) => f.endsWith('.cpp')).map((f) => f.slice(0, -4)).sort()
        .filter((b) => !filters.length || filters.some((x) => b.startsWith(x)))
        .map((b) => {
            const ins = all.filter((f) => f === b + '.in' || (f.startsWith(b + '.') && /^\.\d+\.in$/.test(f.slice(b.length)))).sort();
            return { base: b, code: fs.readFileSync(path.join(DIR, b + '.cpp'), 'utf8'), cases: (ins.length ? ins : [null]).map((f) => ({ name: f ? f.slice(0, -3) : b, input: f ? fs.readFileSync(path.join(DIR, f), 'utf8') : '', want: f && fs.existsSync(path.join(DIR, f.slice(0, -3) + '.out')) ? fs.readFileSync(path.join(DIR, f.slice(0, -3) + '.out'), 'utf8') : null })) };
        });
}

// ---------- backend: g++ thật (biên dịch 1 lần, đệm theo hash) ----------
const CACHE = path.join(os.tmpdir(), 'mnha-ptttk-gpp');
const compiled = new Map();
function compileGpp(prog) {
    if (compiled.has(prog.base)) return compiled.get(prog.base);
    const p = new Promise((resolve) => {
        fs.mkdirSync(CACHE, { recursive: true });
        const h = crypto.createHash('sha1').update(prog.code).digest('hex').slice(0, 12);
        const exe = path.join(CACHE, h), src = exe + '.cpp';
        if (fs.existsSync(exe)) return resolve({ ok: true, exe });
        fs.writeFileSync(src, prog.code);
        const c = spawn('g++', ['-std=c++17', '-w', '-O1', '-o', exe, src]);
        let err = '';
        c.stderr.on('data', (d) => { err += d; });
        c.on('close', (code) => resolve(code === 0 ? { ok: true, exe } : { ok: false, err }));
    });
    compiled.set(prog.base, p);
    return p;
}
async function runGpp(prog, c) {
    const t0 = Date.now();
    const cm = await compileGpp(prog);
    if (!cm.ok) return { out: '', ok: false, ms: Date.now() - t0, note: 'g++ lỗi biên dịch: ' + cm.err.split('\n')[0] };
    return new Promise((resolve) => {
        const pr = spawn(cm.exe, []);
        let out = '';
        const timer = setTimeout(() => { pr.kill('SIGKILL'); resolve({ out, ok: false, ms: Date.now() - t0, note: 'quá thời gian' }); }, TIME_LIMIT);
        pr.stdout.on('data', (d) => { out += d; });
        pr.stdin.on('error', () => { });
        pr.stdin.end(c.input);
        pr.on('close', (code) => { clearTimeout(timer); resolve({ out, ok: code === 0, ms: Date.now() - t0, note: code === 0 ? '' : 'exit ' + code }); });
    });
}

// ---------- backend: trình thông dịch JS của trình duyệt ----------
let cppJs = null;
function runJs(prog, c) {
    cppJs = cppJs || require(path.join(ROOT, 'public', 'js', 'cppJs.js'));
    return new Promise((resolve) => {
        let out = '';
        const t0 = Date.now();
        const h = cppJs.start({ code: prog.code, files: [], onOut: (s) => { out += s; }, onStatus() { }, onCompiled() { } });
        if (c.input) setTimeout(() => h.send(c.input), 0);
        const timer = setTimeout(() => { try { h.stop(); } catch (e) { } resolve({ out, ok: false, ms: Date.now() - t0, note: 'quá thời gian' }); }, TIME_LIMIT);
        h.done.then((r) => {
            clearTimeout(timer);
            const ok = r.status === 'finished' && !(r.exitCode || 0);
            resolve({ out, ok, ms: Date.now() - t0, note: ok ? '' : (r.status + (r.error ? ': ' + String(r.error).split('\n')[0] : '')) });
        });
    });
}

// ---------- backend: runner máy chủ (CppSession) ----------
function runServer(prog, c) {
    const { CppSession } = require(path.join(ROOT, 'services', 'code', 'cppRunner'));
    return new Promise((resolve) => {
        const sess = new CppSession({ code: prog.code });
        let done = false;
        const fin = (v) => { if (!done) { done = true; resolve(v); } };
        sess.onFinish(() => {
            const r = sess.result();
            fin({ out: r.console || '', ok: r.compile.ok && r.exitCode === 0, ms: r.durationMs, note: r.compile.ok ? (r.exitCode ? 'exit ' + r.exitCode : '') : 'lỗi biên dịch' });
        });
        sess.start();
        const iv = setInterval(() => {
            if (sess.status === 'running' && sess.proc && sess.proc.stdin) { clearInterval(iv); if (c.input) sess.proc.stdin.write(c.input); sess.proc.stdin.end(); }
            if (sess.status === 'finished') clearInterval(iv);
        }, 10);
        setTimeout(() => { clearInterval(iv); if (!done) { try { sess.kill && sess.kill(); } catch (e) { } fin({ out: '', ok: false, ms: TIME_LIMIT, note: 'quá thời gian' }); } }, TIME_LIMIT);
    });
}

// ---------- chạy 1 chương trình (mọi input, mọi backend) ----------
async function runProgram(prog) {
    const rows = [];
    for (const c of prog.cases) {
        const r = { name: c.name, res: {} };
        if (wantGpp && haveGpp) r.res.gpp = await runGpp(prog, c);
        if (wantJs) r.res.js = await runJs(prog, c);
        if (wantServer) r.res.server = await runServer(prog, c);
        // kết quả chuẩn: g++ vừa chạy → nếu không thì file .out
        r.want = r.res.gpp && r.res.gpp.ok ? r.res.gpp.out : c.want;
        if (flag('--update') && r.res.gpp && r.res.gpp.ok) fs.writeFileSync(path.join(DIR, c.name + '.out'), r.res.gpp.out);
        rows.push(r);
    }
    return { prog, rows };
}

async function pool(items, n, fn) {
    const out = new Array(items.length);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
        while (next < items.length) { const i = next++; out[i] = await fn(items[i]); }
    }));
    return out;
}

(async () => {
    if (!fs.existsSync(DIR)) { console.error('Không thấy thư mục ' + DIR); process.exit(2); }
    const progs = listPrograms();
    if (!progs.length) { console.error('Không có chương trình nào khớp.'); process.exit(2); }
    const backends = [wantGpp && haveGpp ? 'gpp' : null, wantJs ? 'js' : null, wantServer ? 'server' : null].filter(Boolean);
    if (wantGpp && !haveGpp) console.log('(không có g++ → so với file .out)');
    console.log('Chạy ' + progs.length + ' chương trình C++ từ ' + path.relative(ROOT, DIR) + ' | backend: ' + backends.join(' + ') + ' | song song: ' + JOBS + '\n');
    const t0 = Date.now();
    const results = await pool(progs, JOBS, runProgram);
    let ok = 0, fail = 0;
    for (const { prog, rows } of results) {
        for (const r of rows) {
            const bad = [];
            for (const b of backends) {
                const x = r.res[b];
                if (!x) continue;
                if (!x.ok) bad.push(b + ' (' + x.note + ')');
                else if (r.want !== null && x.out !== r.want) bad.push(b + ' (khác kết quả chuẩn)');
            }
            if (!bad.length && r.want === null) bad.push('không có kết quả chuẩn (.out / g++)');
            const good = !bad.length;
            good ? ok++ : fail++;
            const times = backends.map((b) => r.res[b] ? b + ' ' + r.res[b].ms + 'ms' : '').filter(Boolean).join(' | ');
            console.log((good ? 'OK   ' : 'LỖI ') + r.name.padEnd(36) + times + (good ? '' : '   ← ' + bad.join(', ')));
            if (!good || flag('--show')) {
                const shown = (r.res[backends[backends.length - 1]] || {}).out || '';
                if (!good && r.want !== null) console.log('     muốn: ' + JSON.stringify(r.want.slice(0, 160)) + '\n     được: ' + JSON.stringify(shown.slice(0, 160)));
                else if (flag('--show')) console.log('     ' + JSON.stringify(shown.slice(0, 200)));
            }
        }
    }
    console.log('\n===== Tổng kết: OK ' + ok + ' | Lỗi ' + fail + ' | ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s =====');
    process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
