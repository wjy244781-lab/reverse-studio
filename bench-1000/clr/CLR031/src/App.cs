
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
interface ISign{string View();}interface IHex{string View();}class Token:ISign,IHex{int x;public Token(int n){x=n;}string ISign.View()=>Math.Sign(x).ToString();string IHex.View()=>x.ToString("X");}
public static object Evaluate(int n, string s){
var t=new Token(n);return ((ISign)t).View()+":"+((IHex)t).View();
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
