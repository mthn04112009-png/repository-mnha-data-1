#include<bits/stdc++.h>
using namespace std;
int C[105][105] = {},n,m;
string x,y;
void TRACE(int n,int m){
    if(C[n][m] == 0) return;
    while(C[n][m] == C[n-1][m]) n--;
    while(C[n][m] == C[n][m-1]) m--;
    TRACE(n-1,m-1);
    cout << x[n];
}
int main(){
    cin >> x; n= x.size(); x = "$" + x;
    cin >> y; m = y.size(); y = "$" + y;
    for(int i=1;i<=n;i++)
    for(int j=1;j<=m;j++) C[i][j] = x[i] == y[j] ? 1+C[i-1][j-1] : max(C[i-1][j],C[i][j-1]);
    cout << C[n][m] << "\n";
    TRACE(n,m);
}
