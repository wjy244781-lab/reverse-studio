using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Runtime.CompilerServices;

public static class Work
{
	[CompilerGenerated]
	private sealed class _003CZip_003Ed__0<A, B> : IEnumerable<string>, IEnumerable, IEnumerator<string>, IDisposable, IEnumerator
	{
		private int _003C_003E1__state;

		private string _003C_003E2__current;

		private int _003C_003El__initialThreadId;

		private IEnumerable<A> a;

		public IEnumerable<A> _003C_003E3__a;

		private IEnumerable<B> b;

		public IEnumerable<B> _003C_003E3__b;

		private IEnumerator<A> _003Cx_003E5__2;

		private IEnumerator<B> _003Cy_003E5__3;

		string IEnumerator<string>.Current
		{
			[DebuggerHidden]
			get
			{
				return _003C_003E2__current;
			}
		}

		object IEnumerator.Current
		{
			[DebuggerHidden]
			get
			{
				return _003C_003E2__current;
			}
		}

		[DebuggerHidden]
		public _003CZip_003Ed__0(int _003C_003E1__state)
		{
			this._003C_003E1__state = _003C_003E1__state;
			_003C_003El__initialThreadId = Environment.CurrentManagedThreadId;
		}

		[DebuggerHidden]
		void IDisposable.Dispose()
		{
			int num = _003C_003E1__state;
			if ((uint)(num - -4) <= 1u || num == 1)
			{
				try
				{
					if (num == -4 || num == 1)
					{
						try
						{
						}
						finally
						{
							_003C_003Em__Finally2();
						}
					}
				}
				finally
				{
					_003C_003Em__Finally1();
				}
			}
			_003Cx_003E5__2 = null;
			_003Cy_003E5__3 = null;
			_003C_003E1__state = -2;
		}

		private bool MoveNext()
		{
			try
			{
				switch (_003C_003E1__state)
				{
				default:
					return false;
				case 0:
					_003C_003E1__state = -1;
					_003Cx_003E5__2 = a.GetEnumerator();
					_003C_003E1__state = -3;
					_003Cy_003E5__3 = b.GetEnumerator();
					_003C_003E1__state = -4;
					break;
				case 1:
					_003C_003E1__state = -4;
					break;
				}
				if (_003Cx_003E5__2.MoveNext() && _003Cy_003E5__3.MoveNext())
				{
					_003C_003E2__current = _003Cx_003E5__2.Current?.ToString() + "=" + _003Cy_003E5__3.Current;
					_003C_003E1__state = 1;
					return true;
				}
				_003C_003Em__Finally2();
				_003Cy_003E5__3 = null;
				_003C_003Em__Finally1();
				_003Cx_003E5__2 = null;
				return false;
			}
			catch
			{
				//try-fault
				((IDisposable)this).Dispose();
				throw;
			}
		}

		bool IEnumerator.MoveNext()
		{
			//ILSpy generated this explicit interface implementation from .override directive in MoveNext
			return this.MoveNext();
		}

		private void _003C_003Em__Finally1()
		{
			_003C_003E1__state = -1;
			if (_003Cx_003E5__2 != null)
			{
				_003Cx_003E5__2.Dispose();
			}
		}

		private void _003C_003Em__Finally2()
		{
			_003C_003E1__state = -3;
			if (_003Cy_003E5__3 != null)
			{
				_003Cy_003E5__3.Dispose();
			}
		}

		[DebuggerHidden]
		void IEnumerator.Reset()
		{
			throw new NotSupportedException();
		}

		[DebuggerHidden]
		IEnumerator<string> IEnumerable<string>.GetEnumerator()
		{
			_003CZip_003Ed__0<A, B> _003CZip_003Ed__;
			if (_003C_003E1__state == -2 && _003C_003El__initialThreadId == Environment.CurrentManagedThreadId)
			{
				_003C_003E1__state = 0;
				_003CZip_003Ed__ = this;
			}
			else
			{
				_003CZip_003Ed__ = new _003CZip_003Ed__0<A, B>(0);
			}
			_003CZip_003Ed__.a = _003C_003E3__a;
			_003CZip_003Ed__.b = _003C_003E3__b;
			return _003CZip_003Ed__;
		}

		[DebuggerHidden]
		IEnumerator IEnumerable.GetEnumerator()
		{
			return ((IEnumerable<string>)this).GetEnumerator();
		}
	}

	[IteratorStateMachine(typeof(_003CZip_003Ed__0<, >))]
	private static IEnumerable<string> Zip<A, B>(IEnumerable<A> a, IEnumerable<B> b)
	{
		//yield-return decompiler failed: Unexpected instruction in Iterator.Dispose()
		return new _003CZip_003Ed__0<A, B>(-2)
		{
			_003C_003E3__a = a,
			_003C_003E3__b = b
		};
	}

	public static object Evaluate(int n, string s)
	{
		return string.Join("/", Zip(s, Enumerable.Range(n, 4)));
	}
}
