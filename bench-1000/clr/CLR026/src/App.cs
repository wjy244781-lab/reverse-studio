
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

public static object Evaluate(int n, string s){
int limit=7+Math.Abs(n);int[] w={2,3,5,8},v={3,5,11,13};int[] d=new int[limit+1];for(int i=0;i<w.Length;i++)for(int j=limit;j>=w[i];j--)d[j]=Math.Max(d[j],v[i]+d[j-w[i]]);return d[limit];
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
