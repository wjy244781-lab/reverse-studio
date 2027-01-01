public static class Work
{
	private static int Offset(int x, int dx = 5, int dy = 2)
	{
		return x + dx * 2 + dy * 3;
	}

	public static object Evaluate(int n, string s)
	{
		int num = Offset(n, 5, 4);
		int num2 = Offset(-1, n);
		return num + num2;
	}
}
