using System.Text;

public static class Work
{
	private static void Walk(string s, StringBuilder b, int i)
	{
		if (i < s.Length)
		{
			Walk(s, b, 2 * i + 1);
			Walk(s, b, 2 * i + 2);
			b.Append(s[i]);
		}
	}

	public static object Evaluate(int n, string s)
	{
		StringBuilder stringBuilder = new StringBuilder();
		Walk(s, stringBuilder, 0);
		return stringBuilder.ToString();
	}
}
