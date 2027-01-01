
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
var st=new Stack<char>();int mx=0;foreach(char c in "("+s+")"){if(c=='('||c=='a'){st.Push(c);mx=Math.Max(mx,st.Count);}else if(c==')'||c=='b'){if(st.Count==0)return "missing";st.Pop();}}return st.Count==0?mx.ToString():"open";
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
