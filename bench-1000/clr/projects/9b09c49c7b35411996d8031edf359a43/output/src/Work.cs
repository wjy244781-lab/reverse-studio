using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] obj = new int[7] { 0, 4, -2, 6, -7, 0, 2 };
		obj[0] = n;
		obj[5] = n - 1;
		int[] array = obj;
		int num = int.MaxValue;
		for (int i = 0; i < array.Length; i++)
		{
			int num2 = 0;
			for (int j = 0; j < 3; j++)
			{
				num2 += array[(i + j) % array.Length];
			}
			num = Math.Min(num, num2);
		}
		return num;
	}
}
