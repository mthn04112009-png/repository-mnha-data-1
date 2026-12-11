#include <bits/stdc++.h>
using namespace std;


long find(long a[], long n) {
  long C[n + 5] = {-1};
  C[0] = a[0];
  long res = a[0];
  for (long i = 1; i < n; i++) {
      C[i] = max(C[i - 1], 0L) + a[i];
      res = max(res, C[i]);
  }
  return res;
}


int main() {
   long n;
    cin >> n;
    long a[n + 5];
    for (long i = 0; i < n; i++) {
        cin >> a[i];
    }
    cout << find(a, n);
    return 0;
}
