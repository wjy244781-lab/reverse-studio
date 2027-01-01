using System;

public static class Work
{
	public static bool Valid(double x)
	{
		return x > -273.15;
	}

	public static object Evaluate(int n, string s)
	{
		if (!Valid(Sensor.Reading(n)))
		{
			return null;
		}
		return $"{Math.Round(Sensor.Reading(n) * 9.0 / 5.0 + 32.0, 1):F1} F";
	}
}
