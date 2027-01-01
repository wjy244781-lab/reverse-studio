public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int? num = ((s.Length == 0) ? null : new int?(s[0]));
		return (num?.ToString("X2") ?? "NA") + "-" + (num + n).GetValueOrDefault(-1);
	}
}
