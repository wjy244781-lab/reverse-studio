public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] array = new int[s.Length];
		for (int i = 1; i < s.Length; i++)
		{
			int num = array[i - 1];
			while (num > 0 && s[i] != s[num])
			{
				num = array[num - 1];
			}
			if (s[i] == s[num])
			{
				num++;
			}
			array[i] = num;
		}
		return string.Join(",", array);
	}
}
