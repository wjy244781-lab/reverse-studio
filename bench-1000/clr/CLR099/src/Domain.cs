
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
public static int Degree=>3;
public static object Evaluate(int n, string s){
int v=0;foreach(int k in Curve.Values().Take(Degree+1))v=v*n+k;return v;
}
}
