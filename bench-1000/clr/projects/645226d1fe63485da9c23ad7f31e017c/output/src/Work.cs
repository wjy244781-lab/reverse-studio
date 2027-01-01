using System;
using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Queue<int> queue = new Queue<int>(Enumerable.Range(1, 9));
		List<int> list = new List<int>();
		while (queue.Count > 0)
		{
			for (int i = 0; i < Math.Abs(n); i++)
			{
				queue.Enqueue(queue.Dequeue());
			}
			list.Add(queue.Dequeue());
		}
		return string.Join(".", list);
	}
}
