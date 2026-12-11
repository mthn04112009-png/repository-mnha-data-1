#include <bits/stdc++.h>
using namespace std;
main() {
    //THAY CODE
    B1:
      int a,b;
      cout <<"a = ";cin >> a;
      cout <<"b = ";cin >> b;
    B2:
      if (a-b) {
          a>b?a-=b:b-=a;
          goto B2;
      }
    B3:
      cout <<"UCLN "<<a;
}
