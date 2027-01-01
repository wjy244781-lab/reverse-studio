public static class Work
{
	public static object Evaluate(int n, string s)
	{
		string text = s.ToLowerInvariant();
		string text2 = "";
		for (int i = 0; i < text.Length; i++)
		{
			for (int j = i; j < text.Length; j++)
			{
				int num = i;
				int num2 = j;
				while (num < num2 && text[num] == text[num2])
				{
					num++;
					num2--;
				}
				if (num >= num2 && j - i + 1 > text2.Length)
				{
					text2 = text.Substring(i, j - i + 1);
				}
			}
		}
		return text2;
	}
}
