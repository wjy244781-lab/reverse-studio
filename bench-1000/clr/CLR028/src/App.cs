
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

public static object Evaluate(int n, string s){
int[][] g={new[]{1,3},new[]{2,3},new[]{0},new[]{4},new[]{2}};var q=new Queue<int>();int[] d={0,-1,-1,-1,-1};q.Enqueue(0);while(q.Count>0){int u=q.Dequeue();foreach(int v in g[u])if(d[v]<0){d[v]=d[u]+1;q.Enqueue(v);}}return d[Math.Abs(n)%5];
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
