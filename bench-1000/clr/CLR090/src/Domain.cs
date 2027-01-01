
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
public static int Blocks(int minutes)=>(minutes+14)/15;
public static object Evaluate(int n, string s){
int minutes=Math.Abs(n)*17;return Math.Min(Fees.Limit(),Fees.Unit()*Blocks(minutes));
}
}
