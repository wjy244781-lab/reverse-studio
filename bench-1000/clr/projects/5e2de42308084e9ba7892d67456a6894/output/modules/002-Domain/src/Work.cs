using System;

public static class Work
{
	public static bool Free(int n)
	{
		return n == 0;
	}

	public static object Evaluate(int n, string s)
	{
		return (decimal)Math.Abs(n) * Catalog.Ticket(2) * (Free(n) ? 0m : ((n > 0) ? 0.85m : 1m));
	}
}
