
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
[Flags] public enum Access{None=0,Read=1,Write=2,Print=4}public static class Rights{public static Access For(int n)=>n>0?Access.Read|Access.Write:n<0?Access.Print:Access.None;}