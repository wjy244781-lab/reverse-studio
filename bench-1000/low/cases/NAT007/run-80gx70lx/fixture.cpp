#define API extern "C" __declspec(dllexport)
template<class T> void insert(T *a,int n,T value){
    int lo=0,hi=n;while(lo<hi){int mid=(lo+hi)/2;if(a[mid]<value)lo=mid+1;else hi=mid;}
    for(int i=n;i>lo;--i) a[i]=a[i-1];a[lo]=value;
}
API void small(short *a,int n,short v){insert(a,n,v);}
API void large(long long *a,int n,long long v){insert(a,n,v);}
