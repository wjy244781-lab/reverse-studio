public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return (((n == 0) ? null : ((object)n)) as int?).GetValueOrDefault(9) * 2;
	}
}
