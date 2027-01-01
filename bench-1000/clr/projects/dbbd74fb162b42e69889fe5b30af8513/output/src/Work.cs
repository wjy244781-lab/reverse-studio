using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		try
		{
			return checked(n * 900000000);
		}
		catch (OverflowException)
		{
			return (long)n * 900000000L;
		}
	}
}
