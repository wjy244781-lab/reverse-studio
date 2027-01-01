using System;

public static class Work
{
	public class BadStock : Exception
	{
		public int Count { get; }

		public BadStock(int n)
			: base("negative")
		{
			Count = n;
		}
	}

	public static object Evaluate(int n, string s)
	{
		try
		{
			if (n < 0)
			{
				throw new BadStock(n);
			}
			return 8 - n;
		}
		catch (BadStock badStock) when (badStock.Count < 0)
		{
			return "restock " + -badStock.Count;
		}
	}
}
