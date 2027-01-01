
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
class Bus{public event Action<int> Sent;public void Push(int n){Sent?.Invoke(n);}}
public static object Evaluate(int n, string s){
var bus=new Bus();int total=0;Action<int> increment=k=>total+=k;bus.Sent+=increment;bus.Sent+=x=>total-=x/2;bus.Push(n);bus.Sent-=increment;bus.Push(4);return total;
}
}
