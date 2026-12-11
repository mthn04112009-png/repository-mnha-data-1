#include <bits/stdc++.h>
using namespace std;
main() {
 //HS LAM
    int a,b;
    cin >> a >> b;
    while(a!=b) {
      if (a>b) {
         a = a-b;
      } else {
          b = b-a;
      }
    }
    cout << a;
}
