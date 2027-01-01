public static class Catalog
{
	private static decimal[] prices = new decimal[3] { 0m, 1.25m, 2.50m };

	public static decimal Ticket(int tier)
	{
		return prices[tier];
	}
}
