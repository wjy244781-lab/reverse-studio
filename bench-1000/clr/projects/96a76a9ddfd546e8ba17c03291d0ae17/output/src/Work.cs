public static class Work
{
	private struct Pair
	{
		private int a;

		private int b;

		public Pair(int x, int y)
		{
			a = x;
			b = y;
		}

		public void Deconstruct(out int x, out int y)
		{
			x = a;
			y = b;
		}
	}

	public static object Evaluate(int n, string s)
	{
		new Pair(n, 4).Deconstruct(out var x, out var y);
		int num = x;
		int num2 = y;
		int num3 = num2;
		num2 = num;
		num = num3;
		return num + "-" + num2;
	}
}
