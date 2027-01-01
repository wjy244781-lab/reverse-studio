public static class Store
{
	public static Order[] Load(int n)
	{
		return new Order[3]
		{
			new Order
			{
				Branch = "B",
				Qty = n
			},
			new Order
			{
				Branch = "A",
				Qty = 3
			},
			new Order
			{
				Branch = "B",
				Qty = 2
			}
		};
	}
}
