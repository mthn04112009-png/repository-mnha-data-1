// public/js/codeHintData.js — dữ liệu thư viện cho codeHint.js. Mỗi mục: "ten(thamSo):KieuTraVe" (hàm) hoặc "ten:Kieu" (thuộc tính).
// Thiếu hàm nào chỉ cần thêm vào chuỗi tương ứng (ngăn cách bằng | ).
(function (root) {
    'use strict';
    function L(s) { return s.split('|'); }
    var coll = 'add(E e):boolean|addAll(Collection c):boolean|clear():void|contains(Object o):boolean|containsAll(Collection c):boolean|isEmpty():boolean|iterator():Iterator<E>|remove(Object o):boolean|removeAll(Collection c):boolean|removeIf(Predicate filter):boolean|retainAll(Collection c):boolean|size():int|stream():Stream<E>|toArray():Object[]|forEach(Consumer action):void|equals(Object o):boolean|hashCode():int|toString():String';
    var list = coll + '|add(int index, E e):void|get(int index):E|set(int index, E e):E|remove(int index):E|indexOf(Object o):int|lastIndexOf(Object o):int|sort(Comparator c):void|subList(int from, int to):List<E>';
    var deque = coll + '|offer(E e):boolean|poll():E|peek():E|push(E e):void|pop():E|element():E|addFirst(E e):void|addLast(E e):void|getFirst():E|getLast():E|removeFirst():E|removeLast():E|pollFirst():E|pollLast():E|peekFirst():E|peekLast():E';
    var map = 'put(K key, V value):V|get(Object key):V|getOrDefault(Object key, V def):V|containsKey(Object key):boolean|containsValue(Object value):boolean|remove(Object key):V|putIfAbsent(K key, V value):V|computeIfAbsent(K key, Function f):V|merge(K key, V value, BiFunction f):V|size():int|isEmpty():boolean|clear():void|keySet():Set<K>|values():Collection<V>|entrySet():Set<Map.Entry<K,V>>|forEach(BiConsumer action):void|toString():String';
    var obj = 'equals(Object obj):boolean|hashCode():int|toString():String|getClass():Class';
    var sb = 'append(Object o):StringBuilder|insert(int offset, Object o):StringBuilder|reverse():StringBuilder|delete(int start, int end):StringBuilder|deleteCharAt(int index):StringBuilder|replace(int start, int end, String s):StringBuilder|setCharAt(int index, char c):void|charAt(int index):char|indexOf(String s):int|lastIndexOf(String s):int|length():int|setLength(int n):void|substring(int start):String|substring(int start, int end):String|toString():String';
    var date = 'getYear():int|getMonthValue():int|getDayOfMonth():int|getDayOfWeek():DayOfWeek|plusDays(long n):LocalDate|minusDays(long n):LocalDate|plusYears(long n):LocalDate|isBefore(LocalDate d):boolean|isAfter(LocalDate d):boolean|isLeapYear():boolean|compareTo(LocalDate d):int|format(DateTimeFormatter f):String|toString():String';
    var java = {
        generics: { Map: ['K', 'V'], HashMap: ['K', 'V'], TreeMap: ['K', 'V'], LinkedHashMap: ['K', 'V'], Entry: ['K', 'V'] },
        types: {
            Object: L(obj),
            String: L('charAt(int index):char|chars():IntStream|codePointAt(int index):int|codePointBefore(int index):int|codePointCount(int beginIndex, int endIndex):int|codePoints():IntStream|compareTo(String anotherString):int|compareToIgnoreCase(String str):int|concat(String str):String|contains(CharSequence s):boolean|contentEquals(CharSequence cs):boolean|endsWith(String suffix):boolean|equals(Object anObject):boolean|equalsIgnoreCase(String anotherString):boolean|getBytes():byte[]|hashCode():int|indexOf(String str):int|isBlank():boolean|isEmpty():boolean|lastIndexOf(String str):int|length():int|matches(String regex):boolean|repeat(int count):String|replace(CharSequence target, CharSequence replacement):String|replaceAll(String regex, String replacement):String|replaceFirst(String regex, String replacement):String|split(String regex):String[]|startsWith(String prefix):boolean|strip():String|substring(int beginIndex):String|substring(int beginIndex, int endIndex):String|toCharArray():char[]|toLowerCase():String|toString():String|toUpperCase():String|trim():String'),
            StringBuilder: L(sb), StringBuffer: L(sb),
            Scanner: L('next():String|nextLine():String|nextInt():int|nextLong():long|nextDouble():double|nextFloat():float|nextBoolean():boolean|hasNext():boolean|hasNextInt():boolean|hasNextLine():boolean|hasNextDouble():boolean|close():void|useDelimiter(String pattern):Scanner'),
            List: L(list), ArrayList: L(list), LinkedList: L(list + '|' + deque), Collection: L(coll),
            Set: L(coll), HashSet: L(coll), LinkedHashSet: L(coll),
            TreeSet: L(coll + '|first():E|last():E|floor(E e):E|ceiling(E e):E|higher(E e):E|lower(E e):E|pollFirst():E|pollLast():E'),
            Queue: L(deque), Deque: L(deque), ArrayDeque: L(deque), Stack: L(list + '|push(E e):E|pop():E|peek():E|empty():boolean'),
            PriorityQueue: L(coll + '|offer(E e):boolean|poll():E|peek():E'),
            Map: L(map), HashMap: L(map), LinkedHashMap: L(map), TreeMap: L(map + '|firstKey():K|lastKey():K|floorKey(K k):K|ceilingKey(K k):K'),
            Entry: L('getKey():K|getValue():V|setValue(V v):V'), Iterator: L('hasNext():boolean|next():E|remove():void'),
            PrintStream: L('println(Object x):void|println():void|print(Object x):void|printf(String format, Object... args):void|format(String format, Object... args):PrintStream|flush():void'),
            Stream: L('filter(Predicate p):Stream<E>|map(Function f):Stream|mapToInt(ToIntFunction f):IntStream|sorted():Stream<E>|sorted(Comparator c):Stream<E>|distinct():Stream<E>|limit(long n):Stream<E>|forEach(Consumer c):void|collect(Collector c):List|toList():List<E>|count():long|anyMatch(Predicate p):boolean|allMatch(Predicate p):boolean|reduce(BinaryOperator op):Optional|max(Comparator c):Optional|min(Comparator c):Optional'),
            IntStream: L('sum():int|max():OptionalInt|min():OptionalInt|average():OptionalDouble|count():long|filter(IntPredicate p):IntStream|map(IntUnaryOperator f):IntStream|boxed():Stream<Integer>|sorted():IntStream|toArray():int[]|forEach(IntConsumer c):void'),
            LocalDate: L(date), Integer: L('intValue():int|compareTo(Integer o):int|equals(Object o):boolean|toString():String|doubleValue():double'),
            Double: L('doubleValue():double|intValue():int|compareTo(Double o):int|equals(Object o):boolean|toString():String'),
            Comparator: L('reversed():Comparator<E>|thenComparing(Function f):Comparator<E>|compare(E a, E b):int')
        },
        statics: {
            System: L('out:PrintStream|in:InputStream|err:PrintStream|currentTimeMillis():long|nanoTime():long|arraycopy(Object src, int sp, Object dest, int dp, int len):void|exit(int status):void'),
            Math: L('abs(double a):double|max(int a, int b):int|min(int a, int b):int|pow(double a, double b):double|sqrt(double a):double|cbrt(double a):double|floor(double a):double|ceil(double a):double|round(double a):long|random():double|log(double a):double|log10(double a):double|exp(double a):double|sin(double a):double|cos(double a):double|PI:double|E:double|floorMod(int a, int b):int'),
            Integer: L('parseInt(String s):int|valueOf(String s):Integer|toString(int i):String|toBinaryString(int i):String|toHexString(int i):String|compare(int x, int y):int|sum(int a, int b):int|max(int a, int b):int|min(int a, int b):int|MAX_VALUE:int|MIN_VALUE:int'),
            Long: L('parseLong(String s):long|valueOf(String s):Long|compare(long x, long y):int|MAX_VALUE:long|MIN_VALUE:long'),
            Double: L('parseDouble(String s):double|valueOf(String s):Double|compare(double a, double b):int|isNaN(double v):boolean|MAX_VALUE:double|MIN_VALUE:double'),
            String: L('valueOf(Object o):String|format(String format, Object... args):String|join(CharSequence delimiter, Iterable elements):String'),
            Character: L('isDigit(char c):boolean|isLetter(char c):boolean|isLetterOrDigit(char c):boolean|isUpperCase(char c):boolean|isLowerCase(char c):boolean|isWhitespace(char c):boolean|toUpperCase(char c):char|toLowerCase(char c):char|getNumericValue(char c):int'),
            Arrays: L('sort(Object[] a):void|asList(Object... a):List|toString(Object[] a):String|fill(Object[] a, Object v):void|binarySearch(Object[] a, Object key):int|stream(int[] a):IntStream|copyOf(Object[] a, int n):Object[]|equals(Object[] a, Object[] b):boolean'),
            Collections: L('sort(List list):void|sort(List list, Comparator c):void|reverse(List list):void|shuffle(List list):void|max(Collection c):Object|min(Collection c):Object|swap(List list, int i, int j):void|frequency(Collection c, Object o):int|unmodifiableList(List list):List|emptyList():List|reverseOrder():Comparator'),
            LocalDate: L('now():LocalDate|of(int year, int month, int day):LocalDate|parse(CharSequence text):LocalDate|parse(CharSequence text, DateTimeFormatter f):LocalDate'),
            DateTimeFormatter: L('ofPattern(String pattern):DateTimeFormatter'),
            Objects: L('equals(Object a, Object b):boolean|hash(Object... values):int|toString(Object o):String|isNull(Object o):boolean|requireNonNull(Object o):Object'),
            Comparator: L('comparing(Function f):Comparator|comparingInt(ToIntFunction f):Comparator|comparingDouble(ToDoubleFunction f):Comparator|naturalOrder():Comparator|reverseOrder():Comparator')
        },
        imports: 'java.util java.io java.time java.text java.math * util.* Scanner ArrayList List Map HashMap Collections Comparator Arrays',
        keywords: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while true false var record',
        snippets: [['sout', 'System.out.println', 'System.out.println();', 2], ['soutf', 'System.out.printf', 'System.out.printf("");', 3], ['psvm', 'hàm main', 'public static void main(String[] args) {\n        \n    }', 7], ['fori', 'vòng lặp for', 'for (int i = 0; i < ; i++) {\n    }', 14]]
    };

    var seq = 'size():int|empty():bool|clear():void|begin():iterator|end():iterator|rbegin():iterator|rend():iterator';
    var str = seq + '|length():int|substr(int pos, int len):string|find(string s):size_t|rfind(string s):size_t|append(string s):string|push_back(char c):void|pop_back():void|insert(int pos, string s):string|erase(int pos, int len):string|replace(int pos, int len, string s):string|compare(string s):int|c_str():const char*|front():char|back():char|at(int i):char|resize(int n):void';
    var vec = seq + '|push_back(E value):void|emplace_back(E value):void|pop_back():void|at(int i):E|front():E|back():E|insert(iterator pos, E value):iterator|erase(iterator pos):iterator|resize(int n):void|reserve(int n):void|assign(int n, E value):void|swap(vector other):void';
    var mp = seq + '|insert(pair value):void|erase(K key):void|find(K key):iterator|count(K key):int|at(K key):V|lower_bound(K key):iterator|upper_bound(K key):iterator';
    var st = seq + '|insert(E value):void|erase(E value):void|find(E value):iterator|count(E value):int|lower_bound(E value):iterator|upper_bound(E value):iterator';
    var cpp = {
        generics: { map: ['K', 'V'], unordered_map: ['K', 'V'], multimap: ['K', 'V'], pair: ['K', 'V'] },
        types: {
            string: L(str), vector: L(vec), array: L(seq + '|at(int i):E|front():E|back():E|fill(E value):void'),
            deque: L(vec + '|push_front(E value):void|pop_front():void'), list: L(seq + '|push_back(E v):void|push_front(E v):void|pop_back():void|pop_front():void|front():E|back():E|sort():void|reverse():void|unique():void|remove(E v):void'),
            stack: L('push(E value):void|pop():void|top():E|size():int|empty():bool'), queue: L('push(E value):void|pop():void|front():E|back():E|size():int|empty():bool'),
            priority_queue: L('push(E value):void|pop():void|top():E|size():int|empty():bool'),
            set: L(st), multiset: L(st), unordered_set: L(st), map: L(mp), unordered_map: L(mp), multimap: L(mp), pair: L('first:K|second:V')
        },
        statics: {},
        vars: { cout: 'ostream', cin: 'istream' },
        functions: L('sort(first, last):void|reverse(first, last):void|max(a, b):T|min(a, b):T|swap(a, b):void|abs(x):T|sqrt(double x):double|pow(double x, double y):double|ceil(double x):double|floor(double x):double|round(double x):double|getline(istream in, string s):istream|printf(const char* format, ...):int|scanf(const char* format, ...):int|to_string(value):string|stoi(string s):int|stoll(string s):long long|stod(string s):double|lower_bound(first, last, value):iterator|upper_bound(first, last, value):iterator|binary_search(first, last, value):bool|find(first, last, value):iterator|accumulate(first, last, init):T|max_element(first, last):iterator|min_element(first, last):iterator|next_permutation(first, last):bool|__gcd(a, b):T|memset(void* p, int v, size_t n):void*|strlen(const char* s):size_t|strcmp(const char* a, const char* b):int|strcpy(char* d, const char* s):char*|toupper(int c):int|tolower(int c):int|isdigit(int c):int|isalpha(int c):int|setprecision(int n):manip|setw(int n):manip|make_pair(a, b):pair|freopen(file, mode, stream):FILE*|fflush(FILE* f):int'),
        std: 'cout cin endl string vector map set pair sort max min swap getline to_string stoi queue stack deque priority_queue unordered_map unordered_set fixed setprecision setw',
        headers: 'bits/stdc++.h iostream iomanip string vector map set algorithm cmath cstdio cstdlib cstring queue stack deque unordered_map unordered_set numeric climits fstream sstream',
        keywords: 'auto bool break case char class const continue default delete do double else enum false float for if int long namespace new nullptr private protected public return short signed sizeof static struct switch template this true typedef typename unsigned using virtual void while cout cin endl string vector',
        snippets: [['main', 'hàm main', 'int main() {\n    \n    return 0;\n}', 16], ['fori', 'vòng lặp for', 'for (int i = 0; i < ; i++) {\n    }', 14], ['inc', 'bits/stdc++.h', '#include <bits/stdc++.h>\nusing namespace std;', 0]]
    };

    var python = {
        types: {
            str: L('capitalize():str|center(width):str|count(sub):int|endswith(suffix):bool|find(sub):int|format(*args):str|index(sub):int|isalnum():bool|isalpha():bool|isdigit():bool|islower():bool|isspace():bool|isupper():bool|join(iterable):str|ljust(width):str|lower():str|lstrip():str|replace(old, new):str|rfind(sub):int|rjust(width):str|rstrip():str|split(sep):list|splitlines():list|startswith(prefix):bool|strip():str|swapcase():str|title():str|upper():str|zfill(width):str'),
            list: L('append(x):None|clear():None|copy():list|count(x):int|extend(iterable):None|index(x):int|insert(i, x):None|pop():object|remove(x):None|reverse():None|sort():None'),
            dict: L('clear():None|copy():dict|get(key):object|items():dict_items|keys():dict_keys|pop(key):object|popitem():tuple|setdefault(key, default):object|update(other):None|values():dict_values'),
            set: L('add(x):None|clear():None|copy():set|difference(other):set|discard(x):None|intersection(other):set|issubset(other):bool|issuperset(other):bool|pop():object|remove(x):None|symmetric_difference(other):set|union(other):set|update(other):None'),
            tuple: L('count(x):int|index(x):int')
        },
        returns: { upper: 'str', lower: 'str', strip: 'str', lstrip: 'str', rstrip: 'str', title: 'str', replace: 'str', join: 'str', format: 'str', capitalize: 'str', input: 'str', str: 'str', split: 'list', splitlines: 'list', sorted: 'list', list: 'list', dict: 'dict', set: 'set' },
        modules: {
            math: L('sqrt(x):float|pow(x, y):float|floor(x):int|ceil(x):int|fabs(x):float|factorial(n):int|gcd(a, b):int|isqrt(n):int|log(x):float|log10(x):float|log2(x):float|exp(x):float|sin(x):float|cos(x):float|tan(x):float|pi:float|e:float|inf:float'),
            random: L('randint(a, b):int|random():float|choice(seq):object|shuffle(seq):None|uniform(a, b):float|sample(population, k):list|seed(a):None|randrange(start, stop):int'),
            time: L('time():float|sleep(secs):None|perf_counter():float|strftime(format):str'),
            datetime: L('datetime:class|date:class|timedelta:class'),
            collections: L('Counter:class|defaultdict:class|deque:class|OrderedDict:class|namedtuple(name, fields):type'),
            itertools: L('permutations(iterable):iterator|combinations(iterable, r):iterator|product(*iterables):iterator|accumulate(iterable):iterator'),
            sys: L('argv:list|exit():None|stdin:file|stdout:file|setrecursionlimit(n):None|maxsize:int'),
            os: L('getcwd():str|listdir(path):list|path:module'),
            json: L('dumps(obj):str|loads(s):object'), re: L('match(pattern, s):Match|search(pattern, s):Match|findall(pattern, s):list|sub(pattern, repl, s):str|split(pattern, s):list')
        },
        builtins: L('abs(x):number|all(iterable):bool|any(iterable):bool|bin(x):str|bool(x):bool|chr(i):str|dict():dict|divmod(a, b):tuple|enumerate(iterable):iterator|filter(function, iterable):iterator|float(x):float|format(value, spec):str|input(prompt):str|int(x):int|isinstance(obj, type):bool|len(s):int|list(iterable):list|map(function, iterable):iterator|max(iterable):object|min(iterable):object|open(file, mode):file|ord(c):int|pow(x, y):number|print(*objects):None|range(stop):range|reversed(seq):iterator|round(number, ndigits):number|set(iterable):set|sorted(iterable):list|str(obj):str|sum(iterable):number|super():object|tuple(iterable):tuple|type(obj):type|zip(*iterables):iterator'),
        keywords: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield',
        snippets: [['main', 'if __name__', 'if __name__ == "__main__":\n    ', 0], ['init', '__init__', 'def __init__(self):\n        ', 0], ['fori', 'vòng lặp for', 'for i in range():\n    ', 7]]
    };

    var sql = {
        keywords: 'SELECT FROM WHERE GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET TOP DISTINCT AS AND OR NOT NULL IS IN LIKE BETWEEN EXISTS JOIN INNER LEFT RIGHT FULL OUTER CROSS ON UNION ALL INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX DATABASE DROP ALTER ADD COLUMN PRIMARY KEY FOREIGN REFERENCES UNIQUE CHECK DEFAULT AUTO_INCREMENT IDENTITY INT VARCHAR NVARCHAR CHAR DATE DATETIME DECIMAL FLOAT TEXT BOOLEAN USE SHOW DESCRIBE EXPLAIN BEGIN COMMIT ROLLBACK SAVEPOINT PROCEDURE FUNCTION TRIGGER RETURNS DECLARE DELIMITER CASE WHEN THEN ELSE END IF WHILE WITH OVER PARTITION GO',
        functions: L('COUNT(expr)|SUM(expr)|AVG(expr)|MIN(expr)|MAX(expr)|ROUND(x, d)|CONCAT(a, b)|SUBSTRING(s, start, len)|UPPER(s)|LOWER(s)|LENGTH(s)|TRIM(s)|REPLACE(s, from, to)|COALESCE(a, b)|IFNULL(a, b)|ISNULL(a, b)|NOW()|CURDATE()|GETDATE()|YEAR(date)|MONTH(date)|DAY(date)|DATEDIFF(a, b)|CAST(x AS type)|CONVERT(type, x)|ROW_NUMBER()|RANK()|DENSE_RANK()')
    };

    var html = {
        tags: 'div a abbr article aside audio b blockquote body br button canvas caption code col colgroup dd details dialog dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hr html i iframe img input label legend li link main mark meta nav ol optgroup option p pre progress script section select small source span strong style sub summary sup svg table tbody td template textarea tfoot th thead title tr u ul video',
        voids: ' area base br col embed hr img input link meta source track wbr ',
        attrs: 'class id style title hidden tabindex onclick oninput onchange data- aria-label role',
        tagAttrs: { a: 'href target rel download', img: 'src alt width height loading', input: 'type name value placeholder required checked disabled min max step', button: 'type disabled', form: 'action method autocomplete', label: 'for', link: 'rel href type', script: 'src type defer async', meta: 'charset name content', td: 'colspan rowspan', th: 'colspan rowspan scope', select: 'name multiple', option: 'value selected', textarea: 'name rows cols placeholder', video: 'src controls autoplay loop muted poster', audio: 'src controls autoplay loop', iframe: 'src width height sandbox', source: 'src type' }
    };
    var css = {
        props: 'align-content align-items align-self animation background background-color background-image background-position background-repeat background-size border border-bottom border-collapse border-color border-left border-radius border-right border-style border-top border-width bottom box-shadow box-sizing color column-gap content cursor display filter flex flex-basis flex-direction flex-grow flex-shrink flex-wrap float font font-family font-size font-style font-weight gap grid grid-column grid-row grid-template-areas grid-template-columns grid-template-rows height justify-content justify-items left letter-spacing line-height list-style margin margin-bottom margin-left margin-right margin-top max-height max-width min-height min-width object-fit opacity order outline overflow overflow-x overflow-y padding padding-bottom padding-left padding-right padding-top pointer-events position right row-gap text-align text-decoration text-overflow text-shadow text-transform top transform transition user-select vertical-align visibility white-space width word-break z-index',
        common: 'auto inherit initial none unset',
        values: {
            display: 'block inline inline-block flex inline-flex grid inline-grid table contents none', position: 'static relative absolute fixed sticky',
            'text-align': 'left center right justify', 'justify-content': 'flex-start center flex-end space-between space-around space-evenly',
            'align-items': 'stretch flex-start center flex-end baseline', 'flex-direction': 'row row-reverse column column-reverse', 'flex-wrap': 'nowrap wrap wrap-reverse',
            cursor: 'pointer default text move not-allowed grab', 'font-weight': 'normal bold 100 300 400 500 600 700 900', overflow: 'visible hidden scroll auto',
            'white-space': 'normal nowrap pre pre-wrap pre-line', 'box-sizing': 'border-box content-box', 'object-fit': 'contain cover fill none scale-down',
            'text-transform': 'none uppercase lowercase capitalize', 'text-decoration': 'none underline line-through overline',
            color: 'black white red green blue gray orange yellow purple transparent currentColor inherit', 'background-color': 'black white red green blue gray orange yellow purple transparent inherit'
        }
    };

    var arr = 'length:number|push(item)|pop()|shift()|unshift(item)|slice(start, end)|splice(start, count)|concat(other)|indexOf(item)|includes(item)|join(sep)|reverse()|sort(compare)|map(fn)|filter(fn)|reduce(fn, init)|forEach(fn)|find(fn)|findIndex(fn)|some(fn)|every(fn)|flat()';
    var jstr = 'length:number|charAt(i)|charCodeAt(i)|includes(s)|indexOf(s)|lastIndexOf(s)|slice(start, end)|substring(start, end)|split(sep)|replace(a, b)|replaceAll(a, b)|toUpperCase()|toLowerCase()|trim()|startsWith(s)|endsWith(s)|padStart(n, c)|repeat(n)|match(re)';
    var elem = 'textContent|innerHTML|innerText|value|checked|style|classList|className|id|children|parentNode|addEventListener(type, fn)|removeEventListener(type, fn)|appendChild(node)|append(node)|remove()|setAttribute(name, value)|getAttribute(name)|querySelector(selector)|querySelectorAll(selector)|focus()|click()';
    var js = {
        string: L(jstr), array: L(arr), element: L(elem),
        member: L('length|toString()|' + arr.replace('length:number|', '') + '|' + elem),
        objects: {
            console: L('log(data)|error(data)|warn(data)|info(data)|table(data)|clear()'),
            document: L('getElementById(id)|querySelector(selector)|querySelectorAll(selector)|getElementsByClassName(name)|createElement(tag)|createTextNode(text)|addEventListener(type, fn)|body|head|title'),
            window: L('addEventListener(type, fn)|innerWidth|innerHeight|location|localStorage|setTimeout(fn, ms)|alert(message)|open(url)|scrollTo(x, y)'),
            Math: L('abs(x)|max(a, b)|min(a, b)|floor(x)|ceil(x)|round(x)|random()|sqrt(x)|pow(x, y)|trunc(x)|PI'),
            JSON: L('parse(text)|stringify(value)'), localStorage: L('getItem(key)|setItem(key, value)|removeItem(key)|clear()'),
            Object: L('keys(obj)|values(obj)|entries(obj)|assign(target, source)|freeze(obj)'), Array: L('from(iterable)|isArray(value)|of(items)'),
            Promise: L('all(list)|race(list)|resolve(value)|reject(reason)'), Number: L('parseInt(s)|parseFloat(s)|isInteger(x)|isNaN(x)|MAX_SAFE_INTEGER')
        },
        keywords: 'async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return super switch this throw true try typeof undefined var while yield fetch setTimeout setInterval parseInt parseFloat alert prompt',
        snippets: [['clg', 'console.log', 'console.log();', 2], ['fun', 'function', 'function () {\n}', 6], ['fori', 'vòng lặp for', 'for (let i = 0; i < ; i++) {\n}', 12]]
    };

    var r = {
        functions: L('abline(a, b)|abs(x)|apply(X, MARGIN, FUN)|as.character(x)|as.numeric(x)|as.factor(x)|barplot(height)|boxplot(x)|c(...)|cat(...)|cbind(...)|ceiling(x)|colnames(x)|colMeans(x)|cor(x, y)|cumsum(x)|data.frame(...)|diff(x)|factor(x)|floor(x)|for|head(x, n)|hist(x)|ifelse(test, yes, no)|is.na(x)|lapply(X, FUN)|legend(position, legend)|length(x)|library(package)|lines(x, y)|list(...)|lm(formula, data)|log(x)|matrix(data, nrow, ncol)|max(x)|mean(x)|median(x)|merge(x, y)|min(x)|names(x)|nrow(x)|ncol(x)|order(x)|par(...)|paste(...)|paste0(...)|plot(x, y)|print(x)|quantile(x)|rbind(...)|read.csv(file)|readline(prompt)|rep(x, times)|return(x)|rnorm(n)|round(x, digits)|rownames(x)|sapply(X, FUN)|sd(x)|seq(from, to)|set.seed(seed)|sort(x)|source(file)|sqrt(x)|str(object)|subset(x, condition)|sum(x)|summary(object)|t(x)|table(x)|tail(x, n)|toupper(x)|tolower(x)|unique(x)|var(x)|which(x)|which.max(x)|which.min(x)|write.csv(x, file)|install.packages(pkg)'.replace('|for|', '|')),
        keywords: 'function if else for while repeat break next TRUE FALSE NULL NA in',
        datasets: 'iris mtcars swiss airquality women trees cars faithful ToothGrowth PlantGrowth'
    };

    var api = { java: java, cpp: cpp, python: python, sql: sql, html: html, css: css, js: js, r: r };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CodeHintData = api;
})(typeof window !== 'undefined' ? window : this);
