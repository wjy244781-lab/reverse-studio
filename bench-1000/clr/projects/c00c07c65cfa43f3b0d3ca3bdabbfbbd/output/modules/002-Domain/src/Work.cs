using System;

public static class Work
{
	public static int Blocks(int minutes)
	{
		return (minutes + 14) / 15;
	}

	public static object Evaluate(int n, string s)
	{
		int minutes = Math.Abs(n) * 17;
		return Math.Min(Fees.Limit(), Fees.Unit() * Blocks(minutes));
	}
}
