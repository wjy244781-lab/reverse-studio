using System.Threading.Tasks;

public static class Work
{
	private static async Task<int> Total(int x)
	{
		await Task.Yield();
		return await Task.FromResult(x * x) + x;
	}

	public static object Evaluate(int n, string s)
	{
		return Total(n).GetAwaiter().GetResult();
	}
}
