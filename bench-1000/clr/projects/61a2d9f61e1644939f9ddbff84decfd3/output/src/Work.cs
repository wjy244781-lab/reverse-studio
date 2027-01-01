using System.Text;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		StringBuilder stringBuilder = new StringBuilder();
		int num = 0;
		while (num < s.Length)
		{
			int i;
			for (i = num + 1; i < s.Length && s[i] == s[num]; i++)
			{
			}
			stringBuilder.Append(s[num]).Append(i - num);
			num = i;
		}
		return stringBuilder.ToString();
	}
}
