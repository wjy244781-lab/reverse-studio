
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
public sealed class Order{public string Branch;public int Qty;}public static class Store{public static Order[] Load(int n)=>new[]{new Order{Branch="B",Qty=n},new Order{Branch="A",Qty=3},new Order{Branch="B",Qty=2}};}