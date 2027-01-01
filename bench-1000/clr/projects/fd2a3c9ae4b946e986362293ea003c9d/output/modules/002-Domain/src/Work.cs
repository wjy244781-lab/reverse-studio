using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		KeyValuePair<int, string> keyValuePair = new SortedList<int, string>
		{
			[-20] = "dawn",
			[1] = "noon",
			[4] = "night"
		}.Last((KeyValuePair<int, string> x) => x.Key <= n);
		return keyValuePair.Key + ":" + keyValuePair.Value;
	}
}
