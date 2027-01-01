public struct Money
{
	public decimal Amount;

	public string Currency;

	public Money(decimal a, string c)
	{
		Amount = a;
		Currency = c;
	}
}
