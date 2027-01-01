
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
static decimal ConvertToUsd(Money m)=>Math.Round(m.Amount*(m.Currency=="EUR"?1.07m:1m),2);
public static object Evaluate(int n, string s){
var money=new Money(n, "EUR");return ConvertToUsd(money).ToString("0.00");
}
}
