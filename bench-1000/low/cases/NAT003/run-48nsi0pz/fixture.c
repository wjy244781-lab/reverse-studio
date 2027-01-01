#define API __declspec(dllexport)
API int peak(const int *a,int n,int *first,int *last) {
    if(n<=0) return 0;
    int sum=a[0], best=sum, pos=0; *first=*last=0;
    for(int i=1;i<n;i++){
        if(sum<0){pos=i;sum=0;} sum+=a[i];
        if(sum>best){best=sum;*first=pos;*last=i;}
    }
    return best;
}
