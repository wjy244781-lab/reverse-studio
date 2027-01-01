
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
static void Down(char[] a,int i,int size){while(2*i+1<size){int j=2*i+1;if(j+1<size&&a[j+1]>a[j])j++;if(a[j]<=a[i])break;char t=a[i];a[i]=a[j];a[j]=t;i=j;}}
public static object Evaluate(int n, string s){
char[] a=s.ToCharArray();for(int i=a.Length/2-1;i>=0;--i)Down(a,i,a.Length);for(int i=a.Length-1;i>0;i--){char t=a[0];a[0]=a[i];a[i]=t;Down(a,0,i);}return new string(a);
}
}

public static class App {
    public static int Main(string[] args){
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        int n = int.Parse(args[0]);
        Console.WriteLine(Work.Evaluate(n, args[1]));
        return n < 0 ? 3 : 0;
    }
}
