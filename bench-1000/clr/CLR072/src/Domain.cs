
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
interface IRate{decimal Price(int q);} sealed class Credit:IRate{public decimal Price(int q)=>q*2.5m;} sealed class Charge:IRate{public decimal Price(int q)=>q==0?0:5m+q*3.2m;}
public static object Evaluate(int n, string s){
IRate rule=n<0?(IRate)new Credit():new Charge();return rule.Price(n);
}
}
