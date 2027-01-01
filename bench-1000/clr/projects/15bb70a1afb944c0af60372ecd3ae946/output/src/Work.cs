public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = 0;
		foreach (char c in s)
		{
			switch (char.ToLowerInvariant(c))
			{
			case 'a':
			case 'e':
				num += 2;
				continue;
			case 'b':
				num += 3;
				goto case '-';
			case '-':
				num--;
				continue;
			}
			if (char.IsDigit(c))
			{
				num += c - 48;
			}
		}
		return num;
	}
}
