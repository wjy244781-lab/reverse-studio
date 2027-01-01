using System;
using System.Collections.Generic;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		Stack<char> stack = new Stack<char>();
		int val = 0;
		string text = "(" + s + ")";
		foreach (char c in text)
		{
			switch (c)
			{
			case '(':
			case 'a':
				stack.Push(c);
				val = Math.Max(val, stack.Count);
				break;
			case ')':
			case 'b':
				if (stack.Count == 0)
				{
					return "missing";
				}
				stack.Pop();
				break;
			}
		}
		if (stack.Count != 0)
		{
			return "open";
		}
		return val.ToString();
	}
}
