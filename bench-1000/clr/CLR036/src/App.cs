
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
class Ticket:IDisposable{StringBuilder b;public Ticket(StringBuilder builder){b=builder;b.Append("open/");}public void Dispose(){b.Append("/close");}}
public static object Evaluate(int n, string s){
var log=new StringBuilder();try{using(var x=new Ticket(log)){if(n<0)throw new InvalidOperationException();log.Append("ok");}}catch(InvalidOperationException){log.Append("error");}finally{log.Append("!");}return log.ToString();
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
