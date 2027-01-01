#define API __declspec(dllexport)
API int monthDays(int year,int month){
    switch(month) {
        case 2: return 28+(year%4==0&&(year%100!=0||year%400==0));
        case 4:case 6:case 9:case 11:return 30;
        case 1:case 3:case 5:case 7:case 8:case 10:case 12:return 31;
        default:return -1;
    }
}
