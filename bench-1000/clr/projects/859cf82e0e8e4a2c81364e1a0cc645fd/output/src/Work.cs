using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Dictionary<char, int> dictionary = new Dictionary<char, int>();
		foreach (char key in s)
		{
			dictionary.TryGetValue(key, out var value);
			dictionary[key] = value + 1;
		}
		return dictionary.Values.Count((int x) => x > 1);
	}
}
