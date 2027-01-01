using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		DateTime dateTime = new DateTime(2024, 3, 1).AddDays(n);
		return dateTime.DayOfYear + "-" + DateTime.DaysInMonth(dateTime.Year, dateTime.Month);
	}
}
