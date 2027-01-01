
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
public sealed class Product{public string Label;public int Weight;}public static class Stock{public static IEnumerable<Product> Items(){yield return new Product{Label="Rice",Weight=7};yield return new Product{Label="Tea",Weight=3};yield return new Product{Label="Oil",Weight=5};}}