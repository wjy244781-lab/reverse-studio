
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
public static bool Valid(double x)=>x>-273.15;
public static object Evaluate(int n, string s){
if(!Valid(Sensor.Reading(n)))return null;return $"{Math.Round(Sensor.Reading(n)*9.0/5+32,1):F1} F";
}
}
