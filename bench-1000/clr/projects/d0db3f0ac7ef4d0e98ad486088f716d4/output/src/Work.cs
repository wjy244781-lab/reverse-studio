using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		decimal num = (decimal)n * 9.87m + 2.3m;
		decimal num2 = Math.Round(num / 7m, 2, MidpointRounding.AwayFromZero);
		return $"{num2:F2}/{num - 6m * num2:F2}";
	}
}
