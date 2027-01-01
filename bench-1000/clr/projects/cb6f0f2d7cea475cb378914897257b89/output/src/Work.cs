public static class Work
{
	private delegate void Edit(ref int arg);

	private static void Inc(ref int a)
	{
		a++;
	}

	private static void Double(ref int a)
	{
		a *= 2;
	}

	private static void Apply(Edit op, ref int t)
	{
		op(ref t);
	}

	public static object Evaluate(int n, string s)
	{
		int t = n;
		Apply(Inc, ref t);
		Apply(Double, ref t);
		return t;
	}
}
