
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
struct Scaled{decimal x;public static implicit operator Scaled(int n)=>new Scaled{x=n/2m};public static explicit operator int(Scaled a)=>(int)Math.Round(a.x);public static Scaled operator *(Scaled a,int b)=>new Scaled{x=a.x*b};}
public static object Evaluate(int n, string s){
Scaled a=n;return ((int)(a*3)).ToString();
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
