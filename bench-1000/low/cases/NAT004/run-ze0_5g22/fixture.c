#define API __declspec(dllexport)
typedef struct Task {int hours,workers; const struct Task *left,*right;} Task;
API int workload(const Task *t) {
    return t ? t->hours*t->workers + workload(t->left) + workload(t->right) : 0;
}
