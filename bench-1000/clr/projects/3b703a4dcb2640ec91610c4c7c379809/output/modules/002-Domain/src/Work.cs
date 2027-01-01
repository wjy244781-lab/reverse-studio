public static class Work
{
	private class Ring
	{
		private string text;

		public char this[int i] => text[(i % text.Length + text.Length) % text.Length];

		public Ring(string s)
		{
			text = s;
		}
	}

	public static object Evaluate(int n, string s)
	{
		return new Ring(s + "-")[n];
	}
}
