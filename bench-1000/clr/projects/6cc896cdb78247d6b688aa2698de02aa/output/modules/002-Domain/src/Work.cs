public static class Work
{
	private class Audit
	{
		private ITextWriter inner;

		public Audit(ITextWriter w)
		{
			inner = w;
		}

		public void Put(string s)
		{
			inner.Put("len=" + s.Length);
		}
	}

	public static object Evaluate(int n, string s)
	{
		TextStore textStore = new TextStore();
		new Audit(textStore).Put(s);
		return ((ITextWriter)textStore).Read();
	}
}
