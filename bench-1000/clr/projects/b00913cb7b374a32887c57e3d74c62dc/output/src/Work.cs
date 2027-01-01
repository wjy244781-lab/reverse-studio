using System;
using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		List<Func<int>> list = new List<Func<int>>();
		for (int i = 0; i < 4; i++)
		{
			int value = i;
			list.Add(() => value * n);
		}
		return string.Join(",", list.Select((Func<int> f) => f()));
	}
}
