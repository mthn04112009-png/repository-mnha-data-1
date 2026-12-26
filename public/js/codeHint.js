// public/js/codeHint.js — GỢI Ý CODE (kiểu NetBeans / VS Code) cho trình soạn <textarea> và CodeMirror (R).
// Mặc định TẮT; bấm nút "Gợi ý code" để bật (không nhớ giữa các lần mở trang). KHÔNG dùng cho emu8086.
// Phần suggest(lang, text, pos, opts) là HÀM THUẦN (test bằng node: test/code-hint.js). Dữ liệu thư viện ở codeHintData.js.
(function (root) {
    'use strict';
    var D = typeof module !== 'undefined' && module.exports ? require('./codeHintData.js') : root.CodeHintData;
    var MAX = 200, LIMIT_SRC = 600 * 1024;

    // ---------- tiện ích ----------
    function item(label, detail, insert, kind, back) { return { label: label, detail: detail || '', insert: insert, kind: kind || 'v', back: back || 0 }; }
    // "name(params):ret" → mục gợi ý; hàm chèn "name()" và đặt con trỏ trong ngoặc nếu có tham số
    function member(sig) {
        var m = /^([^(:]+)(\(([\s\S]*?)\))?(?::(.*))?$/.exec(sig), name = m[1], isFn = m[2] !== undefined;
        return item(isFn ? name + '(' + m[3] + ')' : name, m[4] || '', isFn ? name + '()' : name, isFn ? 'm' : 'f', isFn && m[3] ? 1 : 0);
    }
    function words(s, detail, kind) { return s.split(' ').map(function (w) { return item(w, detail, w, kind); }); }
    function nameOf(it) { return it.kind === 's' ? it.label : it.insert.replace(/\(\)$/, ''); }

    // Thay chú thích và nội dung chuỗi bằng khoảng trắng (giữ nguyên độ dài, xuống dòng) để phân tích không bị nhiễu
    function strip(text, lang) {
        var re = lang === 'python' || lang === 'r' ? /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(#[^\n]*)/g
            : lang === 'sql' ? /('(?:''|[^'])*'?)|(--[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/g
                : /("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/g;
        return String(text).replace(re, function (all, str, com) {
            if (com !== undefined) return com.replace(/[^\n]/g, ' ');
            var q = str.charAt(0), closed = str.length > 1 && str.charAt(str.length - 1) === q;
            return q + str.slice(1, closed ? -1 : undefined).replace(/[^\n]/g, ' ') + (closed ? q : '');
        });
    }
    function inStringOrComment(text, pos, lang) {
        var head = text.slice(0, pos), mark = '\u0001';
        var s = strip(head + mark, lang);
        return s.charAt(s.length - 1) !== mark;
    }
    function skipBack(s, i) {      // s[i] là ) hoặc ] hoặc > → vị trí ngoặc mở tương ứng
        var close = s.charAt(i), open = close === ')' ? '(' : close === ']' ? '[' : '<', d = 0;
        for (; i >= 0; i--) { var c = s.charAt(i); if (c === close) d++; else if (c === open && --d === 0) return i; }
        return -1;
    }
    // Chuỗi truy cập đứng trước dấu "." : a.b(1).c[0] → [{n:'a'},{n:'b',call:true},{n:'c',idx:1}]
    function chainBefore(s, end) {
        var parts = [], i = end - 1;
        for (;;) {
            while (i >= 0 && /\s/.test(s.charAt(i))) i--;
            var call = false, idx = 0;
            while (i >= 0 && (s.charAt(i) === ')' || s.charAt(i) === ']')) {
                if (s.charAt(i) === ')') call = true; else idx++;
                var o = skipBack(s, i); if (o < 0) return null; i = o - 1;
            }
            if (i >= 0 && s.charAt(i) === '>') { var lt = skipBack(s, i); if (lt >= 0) i = lt - 1; }
            var e = i + 1;
            while (i >= 0 && /[\w$]/.test(s.charAt(i))) i--;
            var n = s.slice(i + 1, e);
            if (!n) {
                if (i >= 0 && (s.charAt(i) === '"' || s.charAt(i) === "'")) { parts.unshift({ n: s.charAt(i), lit: true }); return parts; }
                return null;
            }
            var seg = { n: n, call: call, idx: idx };
            var before = s.slice(Math.max(0, i - 20), i + 1);
            if (/\bnew\s+(?:[\w$]+\.)*$/.test(before)) { seg.isNew = true; parts.unshift(seg); return parts; }
            parts.unshift(seg);
            while (i >= 0 && /\s/.test(s.charAt(i))) i--;
            if (s.charAt(i) === '.') { i--; continue; }
            if (s.charAt(i) === ':' && s.charAt(i - 1) === ':') { i -= 2; continue; }
            return parts;
        }
    }

    // ---------- phân tích mã kiểu Java / C++ ----------
    var NOT_TYPE = /^(return|new|else|throw|case|goto|delete|package|import|using|namespace|extends|implements|class|struct|enum|interface|public|private|protected|static|final|abstract|const|virtual|instanceof|typedef|operator|if|while|for|switch|do)$/;
    var TYPE = '((?:[A-Za-z_$][\\w$]*(?:\\s*(?:\\.|::)\\s*[A-Za-z_$][\\w$]*)*)(?:\\s*<(?:[^<>;(){}=]|<(?:[^<>;(){}=]|<[^<>;(){}=]*>)*>)*>)?(?:\\s*\\[\\s*\\])*)';
    function cleanType(t) { return String(t || '').replace(/\s+/g, '').replace(/^(java\.[a-z.]+\.|std::)/, ''); }
    function blockEnd(s, open) { var d = 0; for (var i = open; i < s.length; i++) { var c = s.charAt(i); if (c === '{') d++; else if (c === '}' && --d === 0) return i; } return s.length; }
    // Lớp/struct + phương thức, thuộc tính
    function classesOf(src, lang) {
        var s = strip(src, lang), out = {}, list = [], m;
        var re = /\b(class|interface|enum|struct|record)\s+([A-Za-z_$][\w$]*)\s*(?:<[^{;]*?>)?([^{;=()]*?(?:\([^)]*\))?[^{;=()]*)\{/g;
        while ((m = re.exec(s))) {
            var open = m.index + m[0].length - 1, end = blockEnd(s, open);
            var sup = /(?:\bextends\s+|:\s*(?:public\s+|protected\s+|private\s+)?)([A-Za-z_]\w*)/.exec(m[3] || '');
            var c = { name: m[2], sup: sup ? sup[1] : null, start: m.index, open: open, end: end, fields: [], methods: [], statics: [] };
            if (m[1] === 'record') {
                var rp = /\(([^)]*)\)/.exec(m[3] || '');
                if (rp) rp[1].split(',').forEach(function (p) { var q = p.trim().split(/\s+/); if (q.length > 1) { var nm = q.pop(); c.methods.push({ name: nm, type: cleanType(q.pop()), params: '' }); c.fields.push({ name: nm, type: '' }); } });
            }
            if (m[1] === 'enum') {
                var head = s.slice(open + 1, end).split(/[;{]/)[0];
                head.split(',').forEach(function (v) { var n = /^\s*([A-Za-z_]\w*)/.exec(v); if (n) c.statics.push({ name: n[1], type: c.name }); });
            }
            list.push(c); out[c.name] = c;
        }
        list.forEach(function (c) {
            var body = s.slice(c.open + 1, c.end).split(''), d = 0, i;
            for (i = 0; i < body.length; i++) {      // chỉ giữ cấp ngoài cùng của thân lớp
                var ch = body[i];
                if (ch === '{') { if (d === 0) body[i] = ';'; else if (ch !== '\n') body[i] = ' '; d++; continue; }
                if (ch === '}') { d--; body[i] = ' '; continue; }
                if (d > 0 && ch !== '\n') body[i] = ' ';
            }
            var top = body.join(''), section = 'public';
            top.split(';').forEach(function (stm) {
                var t = stm.replace(/@[\w.]+(\([^)]*\))?/g, ' '), sec;
                while ((sec = /^\s*(public|private|protected)\s*:(?!:)/.exec(t))) { section = sec[1]; t = t.slice(sec[0].length); }
                var isStatic = /\bstatic\b/.test(t), isPriv = section === 'private' || /\bprivate\b/.test(t);
                t = t.replace(/\b(public|private|protected|static|final|abstract|synchronized|native|transient|volatile|virtual|inline|explicit|constexpr|friend|default|override|const|unsigned)\b/g, ' ').trim();
                if (!t || /^(class|struct|enum|interface|record|using|typedef)\b/.test(t)) return;
                var fn = new RegExp('^(?:<[^>]*>\\s*)?' + TYPE + '[\\s*&]+([A-Za-z_$][\\w$]*)\\s*\\(([\\s\\S]*)\\)').exec(t);
                if (fn && !NOT_TYPE.test(fn[1])) { (isStatic ? c.statics : c.methods).push({ name: fn[2], type: cleanType(fn[1]), params: fn[3].replace(/\s+/g, ' ').trim(), priv: isPriv }); return; }
                var fd = new RegExp('^' + TYPE + '[\\s*&]+([A-Za-z_$][\\w$]*\\s*(?:=[^,]*|\\[[^\\]]*\\])?(?:\\s*,\\s*[*&]?\\s*[A-Za-z_$][\\w$]*\\s*(?:=[^,]*|\\[[^\\]]*\\])?)*)\\s*$').exec(t);
                if (fd && !NOT_TYPE.test(fd[1])) fd[2].split(',').forEach(function (v) {
                    var n = /^[\s*&]*([A-Za-z_$][\w$]*)/.exec(v);
                    if (n) (isStatic ? c.statics : c.fields).push({ name: n[1], type: cleanType(fd[1]) + (/\[/.test(v) ? '[]' : ''), priv: isPriv });
                });
            });
        });
        return out;
    }
    // Biến / tham số đã khai báo trong đoạn mã (khai báo sau cùng thắng)
    function varsOf(s) {
        var out = {}, m, re = new RegExp('(?:^|[;{}(,)\\n:])\\s*(?:(?:final|const|static|private|public|protected|unsigned)\\s+)*' + TYPE + '(?:\\s*[*&]+\\s*|\\s+)([A-Za-z_$][\\w$]*)\\s*(?=(\\[[^\\]]*\\])?\\s*([=;,):({]|$))', 'gm');
        while ((m = re.exec(s))) {
            var type = cleanType(m[1]), name = m[2], after = m[4];
            re.lastIndex = m.index + m[0].length;
            if (NOT_TYPE.test(type) || NOT_TYPE.test(name)) continue;
            if (after === '(' && !/^[A-Z]|</.test(type)) continue;      // "int f(" là hàm
            if (after === '(' && /\)\s*(throws[\w\s,.]*)?\{/.test(s.slice(re.lastIndex, re.lastIndex + 300).split(';')[0])) continue;
            if (type === 'var' || type === 'auto') {
                var init = /^[^=;]*=\s*(?:new\s+([\w.]+(?:<[^;(){}]*>)?)|(")|(\d+\.\d)|(\d))/.exec(s.slice(re.lastIndex, re.lastIndex + 200));
                type = init ? (init[1] ? cleanType(init[1]) : init[2] ? 'String' : init[3] ? 'double' : 'int') : type;
            }
            out[name] = type + (m[3] ? '[]' : '');
            // int a, b, c;
            var more = /^(?:\s*\[[^\]]*\])?(?:\s*=\s*[^,;(){}]+)?((?:\s*,\s*[*&]?\s*[A-Za-z_$][\w$]*(?:\s*\[[^\]]*\])?(?:\s*=\s*[^,;(){}]+)?)+)\s*;/.exec(s.slice(re.lastIndex, re.lastIndex + 300));
            if (more) more[1].split(',').forEach(function (v) { var n = /^\s*[*&]?\s*([A-Za-z_$][\w$]*)/.exec(v); if (n) out[n[1]] = type; });
        }
        return out;
    }

    function parseType(t) {
        t = cleanType(t);
        var arr = 0; while (/\[\]$/.test(t)) { arr++; t = t.slice(0, -2); }
        var m = /^([^<]+)(?:<([\s\S]*)>)?$/.exec(t) || [null, t, ''], args = [], d = 0, cur = '';
        String(m[2] || '').split('').forEach(function (c) { if (c === '<') d++; if (c === '>') d--; if (c === ',' && !d) { args.push(cur); cur = ''; } else cur += c; });
        if (cur) args.push(cur);
        return { base: m[1].replace(/^.*[.:]/, ''), args: args.map(function (a) { return a.replace(/^\?(extends|super)/, ''); }), arr: arr };
    }

    // Ngữ cảnh chung cho Java và C++
    function cxContext(lang, text, pos, others) {
        var s = strip(text, lang), classes = {};
        (others || []).forEach(function (o) { var c = classesOf(o, lang); for (var k in c) classes[k] = c[k]; });
        var mine = classesOf(text, lang), cur = null, k;
        for (k in mine) { classes[k] = mine[k]; if (mine[k].open < pos && pos <= mine[k].end && (!cur || mine[k].open > cur.open)) cur = mine[k]; }
        return { lang: lang, s: s, classes: classes, cur: cur, vars: varsOf(s.slice(0, pos)) };
    }
    function findIn(ctx, cname, name, wantCall, statics) {
        for (var c = ctx.classes[cname], n = 0; c && n < 10; c = ctx.classes[c.sup], n++) {
            var pools = statics ? [c.statics] : wantCall ? [c.methods, c.statics] : [c.fields, c.statics];
            for (var p = 0; p < pools.length; p++) for (var i = 0; i < pools[p].length; i++) if (pools[p][i].name === name && (wantCall === (pools[p][i].params !== undefined))) return pools[p][i];
        }
        return null;
    }
    // Trả về {type, static}
    function resolve(ctx, chain) {
        var lang = ctx.lang, lib = lang === 'java' ? D.java : D.cpp, cur = null;
        for (var i = 0; i < chain.length; i++) {
            var seg = chain[i], n = seg.n, next = null, isStatic = false;
            if (seg.lit) next = n === '"' ? (lang === 'java' ? 'String' : 'string') : 'char';
            else if (seg.isNew) next = i === 0 ? fullNewType(ctx, n) : null;
            else if (!cur) {
                if (n === 'this') { if (!ctx.cur) return null; next = ctx.cur.name; }
                else if (seg.call) {
                    var f = ctx.cur && findIn(ctx, ctx.cur.name, n, true);
                    next = f ? f.type : funcType(ctx, n);
                } else if (ctx.vars[n]) next = ctx.vars[n];
                else {
                    var fl = ctx.cur && findIn(ctx, ctx.cur.name, n, false);
                    if (fl) next = fl.type;
                    else if (ctx.classes[n] || lib.types[n] || lib.statics[n]) { next = n; isStatic = true; }
                    else if (lib.vars && lib.vars[n]) next = lib.vars[n];
                    else return null;
                }
            } else {
                var pt = parseType(cur.type);
                if (pt.arr) { next = n === 'length' ? 'int' : null; }
                else {
                    var um = findIn(ctx, pt.base, n, !!seg.call, cur.static);
                    if (um) next = um.type;
                    else next = libReturn(lib, pt, n, cur.static);
                }
            }
            if (!next) return null;
            for (var k = 0; k < (seg.idx || 0); k++) {
                var t = parseType(next);
                if (t.arr) next = next.replace(/\[\]$/, '');
                else if (/^(vector|array|deque)$/.test(t.base)) next = t.args[0];
                else if (/map$/.test(t.base)) next = t.args[1];
                else if (t.base === 'string') next = 'char';
                else return null;
            }
            cur = { type: next, static: isStatic };
        }
        return cur;
    }
    function fullNewType(ctx, n) { var m = new RegExp('\\bnew\\s+(' + n + '\\s*(?:<[^;(){}]*>)?)\\s*\\(').exec(ctx.s); return m ? cleanType(m[1]) : n; }
    function funcType(ctx, n) { var m = new RegExp('(?:^|[;{}\\n])\\s*(?:static\\s+)?' + TYPE + '[\\s*&]+' + n + '\\s*\\(').exec(ctx.s); return m && !NOT_TYPE.test(m[1]) ? cleanType(m[1]) : null; }
    function generics(ret, pt, lib) {
        var names = lib.generics[pt.base] || ['E'];
        return ret.replace(/\b([EKVT])\b/g, function (all, g) { var i = names.indexOf(g); return i >= 0 && pt.args[i] ? pt.args[i] : 'Object'; });
    }
    function libReturn(lib, pt, name, isStatic) {
        var t = (isStatic ? lib.statics : lib.types)[pt.base]; if (!t) return null;
        for (var i = 0; i < t.length; i++) {
            var m = /^([^(:]+)(\([\s\S]*?\))?(?::(.*))?$/.exec(t[i]);
            if (m[1] === name && m[3]) return generics(m[3], pt, lib);
        }
        return null;
    }
    function userMembers(ctx, cname, statics) {
        var out = [], seen = {};
        for (var c = ctx.classes[cname], n = 0; c && n < 10; c = ctx.classes[c.sup], n++) {
            var own = ctx.cur && ctx.cur.name === c.name;
            (statics ? c.statics : c.methods.concat(c.fields)).forEach(function (f) {
                if (f.name === c.name || (f.priv && !own)) return;
                var isFn = f.params !== undefined, key = f.name + '|' + (isFn ? f.params : '');
                if (seen[key]) return; seen[key] = 1;
                out.push(item(isFn ? f.name + '(' + f.params + ')' : f.name, f.type, isFn ? f.name + '()' : f.name, isFn ? 'm' : 'f', isFn && f.params ? 1 : 0));
            });
        }
        return out;
    }

    function javaMembers(ctx, r) {
        var pt = parseType(r.type), lib = D.java;
        if (pt.arr) return [item('length', 'int', 'length', 'f'), item('clone()', r.type, 'clone()', 'm')];
        var out = userMembers(ctx, pt.base, r.static);
        var list = (r.static ? lib.statics : lib.types)[pt.base];
        if (list) out = out.concat(list.map(function (sig) { return member(generics(sig, pt, lib)); }));
        if (!r.static && ctx.classes[pt.base]) out = out.concat(lib.types.Object.map(member));
        if (r.static && ctx.classes[pt.base]) out.push(item('class', 'Class', 'class', 'k'));
        return out;
    }
    function cppMembers(ctx, r) {
        var pt = parseType(r.type), lib = D.cpp;
        var out = userMembers(ctx, pt.base, r.static);
        var list = lib.types[pt.base];
        if (list && !pt.arr) out = out.concat(list.map(function (sig) { return member(generics(sig, pt, lib)); }));
        return out;
    }

    function cxSuggest(lang, text, pos, start, prefix, opts) {
        var lib = lang === 'java' ? D.java : D.cpp;
        var before = text.slice(Math.max(0, start - 400), start);
        if (lang === 'cpp') {
            var inc = /#\s*include\s*[<"]([\w./]*)$/.exec(text.slice(0, pos).split('\n').pop());
            if (inc) return words(D.cpp.headers, 'header', 'k');
        }
        if (inStringOrComment(text, pos, lang)) return [];
        var ctx = cxContext(lang, text, pos, opts.sources);
        var dot = /(\.|->|::)\s*$/.exec(before);
        if (dot) {
            var at = start - dot[0].length;
            if (lang === 'java' && /^\s*import\s/.test(text.slice(text.lastIndexOf('\n', start) + 1, start))) return words(D.java.imports, 'package', 'k');
            if (dot[1] === '::' && /\bstd\s*$/.test(ctx.s.slice(0, at))) return words(D.cpp.std, 'std', 'k');
            var chain = chainBefore(ctx.s, at);
            if (!chain) return [];
            var r = resolve(ctx, chain);
            if (!r) return null;      // không đoán được kiểu → trả null để attach gợi ý theo từ trong file
            if (dot[1] === '::') r.static = true;
            return lang === 'java' ? javaMembers(ctx, r) : cppMembers(ctx, r);
        }
        var out = [], k;
        for (k in ctx.vars) if (k !== prefix) out.push(item(k, ctx.vars[k], k, 'v'));
        if (ctx.cur) out = out.concat(userMembers(ctx, ctx.cur.name, false), userMembers(ctx, ctx.cur.name, true));
        lib.snippets.forEach(function (sn) { out.push(item(sn[0], sn[1], sn[2], 's', sn[3])); });
        for (k in ctx.classes) out.push(item(k, 'class', k, 'c'));
        Object.keys(lib.types).concat(Object.keys(lib.statics)).forEach(function (t) { if (t !== 'Object' || lang === 'java') out.push(item(t, 'class', t, 'c')); });
        if (lang === 'cpp') {
            var fre = new RegExp('(?:^|\\n)\\s*' + TYPE + '[\\s*&]+([A-Za-z_]\\w*)\\s*\\(([^()]*)\\)\\s*(?=[{;])', 'g'), m;
            while ((m = fre.exec(ctx.s))) if (!NOT_TYPE.test(m[1])) out.push(item(m[2] + '(' + m[3].trim() + ')', m[1], m[2] + '()', 'm', m[3].trim() ? 1 : 0));
            out = out.concat(D.cpp.functions.map(member));
        }
        return out.concat(words(lib.keywords, 'keyword', 'k'));
    }

    // ---------- Python ----------
    function pyContext(text, pos, others) {
        var all = [text].concat(others || []), classes = {}, funcs = [], vars = {}, imports = {};
        all.forEach(function (src) {
            var lines = strip(src, 'python').split('\n'), stack = [];
            lines.forEach(function (l) {
                var ind = /^[ \t]*/.exec(l)[0].length, m;
                if (!l.trim()) return;
                while (stack.length && ind <= stack[stack.length - 1].ind) stack.pop();
                if ((m = /^\s*class\s+(\w+)(?:\((\w+)[^)]*\))?/.exec(l))) { classes[m[1]] = { sup: m[2], methods: [], fields: {} }; stack.push({ ind: ind, cls: m[1] }); return; }
                var top = stack[stack.length - 1];
                if ((m = /^\s*(?:async\s+)?def\s+(\w+)\s*\(([^)]*)\)/.exec(l))) {
                    var ps = m[2].split(',').map(function (x) { return x.trim(); }).filter(Boolean);
                    if (top && top.cls) { if (!/^__/.test(m[1])) classes[top.cls].methods.push({ name: m[1], params: ps.slice(1).join(', ') }); }
                    else funcs.push({ name: m[1], params: ps.join(', ') });
                    stack.push({ ind: ind, def: true, owner: top && top.cls }); return;
                }
                if (top && top.owner && (m = /^\s*self\.(\w+)\s*(?::[^=]*)?=(?!=)/.exec(l))) classes[top.owner].fields[m[1]] = 1;
            });
        });
        var head = strip(text.slice(0, pos), 'python'), m, re = /(?:^|\n)[ \t]*(?:import[ \t]+([\w.]+)(?:[ \t]+as[ \t]+(\w+))?|from[ \t]+([\w.]+)[ \t]+import[ \t]+([^\n#]+))/g;
        while ((m = re.exec(head))) {
            if (m[1]) imports[m[2] || m[1].split('.')[0]] = m[1];
            else m[4].split(',').forEach(function (x) { var n = x.trim().split(/\s+as\s+/); if (/^\w+$/.test(n[n.length - 1])) vars[n[n.length - 1]] = ''; });
        }
        var raw = text.slice(0, pos);
        var as = /(?:^|\n)[ \t]*(\w+(?:[ \t]*,[ \t]*\w+)*)[ \t]*(?::[ \t]*([\w\[\]]+))?[ \t]*=(?!=)[ \t]*([^\n]*)/g;
        while ((m = as.exec(raw))) m[1].split(',').forEach(function (n) { vars[n.trim()] = m[2] || pyType(m[3], classes) || vars[n.trim()] || ''; });
        var fr = /(?:^|\n)[ \t]*for[ \t]+(\w+(?:[ \t]*,[ \t]*\w+)*)[ \t]+in\b/g;
        while ((m = fr.exec(head))) m[1].split(',').forEach(function (n) { if (vars[n.trim()] === undefined) vars[n.trim()] = ''; });
        var df = /def\s+\w+\s*\(([^)]*)\)/g;
        while ((m = df.exec(head))) m[1].split(',').forEach(function (p) { var q = /^\s*\*{0,2}(\w+)(?:\s*:\s*(\w+))?/.exec(p); if (q && q[1] !== 'self') vars[q[1]] = q[2] || vars[q[1]] || ''; });
        var cur = null, lines2 = head.split('\n'), ind = /^[ \t]*/.exec(lines2[lines2.length - 1])[0].length;
        for (var i = lines2.length - 1; i >= 0; i--) {
            var c = /^([ \t]*)class\s+(\w+)/.exec(lines2[i]);
            if (c && c[1].length < ind) { cur = c[2]; break; }
        }
        return { classes: classes, funcs: funcs, vars: vars, imports: imports, cur: cur };
    }
    function pyType(rhs, classes) {
        rhs = String(rhs).trim();
        if (/^[fbru]?["']/i.test(rhs) || /^(str|input)\s*\(.*\)$/.test(rhs)) return /\.split\(/.test(rhs) ? 'list' : 'str';
        if (/\.split\([^)]*\)$/.test(rhs) || /^(\[|list\s*\(|sorted\s*\()/.test(rhs)) return 'list';
        if (/^\{\s*(\}|[^}]*:)/.test(rhs) || /^dict\s*\(/.test(rhs)) return 'dict';
        if (/^\{/.test(rhs) || /^set\s*\(/.test(rhs)) return 'set';
        if (/^\(/.test(rhs) && /,/.test(rhs)) return 'tuple';
        var m = /^(\w+)\s*\(/.exec(rhs);
        return m && classes[m[1]] ? m[1] : '';
    }
    function pySuggest(text, pos, start, prefix, opts) {
        var line = text.slice(text.lastIndexOf('\n', start - 1) + 1, start);
        if (inStringOrComment(text, pos, 'python')) return [];
        if (/^\s*(import|from)\s+$/.test(line)) return words(Object.keys(D.python.modules).join(' '), 'module', 'c');
        var ctx = pyContext(text, pos, opts.sources), out = [], k;
        function cls(name, isStatic) {
            var r = [];
            for (var c = ctx.classes[name], n = 0; c && n < 10; c = ctx.classes[c.sup], n++) {
                c.methods.forEach(function (f) { r.push(item(f.name + '(' + f.params + ')', 'method', f.name + '()', 'm', f.params ? 1 : 0)); });
                if (!isStatic) Object.keys(c.fields).forEach(function (f) { r.push(item(f, 'thuộc tính', f, 'f')); });
            }
            return r;
        }
        if (/\.\s*$/.test(line)) {
            var s = strip(text, 'python'), chain = chainBefore(s, start - /\.\s*$/.exec(line)[0].length);
            if (!chain) return [];
            var t = null, seg = chain[chain.length - 1];
            if (seg.lit) t = 'str';
            else if (chain.length === 1) {
                if (seg.n === 'self') t = ctx.cur;
                else if (ctx.imports[seg.n] && D.python.modules[ctx.imports[seg.n]]) return D.python.modules[ctx.imports[seg.n]].map(member);
                else if (ctx.classes[seg.n]) return cls(seg.n, !seg.call);
                else if (seg.call) t = D.python.returns[seg.n];
                else t = ctx.vars[seg.n];
            } else if (seg.call) t = D.python.returns[seg.n];
            else if (chain.length === 2 && chain[0].n === 'self' && ctx.cur) t = pyType((new RegExp('self\\.' + seg.n + '\\s*=\\s*([^\\n]*)').exec(text) || [])[1], ctx.classes);
            if (t && ctx.classes[t]) return cls(t);
            if (t && D.python.types[t]) return D.python.types[t].map(member);
            return null;
        }
        for (k in ctx.vars) if (k !== prefix) out.push(item(k, ctx.vars[k], k, 'v'));
        ctx.funcs.forEach(function (f) { out.push(item(f.name + '(' + f.params + ')', 'def', f.name + '()', 'm', f.params ? 1 : 0)); });
        for (k in ctx.classes) out.push(item(k, 'class', k, 'c'));
        for (k in ctx.imports) out.push(item(k, 'module', k, 'c'));
        D.python.snippets.forEach(function (sn) { out.push(item(sn[0], sn[1], sn[2], 's', sn[3])); });
        return out.concat(D.python.builtins.map(member), words(D.python.keywords, 'keyword', 'k'));
    }

    // ---------- SQL ----------
    function sqlTables(sources) {
        var tables = {};
        sources.forEach(function (src) {
            var s = strip(src, 'sql'), m, re = /\bcreate\s+(?:or\s+replace\s+)?(?:temporary\s+)?(table|view)\s+(?:if\s+not\s+exists\s+)?([\w.`\[\]"]+)\s*(\(|as\b)/gi;
            while ((m = re.exec(s))) {
                var name = m[2].replace(/[`\[\]"]/g, '').replace(/^.*\./, ''), cols = [];
                if (m[3] === '(') {
                    var d = 1, i = re.lastIndex, cur = '';
                    for (; i < s.length && d; i++) { var c = s.charAt(i); if (c === '(') d++; if (c === ')') d--; if (d === 1 && c === ',') { cols.push(cur); cur = ''; } else if (d) cur += c; }
                    cols.push(cur);
                    cols = cols.map(function (x) {
                        var q = /^\s*[`\["]?([\w]+)[`\]"]?\s+([A-Za-z]+(?:\s*\([^)]*\))?)/.exec(x);
                        return q && !/^(primary|foreign|unique|key|constraint|check|index)$/i.test(q[1]) ? { name: q[1], type: q[2] } : null;
                    }).filter(Boolean);
                }
                tables[name.toLowerCase()] = { name: name, cols: cols };
            }
        });
        return tables;
    }
    function sqlSuggest(text, pos, start, prefix, opts) {
        if (inStringOrComment(text, pos, 'sql')) return [];
        var tables = sqlTables([text].concat(opts.sources || []));
        (opts.tables || []).forEach(function (t) { var k = t.name.toLowerCase(); if (!tables[k]) tables[k] = { name: t.name, cols: (t.cols || []).map(function (c) { return { name: c, type: '' }; }) }; });
        var head = text.slice(0, start), from = head.lastIndexOf(';') + 1, to = text.indexOf(';', pos);
        var stmt = strip(text.slice(from, to < 0 ? text.length : to), 'sql'), alias = {}, used = [], m;
        var re = /\b(?:from|join|update|into|,)\s+([`\[]?\w+[`\]]?)(?:\s+(?:as\s+)?(\w+))?/gi;
        while ((m = re.exec(stmt))) {
            var t = tables[m[1].replace(/[`\[\]]/g, '').toLowerCase()];
            if (t) { used.push(t); if (m[2]) alias[m[2].toLowerCase()] = t; }
            re.lastIndex = m.index + m[0].length - (m[2] ? m[2].length : 0);
        }
        function colsOf(t) { return t.cols.map(function (c) { return item(c.name, c.type || t.name, c.name, 'f'); }); }
        var dot = /([\w`\[\]]+)\.$/.exec(head);
        if (dot) {
            var q = dot[1].replace(/[`\[\]]/g, '').toLowerCase(), tb = alias[q] || tables[q];
            return tb ? colsOf(tb) : [];
        }
        var tl = Object.keys(tables).map(function (k) { return item(tables[k].name, 'bảng', tables[k].name, 'c'); });
        if (/\b(from|join|update|into|table|describe|desc|references)\s+$/i.test(head)) return tl;
        var out = [];
        (used.length ? used : Object.keys(tables).map(function (k) { return tables[k]; })).forEach(function (t2) { out = out.concat(colsOf(t2)); });
        var lower = prefix && prefix === prefix.toLowerCase();
        var kw = function (w) { return lower ? w.toLowerCase() : w; };
        return out.concat(tl, D.sql.keywords.split(' ').map(function (w) { return item(kw(w), 'keyword', kw(w), 'k'); }),
            D.sql.functions.map(function (f) { var it = member(f); if (lower) { it.label = it.label.toLowerCase(); it.insert = it.insert.toLowerCase(); } return it; }));
    }

    // ---------- HTML / CSS / JS / JSON ----------
    function webSuggest(ext, text, pos, start, prefix, opts) {
        var head = text.slice(0, start), mode = ext === 'css' ? 'css' : ext === 'js' ? 'js' : ext === 'html' || ext === 'htm' || ext === 'svg' ? 'html' : '';
        if (!mode) return [];
        var seg = head;
        if (mode === 'html') {
            var st = head.lastIndexOf('<style'), sc = head.lastIndexOf('<script');
            if (st >= 0 && head.indexOf('</style', st) < 0 && head.indexOf('>', st) >= 0) { mode = 'css'; seg = head.slice(head.indexOf('>', st) + 1); }
            else if (sc >= 0 && head.indexOf('</script', sc) < 0 && head.indexOf('>', sc) >= 0) { mode = 'js'; seg = head.slice(head.indexOf('>', sc) + 1); }
        }
        if (mode === 'html') {
            if (/<\/[\w-]*$/.test(head + prefix)) {
                var open = [], m, re = /<(\/?)([a-zA-Z][\w-]*)\b[^<>]*?(\/?)>/g, h = head.slice(0, head.lastIndexOf('</'));
                while ((m = re.exec(h))) { if (m[1]) { var i = open.lastIndexOf(m[2]); if (i >= 0) open.length = i; } else if (!m[3] && D.html.voids.indexOf(' ' + m[2].toLowerCase() + ' ') < 0) open.push(m[2]); }
                return open.reverse().map(function (t) { return item(t, 'thẻ đóng', t + '>', 'k'); });
            }
            if (/<$/.test(head)) return D.html.tags.split(' ').map(function (t) { return item(t, 'thẻ', t, 'k'); });
            var tag = /<([a-zA-Z][\w-]*)\b[^<>]*$/.exec(head);
            if (tag) {
                if (/=\s*(["'])(?:(?!\1).)*$/.test(tag[0])) return [];
                if (!/\s$/.test(head) && !prefix) return [];
                return D.html.attrs.split(' ').concat((D.html.tagAttrs[tag[1].toLowerCase()] || '').split(' ')).filter(Boolean)
                    .map(function (a) { return item(a, 'thuộc tính', a + '=""', 'f', 1); });
            }
            return [];
        }
        if (mode === 'css') {
            var tail = seg.slice(Math.max(seg.lastIndexOf('{'), seg.lastIndexOf('}'), seg.lastIndexOf(';')) + 1);
            var inBlock = seg.lastIndexOf('{') > seg.lastIndexOf('}') || /style\s*=\s*"[^"]*$/.test(seg);
            var pv = /([\w-]+)\s*:\s*[^:;{}]*$/.exec(tail);
            if (inBlock && pv) return (D.css.values[pv[1]] || D.css.common).split(' ').map(function (v) { return item(v, 'giá trị', v, 'k'); });
            if (inBlock) return D.css.props.split(' ').map(function (p) { return item(p, 'thuộc tính', p + ': ;', 'f', 1); });
            return D.html.tags.split(' ').map(function (t) { return item(t, 'thẻ', t, 'k'); });
        }
        if (inStringOrComment(text, pos, 'js')) return [];
        var dm = /([\w$]+)(\([^()]*\))?\s*\.$/.exec(seg);
        if (/\.$/.test(seg)) {
            if (!dm) return D.js.member.map(member);
            var name = dm[1];
            if (D.js.objects[name]) return D.js.objects[name].map(member);
            var decl = new RegExp('\\b' + name.replace(/\$/g, '\\$') + '\\s*=\\s*([^;\\n]*)').exec(text), rhs = decl ? decl[1] : '';
            if (/^["'`]/.test(rhs)) return D.js.string.map(member);
            if (/^\[|^Array|\.split\(|querySelectorAll|\.map\(|\.filter\(/.test(rhs)) return D.js.array.map(member);
            if (/getElementById|querySelector\(|createElement/.test(rhs)) return D.js.element.map(member);
            return D.js.member.map(member);
        }
        var out = [], seen = {}, v, vr = /\b(?:var|let|const|function|class)\s+([\w$]+)/g;
        while ((v = vr.exec(text))) if (!seen[v[1]] && v[1] !== prefix) { seen[v[1]] = 1; out.push(item(v[1], '', v[1], 'v')); }
        D.js.snippets.forEach(function (sn) { out.push(item(sn[0], sn[1], sn[2], 's', sn[3])); });
        return out.concat(words(Object.keys(D.js.objects).join(' '), 'object', 'c'), words(D.js.keywords, 'keyword', 'k'));
    }

    // ---------- R ----------
    function rSuggest(text, pos, start, prefix) {
        if (inStringOrComment(text, pos, 'r')) return [];
        var out = [], seen = {}, m, re = /(?:^|[\n;{(])\s*([A-Za-z_.][\w.]*)\s*(<-|=)\s*(function\s*\(([^)]*)\))?/g;
        while ((m = re.exec(text))) if (!seen[m[1]] && m[1] !== prefix) {
            seen[m[1]] = 1;
            out.push(m[3] ? item(m[1] + '(' + m[4].trim() + ')', 'function', m[1] + '()', 'm', m[4].trim() ? 1 : 0) : item(m[1], 'biến', m[1], 'v'));
        }
        return out.concat(D.r.functions.map(member), words(D.r.keywords, 'keyword', 'k'), words(D.r.datasets, 'data', 'c'));
    }

    // ---------- các từ đã có trong file (dự phòng khi không đoán được kiểu) ----------
    function wordsInText(text, prefix) {
        var seen = {}, out = [], m, re = /[A-Za-z_$][\w$]{2,}/g;
        while ((m = re.exec(text)) && out.length < MAX) if (!seen[m[0]] && m[0] !== prefix) { seen[m[0]] = 1; out.push(item(m[0], 'trong file', m[0], 'v')); }
        return out;
    }

    function rank(items, prefix) {
        var p = prefix.toLowerCase(), seen = {};
        var out = items.filter(function (it) {
            var n = nameOf(it).toLowerCase(), key = it.label + '|' + it.kind;
            if (seen[key] || n.indexOf(p) !== 0 || (p && n === p && it.kind !== 's' && it.kind !== 'm')) return false;
            seen[key] = 1; return true;
        });
        var order = { v: 0, f: 1, m: 1, s: 2, c: 3, k: 4 };
        out.forEach(function (it, i) { it._i = i; });
        out.sort(function (a, b) {
            var ea = prefix && nameOf(a).indexOf(prefix) === 0 ? 0 : 1, eb = prefix && nameOf(b).indexOf(prefix) === 0 ? 0 : 1;
            return (ea - eb) || (order[a.kind] - order[b.kind]) || (a._i - b._i);
        });
        out.forEach(function (it) { delete it._i; });
        return out.slice(0, MAX);
    }

    // opts: {file, sources:[mã nguồn file cùng thư mục], tables:[{name,cols}], force}
    function suggest(lang, text, pos, opts) {
        opts = opts || {};
        var none = { from: pos, items: [] };
        if (lang === 'emu8086' || text.length > LIMIT_SRC) return none;
        var ext = String(opts.file || '').split('.').pop().toLowerCase();
        if (ext === 'txt' || ext === 'csv' || ext === 'json') return none;
        var wordRe = lang === 'r' ? /[A-Za-z_.][\w.]*$/ : ext === 'css' || lang === 'html' ? /[A-Za-z_$-][\w$-]*$/ : /[A-Za-z_$][\w$]*$/;
        var m = wordRe.exec(text.slice(Math.max(0, pos - 80), pos)), prefix = m ? m[0] : '', start = pos - prefix.length;
        var before = text.slice(Math.max(0, start - 80), start);
        var trigger = lang === 'html' && ext !== 'css' && ext !== 'js' ? /(<\/?|\.)$/.test(before)
            : lang === 'cpp' ? /(\.|->|::|#\s*include\s*<)$/.test(before) : lang === 'r' ? /\$$/.test(before) : /\.$/.test(before);
        if (!prefix && !trigger && !opts.force) return none;
        if (/^\d/.test(prefix) || /\d\.$/.test(before) && !/[A-Za-z_]\w*\.$/.test(before)) return none;
        var items;
        if (lang === 'java' || lang === 'cpp') items = cxSuggest(lang, text, pos, start, prefix, opts);
        else if (lang === 'python') items = pySuggest(text, pos, start, prefix, opts);
        else if (lang === 'sql') items = sqlSuggest(text, pos, start, prefix, opts);
        else if (lang === 'html') items = webSuggest(ext, text, pos, start, prefix, opts);
        else if (lang === 'r') items = rSuggest(text, pos, start, prefix);
        else items = [];
        if (items === null) items = wordsInText(strip(text, lang), prefix);
        return { from: start, items: rank(items, prefix) };
    }

    var api = { suggest: suggest, strip: strip };
    if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
    root.CodeHint = api;

    // =================== GIAO DIỆN ===================
    var box = null, listEl = null, state = null, on = false, adapter = null;
    var ICONS = { m: 'm', f: 'f', v: 'v', c: 'C', k: 'k', s: '≡' };

    function css() {
        if (document.getElementById('chStyle')) return;
        var st = document.createElement('style'); st.id = 'chStyle';
        st.textContent = '.ch-box{position:fixed;z-index:9999;background:#1f2430;color:#d4d4d4;border:1px solid #454b59;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.5);font:13px/20px ui-monospace,Menlo,Consolas,monospace;width:min(520px,calc(100vw - 16px));max-height:244px;overflow:auto;padding:2px 0}' +
            '.ch-row{display:flex;align-items:center;gap:8px;padding:1px 10px;cursor:pointer;white-space:nowrap}.ch-row.on{background:#0a5bb5;color:#fff}' +
            '.ch-ico{flex:none;width:15px;height:15px;border-radius:50%;font:700 10px/15px sans-serif;text-align:center;background:#64748b;color:#fff}' +
            '.ch-m{background:#c2410c}.ch-f{background:#0f766e}.ch-v{background:#1d4ed8}.ch-c{background:#a16207}.ch-s{background:#7e22ce}' +
            '.ch-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.ch-type{flex:none;max-width:40%;overflow:hidden;text-overflow:ellipsis;opacity:.75}' +
            '.ch-toggle.on{background:#15803d!important;color:#fff!important}';
        document.head.appendChild(st);
    }
    function close() { if (box) box.style.display = 'none'; state = null; }
    function isOpen() { return !!state; }
    function draw() {
        var rows = listEl.children;
        for (var i = 0; i < rows.length; i++) rows[i].classList.toggle('on', i === state.at);
        var r = rows[state.at];
        if (r) { if (r.offsetTop < box.scrollTop) box.scrollTop = r.offsetTop; else if (r.offsetTop + r.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = r.offsetTop + r.offsetHeight - box.clientHeight; }
    }
    function open(res) {
        css();
        if (!box) {
            box = document.createElement('div'); box.className = 'ch-box'; box.setAttribute('role', 'listbox');
            box.addEventListener('mousedown', function (e) { e.preventDefault(); });
            listEl = box; document.body.appendChild(box);
        }
        state = { items: res.items, from: res.from, to: adapter.pos(), at: 0 };
        box.textContent = '';
        res.items.forEach(function (it, i) {
            var row = document.createElement('div'); row.className = 'ch-row'; row.setAttribute('role', 'option');
            var ico = document.createElement('span'); ico.className = 'ch-ico ch-' + it.kind; ico.textContent = ICONS[it.kind] || '';
            var lb = document.createElement('span'); lb.className = 'ch-label'; lb.textContent = it.label;
            var tp = document.createElement('span'); tp.className = 'ch-type'; tp.textContent = it.detail;
            row.appendChild(ico); row.appendChild(lb); row.appendChild(tp);
            row.onclick = function () { state.at = i; accept(); };
            box.appendChild(row);
        });
        box.style.display = 'block'; box.scrollTop = 0;
        var c = adapter.coords(res.from), h = box.offsetHeight, w = box.offsetWidth;
        var top = c.bottom + 2; if (top + h > window.innerHeight - 4 && c.top - h - 2 > 0) top = c.top - h - 2;
        box.style.top = Math.max(4, top) + 'px';
        box.style.left = Math.max(8, Math.min(c.left, window.innerWidth - w - 8)) + 'px';
        draw();
    }
    function update(force) {
        if (!on || !adapter || adapter.readOnly()) return close();
        if (!adapter.collapsed()) return close();
        var res;
        try { res = adapter.query(force); } catch (e) { console.warn('[codeHint]', e); return close(); }
        if (!res.items.length) return close();
        open(res);
    }
    function accept() {
        if (!state) return;
        var it = state.items[state.at], from = state.from; close();
        adapter.replace(from, adapter.pos(), it.insert, it.back);
        adapter.focus();
    }
    function onKey(e) {      // gắn ở pha capture của document → chạy TRƯỚC Tab/Enter của EditorKit, FoldKit, CodeMirror
        if (!on || !adapter || !adapter.owns(e.target) || e.isComposing) return;
        var k = e.key;
        if ((e.ctrlKey || e.metaKey) && (e.code === 'Space' || k === ' ')) { e.preventDefault(); e.stopPropagation(); update(true); return; }
        if (!state) return;
        var n = state.items.length, stop = true;
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey && (k === 'Enter' || k === 'Tab')) { close(); return; }
        if (k === 'ArrowDown') state.at = (state.at + 1) % n;
        else if (k === 'ArrowUp') state.at = (state.at - 1 + n) % n;
        else if (k === 'PageDown') state.at = Math.min(n - 1, state.at + 10);
        else if (k === 'PageUp') state.at = Math.max(0, state.at - 10);
        else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
        else if (k === 'Enter' || k === 'Tab') { e.preventDefault(); e.stopPropagation(); accept(); return; }
        else { stop = false; if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'Home' || k === 'End') close(); }
        if (stop) { e.preventDefault(); e.stopPropagation(); draw(); }
    }

    // nút bật/tắt: mặc định TẮT
    function toggleButton(button, onChange, labels) {
        css(); button.classList.add('ch-toggle');
        var names = labels || ['Hướng dẫn code: Tắt', 'Hướng dẫn code: Bật'];
        function paint() { button.textContent = names[on ? 1 : 0]; button.classList.toggle('on', on); button.setAttribute('aria-pressed', String(on)); }
        button.title = 'Bật/tắt gợi ý code khi gõ (Ctrl+Space: mở gợi ý, Enter/Tab: chọn, Esc: đóng)';
        button.onmousedown = function (e) { e.preventDefault(); };
        button.onclick = function () { on = !on; paint(); if (!on) close(); if (onChange) onChange(on); adapter.focus(); };
        paint();
    }
    var bound = false;
    function bind() { if (bound) return; bound = true; document.addEventListener('keydown', onKey, true); window.addEventListener('resize', close); }

    // toạ độ màn hình của ký tự tại pos trong <textarea> (wrap="off") — đo bằng thẻ giả cùng font
    function caretCoords(ed, pos) {
        var cs = getComputedStyle(ed), d = document.createElement('div'), sp = document.createElement('span');
        ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'tabSize', 'paddingTop', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth'].forEach(function (p) { d.style[p] = cs[p]; });
        d.style.cssText += ';position:absolute;visibility:hidden;white-space:pre;top:0;left:0;border-style:solid';
        d.textContent = ed.value.slice(0, pos); sp.textContent = '\u200b'; d.appendChild(sp); document.body.appendChild(d);
        var lh = parseFloat(cs.lineHeight) || 20, x = sp.offsetLeft + d.clientLeft, y = sp.offsetTop + d.clientTop;
        d.remove();
        var r = ed.getBoundingClientRect(), left = r.left + x - ed.scrollLeft, top = r.top + y - ed.scrollTop;
        return { left: left, top: top, bottom: top + lh };
    }

    // gắn vào <textarea>. o: {lang, file, button, readOnly, sources():[], tables():[], onEnable()}
    function attach(ed, o) {
        if (!ed || o.lang === 'emu8086') return null;
        bind();
        var typing = false;
        adapter = {
            owns: function (t) { return t === ed; },
            focus: function () { ed.focus(); },
            readOnly: function () { return ed.readOnly || ed.disabled || !!o.readOnly; },
            collapsed: function () { return ed.selectionStart === ed.selectionEnd; },
            pos: function () { return ed.selectionStart; },
            coords: function (p) { return caretCoords(ed, p); },
            query: function (force) { return suggest(o.lang, ed.value, ed.selectionStart, { file: o.file, sources: o.sources ? o.sources() : [], tables: o.tables ? o.tables() : [], force: force }); },
            replace: function (from, to, text, back) {
                var want = ed.value.slice(0, from) + text + ed.value.slice(to);
                ed.focus(); ed.setSelectionRange(from, to);
                var ok = false; typing = true;
                try { ok = document.execCommand('insertText', false, text); } catch (_) { ok = false; }
                if (!ok || ed.value !== want) { ed.value = want; ed.dispatchEvent(new Event('input', { bubbles: true })); }
                typing = false;
                ed.setSelectionRange(from + text.length - back, from + text.length - back);
            }
        };
        var timer = null;
        ed.addEventListener('input', function (e) {
            if (!on || typing) return;
            clearTimeout(timer);
            var t = e.inputType || '';
            if (t.indexOf('history') === 0 || t === 'insertFromPaste' || t === 'insertFromDrop' || t === 'insertLineBreak' || t === 'insertParagraph') return close();
            if (t.indexOf('delete') === 0 && !state) return;
            timer = setTimeout(function () { update(false); }, 60);
        });
        ed.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== ed) close(); }, 150); });
        ed.addEventListener('click', close); ed.addEventListener('scroll', close);
        if (o.button) toggleButton(o.button, function (v) { if (v && o.onEnable) o.onEnable(); });
        return { close: close, isOpen: isOpen };
    }

    // gắn vào CodeMirror 5 (trang R)
    function attachCodeMirror(cm, o) {
        bind();
        var wrap = cm.getWrapperElement();
        adapter = {
            owns: function (t) { return wrap.contains(t); },
            focus: function () { cm.focus(); },
            readOnly: function () { return !!cm.getOption('readOnly'); },
            collapsed: function () { return !cm.somethingSelected(); },
            pos: function () { return cm.indexFromPos(cm.getCursor()); },
            coords: function (p) { return cm.charCoords(cm.posFromIndex(p), 'window'); },
            query: function (force) { return suggest(o.lang, cm.getValue(), this.pos(), { file: o.file, force: force }); },
            replace: function (from, to, text, back) {
                cm.replaceRange(text, cm.posFromIndex(from), cm.posFromIndex(to), '+hint');
                cm.setCursor(cm.posFromIndex(from + text.length - back));
            }
        };
        cm.on('inputRead', function () { if (on) setTimeout(function () { update(false); }, 30); });
        cm.on('change', function (_, c) { if (state && c.origin === '+delete') setTimeout(function () { update(false); }, 30); });
        cm.on('mousedown', close); cm.on('scroll', close); cm.on('blur', function () { setTimeout(function () { if (!cm.hasFocus()) close(); }, 150); });
        if (o.button) toggleButton(o.button, null, ['Code hints: Off', 'Code hints: On']);
        return { close: close };
    }
    api.attach = attach; api.attachCodeMirror = attachCodeMirror;
})(typeof window !== 'undefined' ? window : this);
