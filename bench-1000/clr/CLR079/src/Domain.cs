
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
class ByLength:IComparer<string>{public int Compare(string a,string b)=>a.Length==b.Length?StringComparer.OrdinalIgnoreCase.Compare(a,b):a.Length.CompareTo(b.Length);}
public static object Evaluate(int n, string s){
return string.Join("|",new SortedSet<string>(new[]{s,s.ToUpperInvariant(),"APP","ab"},new ByLength()));
}
}
