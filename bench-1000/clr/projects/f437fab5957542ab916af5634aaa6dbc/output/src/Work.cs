using System.Text.RegularExpressions;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		return Regex.Replace(s, "\\d+", (Match m) => (int.Parse(m.Value) + n).ToString("D3"));
	}
}
