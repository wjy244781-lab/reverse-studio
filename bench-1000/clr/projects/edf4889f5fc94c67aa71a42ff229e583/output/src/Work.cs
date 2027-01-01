using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = 0;
		int num2 = 1;
		for (int i = 0; i < Math.Abs(n) + 5; i++)
		{
			int num3 = num;
			num = num2;
			num2 += num3;
		}
		return num + "," + num2;
	}
}
