using System;
using System.Collections.Generic;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[][] array = new int[5][]
		{
			new int[2] { 1, 3 },
			new int[2] { 2, 3 },
			new int[1],
			new int[1] { 4 },
			new int[1] { 2 }
		};
		Queue<int> queue = new Queue<int>();
		int[] array2 = new int[5] { 0, -1, -1, -1, -1 };
		queue.Enqueue(0);
		while (queue.Count > 0)
		{
			int num = queue.Dequeue();
			int[] array3 = array[num];
			foreach (int num2 in array3)
			{
				if (array2[num2] < 0)
				{
					array2[num2] = array2[num] + 1;
					queue.Enqueue(num2);
				}
			}
		}
		return array2[Math.Abs(n) % 5];
	}
}
