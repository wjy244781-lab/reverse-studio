using System.Text;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		byte[] bytes = Encoding.UTF8.GetBytes("示例\ud83d\ude00" + s);
		return bytes.Length + ":" + Encoding.UTF8.GetString(bytes).Length;
	}
}
