using System;

public static class Work
{
	private class Bus
	{
		public event Action<int> Sent;

		public void Push(int n)
		{
			this.Sent?.Invoke(n);
		}
	}

	public static object Evaluate(int n, string s)
	{
		Bus bus = new Bus();
		int total = 0;
		Action<int> value = delegate(int k)
		{
			total += k;
		};
		bus.Sent += value;
		bus.Sent += delegate(int x)
		{
			total -= x / 2;
		};
		bus.Push(n);
		bus.Sent -= value;
		bus.Push(4);
		return total;
	}
}
