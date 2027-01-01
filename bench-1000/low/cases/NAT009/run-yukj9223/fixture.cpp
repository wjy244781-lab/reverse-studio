#define API extern "C" __declspec(dllexport)
struct Pair { int value, derivative; };
API void evaluate(Pair *out,const int *coeff,int count,int x){
    int v=0,d=0;
    for(int i=count-1;i>=0;i--){d=d*x+v;v=v*x+coeff[i];}
    *out = Pair{v,d};
}
