using System;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] array = new int[s.Length];
		for (int i = 0; i < s.Length; i++)
		{
			array[i] = 1;
			for (int j = 0; j < i; j++)
			{
				if (s[j] < s[i])
				{
					array[i] = Math.Max(array[i], array[j] + 1);
				}
			}
		}
		return array.DefaultIfEmpty().Max();
	}
}
