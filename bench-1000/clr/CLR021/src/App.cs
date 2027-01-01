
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
static char[] Sort(char[] a){if(a.Length<2)return a;int m=a.Length/2;var b=Sort(a.Take(m).ToArray());var c=Sort(a.Skip(m).ToArray());int i=0,j=0;for(int k=0;k<a.Length;k++)a[k]=j==c.Length||(i<b.Length&&b[i]<c[j])?b[i++]:c[j++];return a;}
public static object Evaluate(int n, string s){
return new string(Sort(s.ToCharArray()));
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
