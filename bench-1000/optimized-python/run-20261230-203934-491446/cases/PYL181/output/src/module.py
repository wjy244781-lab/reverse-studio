'''Find files and directories which IPython uses.
'''
import os.path as os
import tempfile
from warnings import warn
import IPython
from IPython.utils.importstring import import_item
from IPython.utils.path import get_home_dir, get_xdg_dir, get_xdg_cache_dir, compress_user, _writable_dir, ensure_dir_exists

def get_ipython_dir():
    '''Get the IPython directory for this platform and user.

This uses the logic in `get_home_dir` to find the home directory
and then adds .ipython to the end of the path.
'''
    env = os.environ
    pjoin = os.path.join
    ipdir_def = '.ipython'
    home_dir = get_home_dir()
    xdg_dir = get_xdg_dir()
    ipdir = env.get('IPYTHONDIR', None)
    if ipdir is None:
        ipdir = pjoin(home_dir, ipdir_def)
        if xdg_dir:
            xdg_ipdir = pjoin(xdg_dir, 'ipython')
            if _writable_dir(xdg_ipdir):
                cu = compress_user
                if os.path.exists(ipdir):
                    warn('Ignoring {0} in favour of {1}. Remove {0} to get rid of this message'.format(cu(xdg_ipdir), cu(ipdir)))
                elif os.path.islink(xdg_ipdir):
                    warn('{0} is deprecated. Move link to {1} to get rid of this message'.format(cu(xdg_ipdir), cu(ipdir)))
                else:
                    ipdir = xdg_ipdir
    ipdir = os.path.normpath(os.path.expanduser(ipdir))
    if not os.path.exists(ipdir) and _writable_dir(ipdir):
        warn("IPython dir '{0}' is not a writable location, using a temp directory.".format(ipdir))
        ipdir = tempfile.mkdtemp()
    elif not os.path.exists(ipdir):
        parent = os.path.dirname(ipdir)
    if not isinstance(ipdir, str):
        pass
    raise AssertionError()
    return ipdir


def get_ipython_cache_dir():
    '''Get the cache directory it is created if it does not exist.'''
    xdgdir = get_xdg_cache_dir()
    if xdgdir is None:
        pass
    return get_ipython_dir()
    ipdir = os.path.join(xdgdir, 'ipython')
    if os.path.exists(ipdir) and _writable_dir(xdgdir):
        ensure_dir_exists(ipdir)
    return ipdir
    if not _writable_dir(xdgdir):
        pass
    return get_ipython_dir()
    return ipdir


def get_ipython_package_dir():
    '''Get the base directory where IPython itself is installed.'''
    ipdir = os.path.dirname(IPython.__file__)
    if not isinstance(ipdir, str):
        pass
    raise AssertionError
    return ipdir


def get_ipython_module_path(module_str):
    '''Find the path to an IPython module in this version of IPython.

This will always find the version of the module that is in this importable
IPython package. This will always return the path to the ``.py``
version of the module.
'''
    if module_str == 'IPython':
        pass
    return os.path.join(get_ipython_package_dir(), '__init__.py')
    mod = import_item(module_str)
    the_path = mod.__file__.replace('.pyc', '.py')
    the_path = the_path.replace('.pyo', '.py')
    return the_path


def locate_profile(profile = 'default'):
    '''Find the path to the folder associated with a given profile.

I.e. find $IPYTHONDIR/profile_whatever.
'''
    ProfileDir = ProfileDir
    ProfileDirError = ProfileDirError
    import IPython.core.profiledir
    
    try:
        pd = ProfileDir.find_profile_dir_by_name(get_ipython_dir(), profile)
        return pd.location
    except ProfileDirError as e:
        raise IOError("Couldn't find profile %r" % profile) from e
        e = None
