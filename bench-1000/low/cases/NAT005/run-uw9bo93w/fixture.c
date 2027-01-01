#define API __declspec(dllexport)
API int interpolate(const int *data,int n,int x){
    if(n==0) return -1;
    if(x<=0) return data[0];
    int left=x/100;
    if(left>=n-1) return data[n-1];
    int weight=x%100;
    return (data[left]*(100-weight)+data[left+1]*weight)/100;
}
