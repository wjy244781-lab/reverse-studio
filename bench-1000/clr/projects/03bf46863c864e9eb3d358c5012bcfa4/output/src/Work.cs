public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = -1;
		for (int i = 0; i < s.Length; i++)
		{
			int num2 = i + 1;
			while (num2 < s.Length)
			{
				if (s[i] != s[num2])
				{
					num2++;
					continue;
				}
				goto IL_001c;
			}
			continue;
			IL_001c:
			num = num2 - i;
			break;
		}
		return num;
	}
}
