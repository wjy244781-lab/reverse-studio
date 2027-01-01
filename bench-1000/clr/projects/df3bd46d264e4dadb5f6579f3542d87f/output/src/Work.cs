using System;
using System.Collections.Generic;

public static class Work
{
	private static void Pick(string a, string p, int k, List<string> all)
	{
		if (k == 0)
		{
			all.Add(p);
			return;
		}
		for (int i = 0; i <= a.Length - k; i++)
		{
			Pick(a.Substring(i + 1), p + a[i], k - 1, all);
		}
	}

	public static object Evaluate(int n, string s)
	{
		List<string> list = new List<string>();
		Pick("ABCDE", "", Math.Abs(n) % 4 + 1, list);
		return string.Join(",", list);
	}
}
