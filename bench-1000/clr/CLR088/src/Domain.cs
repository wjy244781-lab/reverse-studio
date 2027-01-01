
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
static (int min,int max,int total) Range(int n){int lo=Math.Min(0,n),hi=Math.Max(0,n);return (lo,hi,(hi+lo)*(hi-lo+1)/2);}
public static object Evaluate(int n, string s){
var (min,max,total)=Range(n);return $"{min}..{max}={total}";
}
}
