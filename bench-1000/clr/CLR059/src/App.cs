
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
static IEnumerable<string> Zip<A,B>(IEnumerable<A> a,IEnumerable<B> b){using(var x=a.GetEnumerator())using(var y=b.GetEnumerator())while(x.MoveNext()&&y.MoveNext())yield return x.Current+"="+y.Current;}
public static object Evaluate(int n, string s){
return string.Join("/",Zip(s,Enumerable.Range(n,4)));
}
}

public static class App {
    public static int Main(string[] args){
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        int n = int.Parse(args[0]);
        Console.WriteLine(Work.Evaluate(n, args[1]));
        return n < 0 ? 3 : 0;
    }
}
