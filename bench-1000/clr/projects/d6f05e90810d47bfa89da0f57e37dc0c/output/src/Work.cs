using System;
using System.Globalization;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		TextInfo ti = CultureInfo.InvariantCulture.TextInfo;
		return string.Join("|", from t in s.Split(new char[2] { ' ', '-' }, StringSplitOptions.RemoveEmptyEntries)
			select ti.ToTitleCase(t.ToLowerInvariant()));
	}
}
