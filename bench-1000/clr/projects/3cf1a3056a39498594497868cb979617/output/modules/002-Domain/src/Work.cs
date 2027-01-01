public static class Work
{
	private abstract class Component
	{
		public abstract string Render();
	}

	private class Value : Component
	{
		private int number;

		public Value(int n)
		{
			number = n;
		}

		public override string Render()
		{
			return number.ToString();
		}
	}

	private class Box : Component
	{
		private Component child;

		public Box(Component c)
		{
			child = c;
		}

		public override string Render()
		{
			return "[" + child.Render() + "]";
		}
	}

	public static object Evaluate(int n, string s)
	{
		return new Box(new Box(new Value(n))).Render();
	}
}
