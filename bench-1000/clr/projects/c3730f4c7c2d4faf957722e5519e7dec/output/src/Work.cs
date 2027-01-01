using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = Math.Abs(n * 103 + 70);
		int num2 = 0;
		do
		{
			num2 = num2 * 10 + num % 10;
			num /= 10;
		}
		while (num > 0);
		return (n < 0) ? (-num2) : num2;
	}
}
