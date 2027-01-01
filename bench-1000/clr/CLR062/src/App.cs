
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
struct Pair{int a,b;public Pair(int x,int y){a=x;b=y;}public void Deconstruct(out int x,out int y){x=a;y=b;}}
public static object Evaluate(int n, string s){
var tuple=new Pair(n,4);var (x,y)=tuple;(x,y)=(y,x);return x+"-"+y;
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
