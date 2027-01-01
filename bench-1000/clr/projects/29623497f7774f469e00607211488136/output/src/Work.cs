using System;
using System.Collections.Generic;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Dictionary<int, int> i = new Dictionary<int, int>();
		return Ways(Math.Abs(n) + 3);
		int Ways(int x)
		{
			if (x <= 1)
			{
				return 1;
			}
			if (!i.TryGetValue(x, out var value))
			{
				value = Ways(x - 1) + Ways(x - 2) + ((x > 2) ? Ways(x - 3) : 0);
				i[x] = value;
			}
			return value;
		}
	}
}
