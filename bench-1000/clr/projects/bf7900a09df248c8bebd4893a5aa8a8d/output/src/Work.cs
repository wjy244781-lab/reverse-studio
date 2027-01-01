using System;

public static class Work
{
	[Flags]
	private enum Day
	{
		Sun = 1,
		Tue = 4,
		Fri = 0x20
	}

	public static object Evaluate(int n, string s)
	{
		object obj = Enum.Parse(typeof(Day), (n > 0) ? "Sun, Fri" : "Tue");
		return (int)(((Day)obj).HasFlag(Day.Fri) ? ((Day)obj) : ((Day)0));
	}
}
