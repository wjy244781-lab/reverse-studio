public static class Work
{
	public static int FlagCount => 3;

	public static object Evaluate(int n, string s)
	{
		Access access = Rights.For(n);
		if (FlagCount == 0)
		{
			return null;
		}
		if ((access & Access.Write) == 0)
		{
			return access.ToString();
		}
		return "editable";
	}
}
