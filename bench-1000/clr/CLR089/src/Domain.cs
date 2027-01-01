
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
public static bool Free(int n)=>n==0;
public static object Evaluate(int n, string s){
decimal subtotal=Math.Abs(n)*Catalog.Ticket(2);return subtotal*(Free(n)?0m:n>0?0.85m:1m);
}
}
