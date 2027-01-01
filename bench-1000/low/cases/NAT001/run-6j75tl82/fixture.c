#define API __declspec(dllexport)
API int price(int age, int n, int weekend){
    if(age<0 || n<=0 || n>80) return -1;
    int unit=age<6 ? 0 : (age<18 ? 42 : (age>=60? 53:80));
    if(weekend) unit+=5;
    return (unit*n*(n>=20?75:n>=10?85:100)+50)/100;
}
