using System.Linq;

public static class Work
{
	public static int Minimum => 0;

	public static object Evaluate(int n, string s)
	{
		Order[] source = Store.Load(n);
		return string.Join("/", from o in source
			where o.Qty >= Minimum
			group o by o.Branch into g
			orderby g.Key
			select g.Key + ":" + g.Sum((Order o) => o.Qty));
	}
}
