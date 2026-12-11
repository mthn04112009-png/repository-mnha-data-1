// node test/cpp-pdf.js — chạy MỌI chương trình C++ trong tài liệu "Phân tích và thiết kế thuật toán" (test/cpp-pdf/*.cpp)
// bằng trình thông dịch trình duyệt (public/js/cppJs.js) và so với kết quả của g++ thật (file .out cùng tên với .in).
//   <tên>.cpp   mã nguồn (chép từ PDF, chỉ sửa chỗ PDF làm dính dòng)
//   <tên>.in    input (có thể có thêm <tên>.2.in, <tên>.3.in … = ví dụ khác)   <tên>.out  kết quả g++ (-std=c++17)
// Muốn sinh lại .out bằng g++: node test/cpp-pdf.js --regen   (cần g++ trên máy)
// Muốn chạy 1 chương trình:    node test/cpp-pdf.js 17
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const C = require('../public/js/cppJs.js');

const dir = path.join(__dirname, 'cpp-pdf');
const argv = process.argv.slice(2);
const regen = argv.includes('--regen');
const only = argv.filter((a) => !a.startsWith('--'));

function run(code, input) {
    return new Promise((resolve) => {
        let out = '';
        const t0 = Date.now();
        const h = C.start({ code, files: [], onOut: (s) => { out += s; }, onStatus() { }, onCompiled() { } });
        if (input) setTimeout(() => h.send(input), 5);
        const timer = setTimeout(() => { try { h.stop(); } catch (e) { } resolve({ out, r: { status: 'HANG' }, ms: Date.now() - t0 }); }, 20000);
        h.done.then((r) => { clearTimeout(timer); resolve({ out, r, ms: Date.now() - t0 }); });
    });
}

(async () => {
    const progs = fs.readdirSync(dir).filter((f) => f.endsWith('.cpp')).sort().map((f) => f.slice(0, -4))
        .filter((b) => !only.length || only.some((o) => b.startsWith(o)));
    let pass = 0, fail = 0; const bad = [];
    for (const b of progs) {
        const code = fs.readFileSync(path.join(dir, b + '.cpp'), 'utf8');
        const ins = fs.readdirSync(dir).filter((f) => f === b + '.in' || (f.startsWith(b + '.') && /^\.\d+\.in$/.test(f.slice(b.length)))).sort();
        let exe = null;
        if (regen) {
            exe = path.join(require('os').tmpdir(), 'cpppdf_' + b);
            const c = spawnSync('g++', ['-std=c++17', '-w', '-O1', '-o', exe, path.join(dir, b + '.cpp')], { encoding: 'utf8' });
            if (c.status !== 0) { console.log('g++ lỗi ' + b + '\n' + c.stderr); process.exit(2); }
        }
        for (const inF of ins) {
            const base = inF.slice(0, -3);
            const input = fs.readFileSync(path.join(dir, inF), 'utf8');
            if (regen) {
                const g = spawnSync(exe, [], { input, encoding: 'utf8', timeout: 20000 });
                fs.writeFileSync(path.join(dir, base + '.out'), g.stdout);
            }
            const want = fs.readFileSync(path.join(dir, base + '.out'), 'utf8');
            const { out, r, ms } = await run(code, input);
            const ok = out === want && r.status === 'finished' && (r.exitCode || 0) === 0;
            if (ok) pass++; else { fail++; bad.push(base); }
            console.log((ok ? 'OK   ' : 'LỖI ') + base.padEnd(40) + (ms / 1000).toFixed(2) + 's' + (ok ? '' : '\n   status=' + r.status + ' exit=' + r.exitCode + (r.error ? ' error=' + String(r.error).split('\n')[0] : '') + '\n   muốn: ' + JSON.stringify(want.slice(0, 120)) + '\n   được: ' + JSON.stringify(out.slice(0, 120))));
        }
    }
    console.log('\ncpp-pdf: ' + pass + ' đạt, ' + fail + ' lỗi' + (bad.length ? ' → ' + bad.join(', ') : ''));
    process.exit(fail ? 1 : 0);
})();
