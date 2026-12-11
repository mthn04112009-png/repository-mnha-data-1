#include <bits/stdc++.h>
using namespace std;

int x[1000],n,dem;
map<int,int> A,B,C;

//bool datduoc(int k,int t) {
// for (int i = 1;i<k;i++) {
//   if (x[i]==t) return 0;
//       if (k-i==abs(t-x[i])) return 0;
// }
// return 1;
//}

void TRY(int k) {
     if (k-1==n) {
         dem++;
//       for (int i = 1;i<=n;i++) cout << complex<int>(i,x[i]) << (i==n?"\n":" ");
     }

     for(int t = 1;t<=n;t++) {
        if (C[t]==0 && A[k-t]==0 && B[k+t]==0) {
            x[k]=t;
            C[t] = A[k-t]=B[k+t]=1;
            TRY(k+1);
            C[t] = A[k-t]=B[k+t]=0;
        }

    }
}




main() {
    cin >> n;
    TRY(1);
    cout << dem;
}
