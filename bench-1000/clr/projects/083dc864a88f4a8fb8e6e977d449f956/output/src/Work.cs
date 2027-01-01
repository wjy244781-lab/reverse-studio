using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return s.Where((char c, int i) => i % 2 == 0).Aggregate(n, (int sum, char c) => sum + c);
	}
}
