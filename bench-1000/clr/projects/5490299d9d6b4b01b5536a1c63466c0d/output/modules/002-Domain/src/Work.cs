public static class Work
{
	private interface IRate
	{
		decimal Price(int q);
	}

	private sealed class Credit : IRate
	{
		public decimal Price(int q)
		{
			return (decimal)q * 2.5m;
		}
	}

	private sealed class Charge : IRate
	{
		public decimal Price(int q)
		{
			if (q != 0)
			{
				return 5m + (decimal)q * 3.2m;
			}
			return 0m;
		}
	}

	public static object Evaluate(int n, string s)
	{
		IRate rate2;
		if (n >= 0)
		{
			IRate rate = new Charge();
			rate2 = rate;
		}
		else
		{
			IRate rate = new Credit();
			rate2 = rate;
		}
		return rate2.Price(n);
	}
}
