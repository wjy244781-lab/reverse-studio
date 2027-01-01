using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return new DateTimeOffset(2024, 7, 8, 1, 30, 0, TimeSpan.FromHours(n)).ToUniversalTime().ToString("yyyyMMdd HHmm");
	}
}
