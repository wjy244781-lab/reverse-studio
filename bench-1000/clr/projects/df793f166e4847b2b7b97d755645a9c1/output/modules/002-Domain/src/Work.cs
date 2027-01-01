using System;

public static class Work
{
	private readonly struct Point
	{
		private readonly int x;

		private readonly int y;

		public int Length => Math.Abs(x) + Math.Abs(y);

		public Point(int a, int b)
		{
			x = a;
			y = b;
		}

		public static Point operator +(Point a, Point b)
		{
			return new Point(a.x + b.x, a.y + b.y);
		}
	}

	public static object Evaluate(int n, string s)
	{
		return (new Point(n, 2) + new Point(4, n)).Length;
	}
}
