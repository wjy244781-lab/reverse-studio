using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] array = new int[12]
		{
			1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
			0, 0
		};
		for (int i = 1; i <= 3 + Math.Abs(n); i++)
		{
			for (int num = i; num >= 1; num--)
			{
				array[num] += array[num - 1];
			}
		}
		return string.Join(":", array);
	}
}
