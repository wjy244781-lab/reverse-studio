using System;
using System.Text;

public static class Work
{
	private class Ticket : IDisposable
	{
		private StringBuilder b;

		public Ticket(StringBuilder builder)
		{
			b = builder;
			b.Append("open/");
		}

		public void Dispose()
		{
			b.Append("/close");
		}
	}

	public static object Evaluate(int n, string s)
	{
		StringBuilder stringBuilder = new StringBuilder();
		try
		{
			using (new Ticket(stringBuilder))
			{
				if (n < 0)
				{
					throw new InvalidOperationException();
				}
				stringBuilder.Append("ok");
			}
		}
		catch (InvalidOperationException)
		{
			stringBuilder.Append("error");
		}
		finally
		{
			stringBuilder.Append("!");
		}
		return stringBuilder.ToString();
	}
}
