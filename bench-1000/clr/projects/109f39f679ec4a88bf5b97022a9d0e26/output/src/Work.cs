using System;
using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] array = (from k in ((IEnumerable<char>)s).Select((Func<char, int>)((char c) => c)).Concat(new int[3] { n, 0, 60 })
			orderby k
			select k).ToArray();
		int i = array[array.Length / 2];
		return i + ":" + array.Max((int x) => Math.Abs(x - i));
	}
}
