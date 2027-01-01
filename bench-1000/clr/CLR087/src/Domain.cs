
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
abstract class Policy{protected abstract bool Accept(int n);public string Apply(int n)=>Accept(n)?"take":"skip";}sealed class EvenPolicy:Policy{protected override bool Accept(int n)=>n%2==0;}
public static object Evaluate(int n, string s){
return new EvenPolicy().Apply(n);
}
}
