using System;

public static class Work
{
	private static Count Apply(Count c, int d)
	{
		return new Count(Math.Max(0, c.Qty - d));
	}

	public static object Evaluate(int n, string s)
	{
		Count count = new Count(12);
		return string.Concat(str2: Apply(count, n).Qty.ToString(), str0: count.Qty.ToString(), str1: "->");
	}
}
