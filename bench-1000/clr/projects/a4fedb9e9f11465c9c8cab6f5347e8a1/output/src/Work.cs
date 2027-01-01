public static class Work
{
	public static object Evaluate(int n, string s)
	{
		object obj = ((n < 0) ? ((object)n) : ((n > 0) ? s : null));
		if (!(obj is int num))
		{
			if (obj is string text)
			{
				if (text.Length > 3)
				{
					return text.Substring(0, 3);
				}
			}
			else if (obj == null)
			{
				return "blank";
			}
		}
		else if (num < 0)
		{
			return -num;
		}
		return "short";
	}
}
