#include <bits/stdc++.h>
using namespace std;
long myfunc(long a, long b) { return a > b ? a : b; }
int main() {
    long n, res = 0;
    cin >> n;
    vector<long> a(n), L(n), R(n);
    for (auto &x : a) cin >> x;
    partial_sum(a.begin(), a.end(), L.begin(), myfunc);
    partial_sum(a.rbegin(), a.rend(), R.rbegin(), myfunc);
    for (int i = 1; i < n - 1; i++) {
        res += max(min(L[i-1], R[i+1]) - a[i], 0L);
    }
    cout << res;
    return 0;
}
