using System;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		string text = "beta";
		int[,] array = new int[s.Length + 1, text.Length + 1];
		for (int i = 0; i <= s.Length; i++)
		{
			for (int j = 0; j <= text.Length; j++)
			{
				array[i, j] = ((i == 0) ? j : ((j == 0) ? i : Math.Min(Math.Min(array[i - 1, j] + 1, array[i, j - 1] + 1), array[i - 1, j - 1] + ((s[i - 1] != text[j - 1]) ? 1 : 0))));
			}
		}
		return array[s.Length, text.Length];
	}
}
