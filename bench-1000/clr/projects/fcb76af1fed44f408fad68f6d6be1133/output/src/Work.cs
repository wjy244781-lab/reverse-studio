using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		object[] source = new object[7]
		{
			"X",
			true,
			n,
			3L,
			s,
			null,
			n * 5
		};
		return source.OfType<int>().Sum() + ":" + string.Join("/", source.OfType<string>());
	}
}
