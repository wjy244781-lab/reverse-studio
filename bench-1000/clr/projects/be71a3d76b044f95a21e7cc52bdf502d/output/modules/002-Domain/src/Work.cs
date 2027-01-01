using System;
using System.Collections.Generic;

public static class Work
{
	private class ByLength : IComparer<string>
	{
		public int Compare(string a, string b)
		{
			if (a.Length != b.Length)
			{
				return a.Length.CompareTo(b.Length);
			}
			return StringComparer.OrdinalIgnoreCase.Compare(a, b);
		}
	}

	public static object Evaluate(int n, string s)
	{
		return string.Join("|", new SortedSet<string>(new string[4]
		{
			s,
			s.ToUpperInvariant(),
			"APP",
			"ab"
		}, new ByLength()));
	}
}
