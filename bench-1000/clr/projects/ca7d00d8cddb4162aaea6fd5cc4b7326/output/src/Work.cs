public static class Work
{
	private static ref int At(int[] a, int i)
	{
		return ref a[i];
	}

	public static object Evaluate(int n, string s)
	{
		int[] array = new int[3] { 7, 11, 19 };
		At(array, s.Length % 3) += n;
		return string.Join("-", array);
	}
}
