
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
static IEnumerable<string> Chunks(string t,int size){for(int i=0;i<t.Length;i+=size)yield return t.Substring(i,Math.Min(t.Length-i,size));}
public static object Evaluate(int n, string s){
return string.Join("/",Chunks(s,3));
}
}
