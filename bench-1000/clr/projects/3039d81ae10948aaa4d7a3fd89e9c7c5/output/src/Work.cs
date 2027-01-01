using System.Xml;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		XmlDocument xmlDocument = new XmlDocument();
		xmlDocument.LoadXml("<r><n>" + n + "</n><n>8</n></r>");
		int num = 0;
		foreach (XmlNode item in xmlDocument.SelectNodes("/r/n"))
		{
			num += int.Parse(item.InnerText);
		}
		return num;
	}
}
