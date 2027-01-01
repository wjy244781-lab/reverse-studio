#define API __declspec(dllexport)
static int bound(const int *a,int n,int target,int upper) {
    int lo=0, hi=n;
    while(lo<hi){
        int mid=lo+(hi-lo)/2;
        if(a[mid]<target || (upper && a[mid]==target)) lo=mid+1;
        else hi=mid;
    }
    return lo;
}
API int occurrences(const int *a,int n,int x) {
    return bound(a,n,x,1)-bound(a,n,x,0);
}
