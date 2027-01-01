public static class Work
{
	private abstract class Policy
	{
		protected abstract bool Accept(int n);

		public string Apply(int n)
		{
			if (!Accept(n))
			{
				return "skip";
			}
			return "take";
		}
	}

	private sealed class EvenPolicy : Policy
	{
		protected override bool Accept(int n)
		{
			return n % 2 == 0;
		}
	}

	public static object Evaluate(int n, string s)
	{
		return new EvenPolicy().Apply(n);
	}
}
