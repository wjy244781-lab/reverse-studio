using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Uri uri = new Uri("https://example.invalid/a/" + Uri.EscapeDataString(s) + "?k=" + n);
		return uri.AbsolutePath + "|" + uri.Query;
	}
}
