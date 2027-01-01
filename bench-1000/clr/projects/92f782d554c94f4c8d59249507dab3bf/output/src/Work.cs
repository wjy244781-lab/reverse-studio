public static class Work
{
	public static object Evaluate(int n, string s)
	{
		dynamic val = ((n > 0) ? s : ((object)n));
		return val + val;
	}
}
