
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
public class Slot{public int From,Until;public Slot(int a,int b){From=a;Until=b;}}public static class Slots{public static Slot[] All()=>new[]{new Slot(-4,0),new Slot(2,5),new Slot(8,12)};}