using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] outer = new int[3] { -3, 0, 4 };
		var inner = new[]
		{
			new
			{
				Key = n,
				Label = s
			},
			new
			{
				Key = 0,
				Label = "base"
			}
		};
		IEnumerable<string> values = from k in outer
			join row in inner on k equals row.Key into g
			from r in g.DefaultIfEmpty()
			select k + "=" + (r?.Label ?? "_");
		return string.Join("|", values);
	}
}
