using System;
using System.Linq.Expressions;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return ((Expression<Func<int, int>>)((int x) => (x == 0) ? 1 : (x * 3 + 1))).Compile()(n);
	}
}
