using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		IEnumerable<int> values = from x in Enumerable.Range(0, 4)
			from y in Enumerable.Range(0, 3)
			let z = x + y + n
			where z % 2 == 0
			orderby z descending
			select z;
		return string.Join("/", values);
	}
}
