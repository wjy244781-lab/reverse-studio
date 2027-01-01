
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
class Audit{ITextWriter inner;public Audit(ITextWriter w){inner=w;}public void Put(string s){inner.Put("len="+s.Length);}}
public static object Evaluate(int n, string s){
ITextWriter writer=new TextStore();var audit=new Audit(writer);audit.Put(s);return writer.Read();
}
}
