using System;

public static class Work
{
	private static DateTime Adjust(DateTime x)
	{
		while (x.DayOfWeek == DayOfWeek.Saturday || x.DayOfWeek == DayOfWeek.Sunday)
		{
			x = x.AddDays(1.0);
		}
		return x;
	}

	public static object Evaluate(int n, string s)
	{
		return Adjust(CalendarData.Anchor().AddDays(n)).ToString("yyyy-MM-dd");
	}
}
