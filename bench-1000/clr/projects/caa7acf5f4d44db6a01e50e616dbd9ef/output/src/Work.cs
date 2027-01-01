using System.IO;
using System.Text;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		using StringReader stringReader = new StringReader(s + "\r\nOK\nlast");
		int num = 0;
		StringBuilder stringBuilder = new StringBuilder();
		string text;
		while ((text = stringReader.ReadLine()) != null)
		{
			stringBuilder.Append(++num).Append(text.Trim());
		}
		return stringBuilder.ToString();
	}
}
