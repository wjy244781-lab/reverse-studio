using System.Runtime.CompilerServices;

public static class Work
{
	private static string Mark(int n, [CallerMemberName] string member = "", [CallerLineNumber] int line = 0)
	{
		return member + ":" + line + ":" + n;
	}

	public static object Evaluate(int n, string s)
	{
		return Mark(n, "Evaluate", 20);
	}
}
