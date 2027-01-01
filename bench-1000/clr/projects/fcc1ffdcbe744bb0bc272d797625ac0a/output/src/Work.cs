using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		try
		{
			return (int)s[n];
		}
		catch (IndexOutOfRangeException) when (n < 0)
		{
			return "negative";
		}
		catch (IndexOutOfRangeException)
		{
			return "empty";
		}
	}
}
