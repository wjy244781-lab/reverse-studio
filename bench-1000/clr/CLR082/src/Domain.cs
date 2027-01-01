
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
[AttributeUsage(AttributeTargets.Class)]class RankAttribute:Attribute{public int Weight{get;}public RankAttribute(int x){Weight=x;}}[Rank(7)]class Job{}
public static object Evaluate(int n, string s){
var a=(RankAttribute)typeof(Job).GetCustomAttributes(typeof(RankAttribute),false)[0];return n+a.Weight;
}
}
