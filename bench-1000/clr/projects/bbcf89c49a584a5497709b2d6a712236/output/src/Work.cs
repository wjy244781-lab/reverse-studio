using System.Linq;

public static class Work
{
	private static char[] Sort(char[] a)
	{
		if (a.Length < 2)
		{
			return a;
		}
		int count = a.Length / 2;
		char[] array = Sort(a.Take(count).ToArray());
		char[] array2 = Sort(a.Skip(count).ToArray());
		int num = 0;
		int num2 = 0;
		for (int i = 0; i < a.Length; i++)
		{
			a[i] = ((num2 == array2.Length || (num < array.Length && array[num] < array2[num2])) ? array[num++] : array2[num2++]);
		}
		return a;
	}

	public static object Evaluate(int n, string s)
	{
		return new string(Sort(s.ToCharArray()));
	}
}
