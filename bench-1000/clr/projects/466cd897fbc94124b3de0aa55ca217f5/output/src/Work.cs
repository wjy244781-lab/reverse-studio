using System;
using System.Threading;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		using CancellationTokenSource cancellationTokenSource = new CancellationTokenSource();
		if (n < 0)
		{
			cancellationTokenSource.Cancel();
		}
		try
		{
			cancellationTokenSource.Token.ThrowIfCancellationRequested();
			return "run";
		}
		catch (OperationCanceledException)
		{
			return "cancelled";
		}
	}
}
