#include <bits/stdc++.h>
#define zuno main
#define ll long long
#define endl "\n"
#define MOD 1000000007
using namespace std;
int a[101],L[10001];
int zuno() {
   ios_base::sync_with_stdio(false);cin.tie(0);cout.tie(0);
    int n,q;
    cin>>n>>q;
    memset(L,0,sizeof(L));
    L[0] = 1;
    for(int i=1;i<=n;i++) cin>>a[i];
    for(int i=1;i<=n;i++){
        for(int j=a[i];j<=10000;j++){
            if(L[j-a[i]]!=0){
               if(L[j]==0) L[j] = L[j-a[i]]+1;
                else L[j] = min(L[j],L[j-a[i]]+1);
            }
        }
    }
    for(int i=1;i<=q;i++){
        int x;
        cin>>x;
        if(L[x]!=0) cout<<L[x]-1<<endl;
        else cout<<-1<<endl;
    }
    return 0;
}
