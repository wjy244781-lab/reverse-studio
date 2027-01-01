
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
abstract class Component{public abstract string Render();}class Value:Component{int number;public Value(int n){number=n;}public override string Render()=>number.ToString();}class Box:Component{Component child;public Box(Component c){child=c;}public override string Render()=>"["+child.Render()+"]";}
public static object Evaluate(int n, string s){
Component c=new Box(new Box(new Value(n)));return c.Render();
}
}
