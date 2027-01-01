using System.Linq;

public static class Work
{
	public static int PageSize => 2;

	public static object Evaluate(int n, string s)
	{
		return string.Join(",", from x in (from x in Stock.Items()
				where x.Weight >= n
				orderby x.Weight descending
				select x).Skip((n < 0) ? 1 : 0).Take(PageSize)
			select x.Label);
	}
}
