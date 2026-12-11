#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m, k;
    cin >> n >> m >> k;
    int res = 0;
    int a[m+1] = {0}; // 0..m-1 or 0..m
    while (n--) {
        int L, R;
        cin >> L >> R;
        a[L]++;
        a[R]--;
    }
    partial_sum(a, a + m, a);
    for (auto x : a) {
        if (x >= k) res++;
    }
    cout << res;
    return 0;
}
