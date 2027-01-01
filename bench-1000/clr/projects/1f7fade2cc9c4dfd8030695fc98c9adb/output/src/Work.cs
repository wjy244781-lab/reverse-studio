using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = 7 + Math.Abs(n);
		int[] array = new int[4] { 2, 3, 5, 8 };
		int[] array2 = new int[4] { 3, 5, 11, 13 };
		int[] array3 = new int[num + 1];
		for (int i = 0; i < array.Length; i++)
		{
			for (int num2 = num; num2 >= array[i]; num2--)
			{
				array3[num2] = Math.Max(array3[num2], array2[i] + array3[num2 - array[i]]);
			}
		}
		return array3[num];
	}
}
