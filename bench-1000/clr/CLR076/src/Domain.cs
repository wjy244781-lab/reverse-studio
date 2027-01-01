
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
static async Task<int> Total(int x){await Task.Yield();int a=await Task.FromResult(x*x);return a+x;}
public static object Evaluate(int n, string s){
return Total(n).GetAwaiter().GetResult();
}
}
