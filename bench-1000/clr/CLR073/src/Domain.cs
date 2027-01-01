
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
readonly struct Point{readonly int x,y;public Point(int a,int b){x=a;y=b;}public static Point operator +(Point a,Point b)=>new Point(a.x+b.x,a.y+b.y);public int Length=>Math.Abs(x)+Math.Abs(y);}
public static object Evaluate(int n, string s){
var v=new Point(n,2)+new Point(4,n);return v.Length;
}
}
