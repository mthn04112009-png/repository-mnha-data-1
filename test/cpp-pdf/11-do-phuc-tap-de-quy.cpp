#include <bits/stdc++.h>
using namespace std;

long gt(int n) {
     return n ? n * gt(n-1) : 1;
}

double Pow1(double x, int n) {
    return n ? pow(x,n-1):1;
}

double Pow2(double x, int n) {
    if (n==0) return 1;
    double t = Pow2(x,n/2);
     return n%2? t*t*x:t*t;
}

int gcd2(int a,int b) {
    return b? gcd2(b,a%b):a;
}

double myFunc(double x, int n) {
  if (n==0) return x;
    double s =x;
    for (int i = 1; i<=n;i+=2) {
      s += (s-i)*(x+i);
    }
    return s + myFunc(x-1,n/2)*myFunc(x+n,n/2);
}

int main() {
    cout << gt(10) << "\n";
    cout << Pow1(2, 10) << "\n";
    cout << Pow2(2, 10) << " " << Pow2(3, 5) << "\n";
    cout << gcd2(48, 18) << " " << gcd2(17, 5) << "\n";
    cout << myFunc(1.5, 5) << "\n";
}
