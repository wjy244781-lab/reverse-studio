public static class Work
{
	private static void Down(char[] a, int i, int size)
	{
		while (2 * i + 1 < size)
		{
			int num = 2 * i + 1;
			if (num + 1 < size && a[num + 1] > a[num])
			{
				num++;
			}
			if (a[num] > a[i])
			{
				char c = a[i];
				a[i] = a[num];
				a[num] = c;
				i = num;
				continue;
			}
			break;
		}
	}

	public static object Evaluate(int n, string s)
	{
		char[] array = s.ToCharArray();
		for (int num = array.Length / 2 - 1; num >= 0; num--)
		{
			Down(array, num, array.Length);
		}
		for (int num2 = array.Length - 1; num2 > 0; num2--)
		{
			char c = array[0];
			array[0] = array[num2];
			array[num2] = c;
			Down(array, 0, num2);
		}
		return new string(array);
	}
}
