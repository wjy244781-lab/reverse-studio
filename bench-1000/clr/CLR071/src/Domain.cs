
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
public class Buffer<T>{readonly int limit;readonly Queue<T> items=new Queue<T>();public Buffer(int size){limit=size;}public void Add(T x){if(items.Count==limit)items.Dequeue();items.Enqueue(x);}public IEnumerable<T> Items=>items;}
public static object Evaluate(int n, string s){
var q=new Buffer<int>(3);foreach(char c in s)q.Add(c);return string.Join(".",q.Items);
}
}
