
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Diagnostics;
using System.Linq.Expressions;
using System.Xml;
public static class Work {
static DateTime Adjust(DateTime x){while(x.DayOfWeek==DayOfWeek.Saturday||x.DayOfWeek==DayOfWeek.Sunday)x=x.AddDays(1);return x;}
public static object Evaluate(int n, string s){
return Adjust(CalendarData.Anchor().AddDays(n)).ToString("yyyy-MM-dd");
}
}
