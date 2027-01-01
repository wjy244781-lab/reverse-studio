using System;

public static class Work
{
	private static long Product(int a, int b)
	{
		if (a == b)
		{
			return a;
		}
		int num = (a + b) / 2;
		return Product(a, num) * Product(num + 1, b);
	}

	public static object Evaluate(int n, string s)
	{
		return Product(1, Math.Abs(n) + 1);
	}
}
