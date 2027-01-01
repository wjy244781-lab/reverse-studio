using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		TimeSpan timeSpan = TimeSpan.FromMinutes((double)n * 31.25);
		return $"{timeSpan.TotalHours:0.00}/{timeSpan:c}";
	}
}
