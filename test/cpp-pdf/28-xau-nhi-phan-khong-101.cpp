#include <bits/stdc++.h>
using namespace std;
long mod = 1e9+7;
long find(long n) {
  long A[n+5] = {0,1,2};
    long B[n+5] = {0,1,2};
    long C[n+5] = {0,2,4};
    for (int i = 3;i<=n;i++) {
        A[i] = C[i-1];
        B[i] = (B[i-1]+ A[i-2]) % mod;
        C[i] = (A[i]+B[i]) % mod;
    }
    return C[n] >= 0? C[n]: mod+C[n];
}

main() {
    long n;
    cin >> n;
    cout << find(n);
}
