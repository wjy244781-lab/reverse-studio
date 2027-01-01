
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
public static int PageSize=>2;
public static object Evaluate(int n, string s){
return string.Join(",",Stock.Items().Where(x=>x.Weight>=n).OrderByDescending(x=>x.Weight).Skip(n<0?1:0).Take(PageSize).Select(x=>x.Label));
}
}
