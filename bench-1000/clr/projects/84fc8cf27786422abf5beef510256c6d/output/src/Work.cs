using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		int[,] obj = new int[2, 2]
		{
			{ 1, 0 },
			{ 3, 2 }
		};
		obj[0, 1] = n;
		int[,] array = obj;
		int[,] array2 = new int[2, 2]
		{
			{ 0, 4 },
			{ 1, -2 }
		};
		int[,] array3 = new int[2, 2];
		for (int i = 0; i < 2; i++)
		{
			for (int j = 0; j < 2; j++)
			{
				for (int k = 0; k < 2; k++)
				{
					array3[i, j] += array[i, k] * array2[k, j];
				}
			}
		}
		return string.Join(",", array3.Cast<int>());
	}
}
