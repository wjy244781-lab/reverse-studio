public static class Work
{
	private interface IItem
	{
		int Value { get; set; }
	}

	private class Item : IItem
	{
		public int Value { get; set; }
	}

	private static T Build<T>(int x) where T : IItem, new()
	{
		return new T
		{
			Value = x + 5
		};
	}

	public static object Evaluate(int n, string s)
	{
		return Build<Item>(n).Value;
	}
}
