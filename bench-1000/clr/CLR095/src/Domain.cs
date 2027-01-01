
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
static Count Apply(Count c,int d)=>new Count(Math.Max(0,c.Qty-d));
public static object Evaluate(int n, string s){
var old=new Count(12);var next=Apply(old,n);return old.Qty+"->"+next.Qty;
}
}
