#include <bits/stdc++.h>
using namespace std;

long step(int n) {
    long C[n+1];
    C[0] = 1;
    C[1] = 1;
    if (n >= 2) C[2] = C[1] + C[0];
    if (n >= 3) C[3] = C[2] + C[1] + C[0];
    for (int i = 4;i<=n;i++) {
        C[i] = C[i-1] + C[i-2] + C[i-3];
    }
    return C[n];
}


main() {
    int n;cin>>n;
    cout << step(n);
}
