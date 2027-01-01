"""Ten independently written small computation libraries. Original DLLs are never loaded."""

examples = []


def example(title, code, cpp=False, opt="/O2"):
    prefix = (
        '#define API extern "C" __declspec(dllexport)'
        if cpp
        else "#define API __declspec(dllexport)"
    )
    examples.append((title, prefix + "\n" + code.strip(), ".cpp" if cpp else ".c", opt))


example(
    "C · 票价分段折扣及人数上限",
    """
API int price(int age, int n, int weekend){
    if(age<0 || n<=0 || n>80) return -1;
    int unit=age<6 ? 0 : (age<18 ? 42 : (age>=60? 53:80));
    if(weekend) unit+=5;
    return (unit*n*(n>=20?75:n>=10?85:100)+50)/100;
}
""",
)
example(
    "C · 有序数据的左右边界查找",
    """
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
""",
    opt="/Od",
)
example(
    "C · 最大连续区间及位置追踪",
    """
API int peak(const int *a,int n,int *first,int *last) {
    if(n<=0) return 0;
    int sum=a[0], best=sum, pos=0; *first=*last=0;
    for(int i=1;i<n;i++){
        if(sum<0){pos=i;sum=0;} sum+=a[i];
        if(sum>best){best=sum;*first=pos;*last=i;}
    }
    return best;
}
""",
)
example(
    "C · 带权树的递归费用结算",
    """
typedef struct Task {int hours,workers; const struct Task *left,*right;} Task;
API int workload(const Task *t) {
    return t ? t->hours*t->workers + workload(t->left) + workload(t->right) : 0;
}
""",
    opt="/O1",
)
example(
    "C · 线性插值与样本裁剪",
    """
API int interpolate(const int *data,int n,int x){
    if(n==0) return -1;
    if(x<=0) return data[0];
    int left=x/100;
    if(left>=n-1) return data[n-1];
    int weight=x%100;
    return (data[left]*(100-weight)+data[left+1]*weight)/100;
}
""",
)
example(
    "C · 日历闰年与月末天数",
    """
API int monthDays(int year,int month){
    switch(month) {
        case 2: return 28+(year%4==0&&(year%100!=0||year%400==0));
        case 4:case 6:case 9:case 11:return 30;
        case 1:case 3:case 5:case 7:case 8:case 10:case 12:return 31;
        default:return -1;
    }
}
""",
)
example(
    "C++ · 函数模板与两种数值类型的折半插入",
    """
template<class T> void insert(T *a,int n,T value){
    int lo=0,hi=n;while(lo<hi){int mid=(lo+hi)/2;if(a[mid]<value)lo=mid+1;else hi=mid;}
    for(int i=n;i>lo;--i) a[i]=a[i-1];a[lo]=value;
}
API void small(short *a,int n,short v){insert(a,n,v);}
API void large(long long *a,int n,long long v){insert(a,n,v);}
""",
    True,
    "/Od",
)
example(
    "C++ · 环形缓冲区的进出队与溢出检测",
    """
struct Ring {
    int values[32], head, tail;
    bool push(int v){int p=(tail+1)%32;if(p==head)return false;values[tail]=v;tail=p;return true;}
    bool pop(int& v){if(head==tail)return false;v=values[head];head=(head+1)%32;return true;}
};
API int enqueue(Ring *r,int x){return r->push(x);}
API int dequeue(Ring *r,int *out){return r->pop(*out);}
""",
    True,
)
example(
    "C++ · 多项式求值与导数并行累积",
    """
struct Pair { int value, derivative; };
API void evaluate(Pair *out,const int *coeff,int count,int x){
    int v=0,d=0;
    for(int i=count-1;i>=0;i--){d=d*x+v;v=v*x+coeff[i];}
    *out = Pair{v,d};
}
""",
    True,
)
example(
    "C++ · 报表字段引号与分隔符状态机",
    """
enum class State { Field, Quoted, Closing };
API int columns(const char *line){
    State s=State::Field; int n=1;
    for(;*line;line++){
        switch(s){
            case State::Field:
                if(*line=='"') s=State::Quoted;
                else if(*line==',') n++;
                break;
            case State::Quoted:if(*line=='"')s=State::Closing;break;
            case State::Closing:
                if(*line=='"') s=State::Quoted;
                else if(*line==','){n++;s=State::Field;}
                else return -1;
        }
    }
    return s==State::Quoted ? -1:n;
}
""",
    True,
    "/Od",
)
