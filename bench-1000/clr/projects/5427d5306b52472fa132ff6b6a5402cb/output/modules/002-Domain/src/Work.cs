using System;
using System.Collections.Generic;

public static class Work
{
	private static List<B> ConvertList<A, B>(IEnumerable<A> xs, Func<A, B> op)
	{
		List<B> list = new List<B>();
		foreach (A x in xs)
		{
			list.Add(op(x));
		}
		return list;
	}

	public static object Evaluate(int n, string s)
	{
		return string.Join(",", ConvertList(new int[3] { n, 2, -7 }, Math.Abs));
	}
}
