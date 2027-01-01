using System.Threading.Tasks;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		object gate = new object();
		int total = 0;
		Parallel.For(0, s.Length, new ParallelOptions
		{
			MaxDegreeOfParallelism = 2
		}, delegate(int i)
		{
			lock (gate)
			{
				total += s[i];
			}
		});
		return total;
	}
}
