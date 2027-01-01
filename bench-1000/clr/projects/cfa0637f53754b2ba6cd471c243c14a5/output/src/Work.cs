using System.Threading.Tasks;

public static class Work
{
	private static async Task<string> Collect(int n)
	{
		return string.Join(",", await Task.WhenAll<int>(Task.FromResult(n + 1), Task.FromResult(n * 4)));
	}

	public static object Evaluate(int n, string s)
	{
		return Collect(n).GetAwaiter().GetResult();
	}
}
