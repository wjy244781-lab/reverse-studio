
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
public static int Minimum=>0;
public static object Evaluate(int n, string s){
var orders=Store.Load(n);return string.Join("/",orders.Where(o=>o.Qty>=Minimum).GroupBy(o=>o.Branch).OrderBy(g=>g.Key).Select(g=>g.Key+":"+g.Sum(o=>o.Qty)));
}
}
