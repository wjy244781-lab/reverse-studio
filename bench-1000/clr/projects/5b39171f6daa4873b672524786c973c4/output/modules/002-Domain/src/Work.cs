using System;

public static class Work
{
	private static decimal ConvertToUsd(Money m)
	{
		return Math.Round(m.Amount * ((m.Currency == "EUR") ? 1.07m : 1m), 2);
	}

	public static object Evaluate(int n, string s)
	{
		return ConvertToUsd(new Money(n, "EUR")).ToString("0.00");
	}
}
