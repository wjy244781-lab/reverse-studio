using System;

public static class Work
{
	private interface ISign
	{
		string View();
	}

	private interface IHex
	{
		string View();
	}

	private class Token : ISign, IHex
	{
		private int x;

		public Token(int n)
		{
			x = n;
		}

		string ISign.View()
		{
			return Math.Sign(x).ToString();
		}

		string IHex.View()
		{
			return x.ToString("X");
		}
	}

	public static object Evaluate(int n, string s)
	{
		Token token = new Token(n);
		return ((ISign)token).View() + ":" + ((IHex)token).View();
	}
}
