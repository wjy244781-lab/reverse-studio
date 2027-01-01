public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int num = 0;
		int num2 = 0;
		int num3 = 1;
		string text = s + " ";
		foreach (char c in text)
		{
			if (char.IsDigit(c))
			{
				num = num * 10 + c - 48;
				continue;
			}
			num2 += num3 * num;
			num = 0;
			num3 = ((c != '-') ? 1 : (-1));
		}
		return num2;
	}
}
