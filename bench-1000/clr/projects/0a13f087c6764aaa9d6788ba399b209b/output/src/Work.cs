using System.Threading;
using System.Threading.Tasks;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Task<int> task = Task.Run(() => Interlocked.Add(ref n, 5));
		Task<int> task2 = Task.Run(() => Interlocked.Decrement(ref n));
		Task.WaitAll(task, task2);
		return n;
	}
}
