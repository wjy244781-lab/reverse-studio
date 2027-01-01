using System.Collections.Generic;
using System.Globalization;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		SortedDictionary<UnicodeCategory, int> sortedDictionary = new SortedDictionary<UnicodeCategory, int>();
		string text = s + "水";
		for (int i = 0; i < text.Length; i++)
		{
			UnicodeCategory unicodeCategory = char.GetUnicodeCategory(text[i]);
			sortedDictionary[unicodeCategory] = ((!sortedDictionary.ContainsKey(unicodeCategory)) ? 1 : (sortedDictionary[unicodeCategory] + 1));
		}
		return string.Join(",", sortedDictionary.Select((KeyValuePair<UnicodeCategory, int> k) => k.Key.ToString() + "=" + k.Value));
	}
}
