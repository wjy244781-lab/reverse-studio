using System;
using System.Globalization;

public static class App
{
	public static int Main(string[] args)
	{
		CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
		int num = int.Parse(args[0]);
		Console.WriteLine(Work.Evaluate(num, args[1]));
		if (num >= 0)
		{
			return 0;
		}
		return 3;
	}
}
