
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
var d=new SortedDictionary<UnicodeCategory,int>();foreach(char c in s+"水"){var k=char.GetUnicodeCategory(c);d[k]=d.ContainsKey(k)?d[k]+1:1;}return string.Join(",",d.Select(k=>k.Key+"="+k.Value));
}
}
