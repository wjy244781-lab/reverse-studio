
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
static IEnumerable<int> Sequence(StringBuilder b){try{for(int i=0;i<10;i++)yield return i;}finally{b.Append("done");}}
public static object Evaluate(int n, string s){
var b=new StringBuilder();foreach(int i in Sequence(b)){b.Append(i);if(i>=Math.Abs(n))break;}return b.ToString();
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
