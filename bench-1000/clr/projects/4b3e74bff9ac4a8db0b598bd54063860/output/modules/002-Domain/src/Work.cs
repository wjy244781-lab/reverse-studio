using System.Linq;

public static class Work
{
	public static bool Empty(int n)
	{
		return n == 0;
	}

	public static object Evaluate(int n, string s)
	{
		if (Empty(n))
		{
			return 0;
		}
		Slot target = new Slot(n, n + 4);
		return Slots.All().Count((Slot x) => x.From < target.Until && target.From < x.Until);
	}
}
