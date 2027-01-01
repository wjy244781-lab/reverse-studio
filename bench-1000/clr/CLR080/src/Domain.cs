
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
static List<B> ConvertList<A,B>(IEnumerable<A> xs,Func<A,B> op){var b=new List<B>();foreach(var x in xs)b.Add(op(x));return b;}
public static object Evaluate(int n, string s){
return string.Join(",",ConvertList(new[]{n,2,-7},Math.Abs));
}
}
