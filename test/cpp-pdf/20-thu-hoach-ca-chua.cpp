#include<bits/stdc++.h>
using namespace std;
int n,k,res=0;
main() {
    cin>> n>> k;
    int a[n];
    for (int i= 0;i<n;i++) cin>> a[i];


    sort(a,a+n,greater<int>());
    for (int i= 0;i<n;i++) {
        if (a[i]>i*k) res+=a[i]-i*k;

    }
    cout<< res;
}
