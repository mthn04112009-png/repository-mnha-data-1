#include <bits/stdc++.h>
using namespace std;


main() {
 char x[100000],*p = x;
 scanf("%[^\n]",x); //gets(x); --> getline(cin,x);

   D:
        if (*p == ' ') {p++;goto D;}
        if (*p==0) goto K;
        cout << char(toupper(*p++)); goto T;
   T:
        if (*p == ' ') {p++;cout<<" ";goto D;}
        if (*p==0) goto K;
        cout << char(tolower(*p++)); goto T;
   K:
        return 0;
}
