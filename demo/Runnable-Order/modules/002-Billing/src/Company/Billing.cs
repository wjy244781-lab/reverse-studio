namespace Company;

public static class Billing
{
	public static int Price(int quantity)
	{
		return Terms.Rate * quantity;
	}
}
