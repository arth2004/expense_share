#include <bits/stdc++.h>
using namespace std;

bool is_balanced(const string &s){
    int bal = 0;
    for(char c: s){
        bal += (c=='0') ? 1 : -1;
        if(bal < 0) return false;
    }
    return bal == 0;
}

int max_keepable_ones_with_balance(const string &suf, int bal0){
    int bal = bal0, kept = 0;
    for(char c: suf){
        if(c == '0') ++bal;
        else if(bal > 0){ --bal; ++kept; }
    }
    return kept;
}

int solve_one_case(int N, const string &S){
    if(is_balanced(S)) return 0;
    vector<int> pref0(N+1,0), pref1(N+1,0), prefBal(N+1,0), prefMinBal(N+1,0), maxOnesPrefix(N+1,0);
    for(int i=0;i<N;i++){
        pref0[i+1] = pref0[i] + (S[i]=='0');
        pref1[i+1] = pref1[i] + (S[i]=='1');
        prefBal[i+1] = prefBal[i] + (S[i]=='0' ? 1 : -1);
        prefMinBal[i+1] = i==0 ? prefBal[1] : min(prefMinBal[i], prefBal[i+1]);
        maxOnesPrefix[i+1] = max(maxOnesPrefix[i], pref1[i+1]);
    }
    for(int p=0;p<=N;p++){
        if(prefMinBal[p] < 0) continue;
        int zeros_prefix = pref0[p], ones_prefix = pref1[p];
        int zeros_suffix = pref0[N] - pref0[p], ones_suffix = pref1[N] - pref1[p];
        string suf = S.substr(p);
        int min_keep = maxOnesPrefix[p];
        auto try_zkp = [&](int zkp)->bool{
            if(zkp < min_keep || zkp > zeros_prefix) return false;
            int ones_kept_suffix = zkp + zeros_suffix - ones_prefix;
            if(ones_kept_suffix < 0 || ones_kept_suffix > ones_suffix) return false;
            int bal0 = zkp - ones_prefix;
            if(bal0 < 0) return false;
            int maxk = max_keepable_ones_with_balance(suf, bal0);
            return ones_kept_suffix <= maxk;
        };
        if(try_zkp(min_keep)) return 1;
        if(try_zkp(zeros_prefix)) return 1;
    }
    return 2;
}

int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int T;
    if(!(cin>>T)) return 0;
    while(T--){
        int N; string S;
        cin>>N>>S;
        cout<<solve_one_case(N,S)<<"\n";
    }
    return 0;
}
