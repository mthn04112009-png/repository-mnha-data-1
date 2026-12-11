#include <bits/stdc++.h>
using namespace std;
typedef pair<double, double> diem;
#define x first
#define y second
double kc(diem A, diem B) {
    double dx = A.x - B.x, dy = A.y - B.y;
    return sqrt(dx * dx + dy * dy);
}
int main() {
    diem A, B, C, M;
    cin >> A.x >> A.y >> B.x >> B.y >> C.x >> C.y;
    M = {(A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3};
    double eps = 1e-5, k = kc(A, M) + kc(B, M) + kc(C, M), d = 10;
    while (d > eps) {
        diem Next[] = {
            {M.x - d, M.y}, {M.x + d, M.y},
            {M.x, M.y - d}, {M.x, M.y + d},
            {M.x - d, M.y - d}, {M.x + d, M.y - d},
            {M.x - d, M.y + d}, {M.x + d, M.y + d}
        };
        bool improved = false;
        for (diem N : Next) {
            double z = kc(A, N) + kc(B, N) + kc(C, N);
            if (z < k) {
                k = z;
                M = N;
                improved = true;
                break;
            }
        }
        if (!improved) d /= 2;
    }
    cout << fixed << setprecision(6) << M.x << " " << M.y;
    return 0;
}
