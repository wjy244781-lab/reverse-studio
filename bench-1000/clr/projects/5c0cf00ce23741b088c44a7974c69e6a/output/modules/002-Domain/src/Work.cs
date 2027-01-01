using System;

public static class Work
{
	private static (int min, int max, int total) Range(int n)
	{
		int num = Math.Min(0, n);
		int num2 = Math.Max(0, n);
		return (min: num, max: num2, total: (num2 + num) * (num2 - num + 1) / 2);
	}

	public static object Evaluate(int n, string s)
	{
		var (num, num2, num3) = Range(n);
		return $"{num}..{num2}={num3}";
	}
}
