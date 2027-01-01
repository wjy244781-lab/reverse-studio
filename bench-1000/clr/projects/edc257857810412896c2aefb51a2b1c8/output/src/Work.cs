using System;
using System.Collections.Generic;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[][] obj = new int[3][]
		{
			new int[2] { n, 4 },
			Array.Empty<int>(),
			new int[3] { 1, 2, 3 }
		};
		List<int> list = new List<int>();
		int[][] array = obj;
		foreach (int[] obj2 in array)
		{
			int num = 0;
			int[] array2 = obj2;
			foreach (int num2 in array2)
			{
				num += num2;
			}
			list.Add(num);
		}
		return string.Join("|", list);
	}
}
