using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int hits = 0;
		Lazy<int> lazy = new Lazy<int>(delegate
		{
			hits++;
			return s.Length * n;
		});
		int num = ((n >= 0) ? (lazy.Value + lazy.Value) : 0);
		return hits + "/" + num;
	}
}
