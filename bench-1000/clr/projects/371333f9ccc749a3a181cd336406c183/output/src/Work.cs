using System.Collections.Generic;
using System.Linq;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		HashSet<char> hashSet = new HashSet<char>(s.ToLowerInvariant());
		hashSet.SymmetricExceptWith("aeiou");
		return new string(hashSet.OrderBy((char c) => c).ToArray());
	}
}
