using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		double num = (double)Math.Abs(n) + 0.25;
		double num2 = num;
		for (int i = 0; i < 40; i++)
		{
			double num3 = num2;
			num2 = (num / num2 + num2) / 2.0;
			if (Math.Abs(num3 - num2) < 1E-07)
			{
				break;
			}
		}
		return num2.ToString("F7");
	}
}
