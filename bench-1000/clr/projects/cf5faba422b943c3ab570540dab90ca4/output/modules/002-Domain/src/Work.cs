using System.Linq;

public static class Work
{
	public static int Degree => 3;

	public static object Evaluate(int n, string s)
	{
		int num = 0;
		foreach (int item in Curve.Values().Take(Degree + 1))
		{
			num = num * n + item;
		}
		return num;
	}
}
