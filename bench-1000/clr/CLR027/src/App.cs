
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
static void Pick(string a,string p,int k,List<string> all){if(k==0){all.Add(p);return;}for(int i=0;i<=a.Length-k;i++)Pick(a.Substring(i+1),p+a[i],k-1,all);}
public static object Evaluate(int n, string s){
var results=new List<string>();Pick("ABCDE","",Math.Abs(n)%4+1,results);return string.Join(",",results);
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
