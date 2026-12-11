#include <bits/stdc++.h>
using namespace std;
typedef pair<double, double> Diem;
#define x first
#define y second
double bpkc(Diem A, Diem B) {
    return (A.x - B.x) * (A.x - B.x) + (A.y - B.y) * (A.y - B.y);
}
int main() {
    Diem A, B, C, M;
    double e = 1e-4;
    cin >> A.x >> A.y >> B.x >> B.y >> M.x >> M.y;
    while (abs(A.x - B.x) > e || abs(A.y - B.y) > e) {
        C = {(A.x + B.x) / 2, (A.y + B.y) / 2};
        (bpkc(A, M) > bpkc(B, M)) ? A = C : B = C;
    }
    cout << setprecision(4) << fixed << A.x << " " << A.y;
    return 0;
}
