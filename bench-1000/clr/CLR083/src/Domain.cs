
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
var t=new SortedList<int,string>();t[-20]="dawn";t[1]="noon";t[4]="night";var pair=t.Last(x=>x.Key<=n);return pair.Key+":"+pair.Value;
}
}
