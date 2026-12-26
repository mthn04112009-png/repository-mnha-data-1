// test/code-hint.js — gợi ý code (public/js/codeHint.js): node test/run.js code-hint
'use strict';
const assert = require('assert');
const H = require('../public/js/codeHint.js');
let n = 0;
// '|' đánh dấu con trỏ
function at(lang, src, file, extra) {
    const pos = src.indexOf('|'); assert(pos >= 0);
    return H.suggest(lang, src.slice(0, pos) + src.slice(pos + 1), pos, { file, ...extra }).items;
}
function has(items, ...labels) { n++; const l = items.map((i) => i.label); labels.forEach((x) => assert(l.includes(x), 'thiếu ' + x + ' trong: ' + l.slice(0, 12).join(', '))); }
function empty(items) { n++; assert.strictEqual(items.length, 0, items.map((i) => i.label).join(', ')); }

const sv = 'package p;\npublic class SinhVien {\n  private String ma, ten;\n  private double gpa;\n  public String getSortedBirth() { return ma; }\n  public double getGpa() { return gpa; }\n}';
const main = (body) => 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    ArrayList<SinhVien> list = new ArrayList<>();\n    for (SinhVien x : list) {\n      ' + body + '\n    }\n  }\n}';
const J = (body) => at('java', main(body), 'Main.java', { sources: [sv] });
// đúng tình huống trong ảnh mẫu: x.getSortedBirth(). → phương thức của String kèm kiểu trả về
const s = J('if (x.getSortedBirth().|)');
has(s, 'charAt(int index)', 'compareTo(String anotherString)', 'chars()');
assert.strictEqual(s.find((i) => i.label === 'charAt(int index)').detail, 'char');
has(J('x.|'), 'getSortedBirth()', 'getGpa()', 'toString()');
assert(!J('x.|').some((i) => i.label === 'gpa'), 'thuộc tính private không lộ ra ngoài lớp');
has(J('list.get(0).get|'), 'getGpa()');
has(J('sc.next|'), 'nextLine()', 'nextInt()');
has(J('System.out.|'), 'println(Object x)');
has(J('Math.sq|'), 'sqrt(double a)');
has(J('"abc".toUp|'), 'toUpperCase()');
has(J('new SinhVien().|'), 'getGpa()');
has(J('sou|'), 'sout');
has(J('li|'), 'list');
empty(J('// x.|'));
empty(J('String a = "x.|";'));
empty(J('double d = 3.|'));
has(at('java', 'class A { private int diem; void f() { this.| } }', 'A.java'), 'diem', 'f()');

const cpp = (b) => '#include <bits/stdc++.h>\nusing namespace std;\nstruct SV { string ten; int tuoi; void in(); };\nint main(){\n vector<SV> a; string s; SV x; map<string,int> m;\n ' + b + '\n}';
has(at('cpp', cpp('a.|'), 'a.cpp'), 'push_back(SV value)', 'size()');
has(at('cpp', cpp('a[0].|'), 'a.cpp'), 'ten', 'tuoi', 'in()');
has(at('cpp', cpp('x.ten.sub|'), 'a.cpp'), 'substr(int pos, int len)');
has(at('cpp', cpp('cou|'), 'a.cpp'), 'cout');
has(at('cpp', '#include <io|', 'a.cpp'), 'iostream');

const py = 'import math\nclass SV:\n    def __init__(self, ten):\n        self.ten = ten\n    def chao(self):\n        print(self.ten)\nx = SV("a")\ns = input()\na = []\n';
has(at('python', py + 'x.|', 'a.py'), 'ten', 'chao()');
has(at('python', py + 's.|', 'a.py'), 'split(sep)', 'upper()');
has(at('python', py + 'a.app|', 'a.py'), 'append(x)');
has(at('python', py + 'math.sq|', 'a.py'), 'sqrt(x)');
has(at('python', py + 'pri|', 'a.py'), 'print(*objects)');

const ddl = 'CREATE TABLE sinh_vien (id INT PRIMARY KEY, ho_ten VARCHAR(50), diem DECIMAL(4,2));\n';
has(at('sql', ddl + 'SELECT s.| FROM sinh_vien s;', 'a.sql'), 'id', 'ho_ten', 'diem');
has(at('sql', ddl + 'SELECT * FROM |sin', 'a.sql', { force: true }), 'sinh_vien');
has(at('sql', ddl + 'sel|', 'a.sql'), 'select');
has(at('sql', ddl + 'SELECT ho| FROM sinh_vien', 'a.sql'), 'ho_ten');

has(at('html', '<di|', 'a.html'), 'div');
has(at('html', '<div><p>x</p></|', 'a.html'), 'div');
has(at('html', '<a hr|', 'a.html'), 'href');
has(at('html', '<style>\n.a { disp|', 'a.html'), 'display');
has(at('html', '.a { display: fl|', 'a.css'), 'flex');
has(at('html', '<script>\ndocument.getE|', 'a.html'), 'getElementById(id)');
has(at('html', 'const s = "a";\ns.toU|', 'a.js'), 'toUpperCase()');
has(at('r', 'diem <- c(1,2)\ndi|', 'a.r'), 'diem');
has(at('r', 'su|', 'a.r'), 'summary(object)');
empty(at('emu8086', 'mo|', 'a.asm'));
empty(at('cpp', 'abc|', 'input.txt'));
console.log('code-hint: ' + n + ' kiểm tra đạt');
