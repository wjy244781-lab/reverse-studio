#define API extern "C" __declspec(dllexport)
struct Ring {
    int values[32], head, tail;
    bool push(int v){int p=(tail+1)%32;if(p==head)return false;values[tail]=v;tail=p;return true;}
    bool pop(int& v){if(head==tail)return false;v=values[head];head=(head+1)%32;return true;}
};
API int enqueue(Ring *r,int x){return r->push(x);}
API int dequeue(Ring *r,int *out){return r->pop(*out);}
