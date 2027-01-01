using System;

public static class Work
{
	[AttributeUsage(AttributeTargets.Class)]
	private class RankAttribute : Attribute
	{
		public int Weight { get; }

		public RankAttribute(int x)
		{
			Weight = x;
		}
	}

	[Rank(7)]
	private class Job
	{
	}

	public static object Evaluate(int n, string s)
	{
		RankAttribute rankAttribute = (RankAttribute)typeof(Job).GetCustomAttributes(typeof(RankAttribute), inherit: false)[0];
		return n + rankAttribute.Weight;
	}
}
