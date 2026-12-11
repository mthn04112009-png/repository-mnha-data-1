#include <bits/stdc++.h>
using namespace std;
int main() {
    char x[10000], *q = x;
    scanf("%s", x);
    int d[126] = {0}; // 'a'->97; 'z'->122;
    for (char *p = x; *p != '\0'; p++) d[*p]++;
    for (char c = 'a'; c <= 'z'; c++) {
        while (d[c]--) *q++ = c;
    }
    printf("%s", x);
    return 0;
}
