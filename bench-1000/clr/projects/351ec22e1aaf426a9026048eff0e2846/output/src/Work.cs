public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[] array = new int[6] { -8, -5, -3, 1, 6, 7 };
		int num = 0;
		int num2 = array.Length;
		while (num < num2)
		{
			int num3 = num + (num2 - num) / 2;
			if (array[num3] < n)
			{
				num = num3 + 1;
			}
			else
			{
				num2 = num3;
			}
		}
		return num;
	}
}
