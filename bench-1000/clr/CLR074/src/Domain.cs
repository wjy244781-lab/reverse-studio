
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
public class BadStock:Exception{public int Count{get;}public BadStock(int n):base("negative"){Count=n;}}
public static object Evaluate(int n, string s){
try{if(n<0)throw new BadStock(n);return 8-n;}catch(BadStock e) when(e.Count<0){return "restock "+(-e.Count);}
}
}
