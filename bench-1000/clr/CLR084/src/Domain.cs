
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
class Ring{string text;public Ring(string s){text=s;}public char this[int i]=>text[((i%text.Length)+text.Length)%text.Length];}
public static object Evaluate(int n, string s){
return new Ring(s+"-")[n];
}
}
