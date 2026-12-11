#include <bits/stdc++.h>
using namespace std;

int main() {
   list<int> A[100005];
    long long n, res = 0, a, b;
    priority_queue<int> pq;


    scanf("%lld", &n);
    while (n--) {
      scanf("%lld %lld", &a, &b);
        A[a].push_back(b);
    }


    for (int i = 100000; i > 0; i--) {
        for (auto x : A[i]) pq.push(x);

        if (!pq.empty()) {
            res += pq.top();
            pq.pop();
        }
    }


    printf("%lld", res);
    return 0;
}
