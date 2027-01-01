using System;

public static class Work
{
	private struct Scaled
	{
		private decimal x;

		public static implicit operator Scaled(int n)
		{
			Scaled result = default(Scaled);
			result.x = (decimal)n / 2m;
			return result;
		}

		public static explicit operator int(Scaled a)
		{
			return (int)Math.Round(a.x);
		}

		public static Scaled operator *(Scaled a, int b)
		{
			Scaled result = default(Scaled);
			result.x = a.x * (decimal)b;
			return result;
		}
	}

	public static object Evaluate(int n, string s)
	{
		return ((int)((Scaled)n * 3)).ToString();
	}
}
