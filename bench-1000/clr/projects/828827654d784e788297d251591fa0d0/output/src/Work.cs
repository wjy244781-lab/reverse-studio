public static class Work
{
	public static object Evaluate(int n, string s)
	{
		decimal num = 1000 + n * 93;
		return (num < 800m) ? 0m : ((num < 1200m) ? ((num - 800m) * 0.12m) : (48m + (num - 1200m) * 0.25m));
	}
}
