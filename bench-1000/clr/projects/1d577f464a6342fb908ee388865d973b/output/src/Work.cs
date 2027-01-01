using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return string.Join("/", from c in s.ToLowerInvariant()
			group c by c into g
			orderby g.Count() descending, g.Key
			select g.Key + ":" + g.Count());
	}
}
