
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
public static bool Empty(int n)=>n==0;
public static object Evaluate(int n, string s){
if(Empty(n))return 0;var target=new Slot(n,n+4);return Slots.All().Count(x=>x.From<target.Until&&target.From<x.Until);
}
}
