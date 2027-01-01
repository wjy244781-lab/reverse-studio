using System.Collections.Generic;

public static class Work
{
	public class Buffer<T>
	{
		private readonly int limit;

		private readonly Queue<T> items = new Queue<T>();

		public IEnumerable<T> Items => items;

		public Buffer(int size)
		{
			limit = size;
		}

		public void Add(T x)
		{
			if (items.Count == limit)
			{
				items.Dequeue();
			}
			items.Enqueue(x);
		}
	}

	public static object Evaluate(int n, string s)
	{
		Buffer<int> buffer = new Buffer<int>(3);
		foreach (char x in s)
		{
			buffer.Add(x);
		}
		return string.Join(".", buffer.Items);
	}
}
