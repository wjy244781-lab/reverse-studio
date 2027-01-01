public static class Rights
{
	public static Access For(int n)
	{
		if (n <= 0)
		{
			if (n >= 0)
			{
				return Access.None;
			}
			return Access.Print;
		}
		return Access.Read | Access.Write;
	}
}
