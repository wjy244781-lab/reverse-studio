public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int scale = s.Length + 1;
		return Cost(n) + Cost(-1);
		static int Adjust(int x)
		{
			if (x >= 0)
			{
				return x;
			}
			return x * 2;
		}
		int Cost(int a)
		{
			return Adjust(a) * scale;
		}
	}
}
