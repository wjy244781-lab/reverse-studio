__doc__ = "\nBuilding the required library in this example requires a source distribution\nof NumPy or clone of the NumPy git repository since distributions.c is not\nincluded in binary distributions.\n\nOn *nix, execute in numpy/random/src/distributions\n\nexport ${PYTHON_VERSION}=3.8 # Python version\nexport PYTHON_INCLUDE=#path to Python's include folder, usually \\\n    ${PYTHON_HOME}/include/python${PYTHON_VERSION}m\nexport NUMPY_INCLUDE=#path to numpy's include folder, usually \\\n    ${PYTHON_HOME}/lib/python${PYTHON_VERSION}/site-packages/numpy/_core/include\ngcc -shared -o libdistributions.so -fPIC distributions.c \\\n    -I${NUMPY_INCLUDE} -I${PYTHON_INCLUDE}\nmv libdistributions.so ../../_examples/numba/\n\nOn Windows\n\nrem PYTHON_HOME and PYTHON_VERSION are setup dependent, this is an example\nset PYTHON_HOME=c:\\Anaconda\nset PYTHON_VERSION=38\ncl.exe /LD .\\distributions.c -DDLL_EXPORT \\\n    -I%PYTHON_HOME%\\lib\\site-packages\\numpy\\_core\\include \\\n    -I%PYTHON_HOME%\\include %PYTHON_HOME%\\libs\\python%PYTHON_VERSION%.lib\nmove distributions.dll ../../_examples/numba/\n"
import os
import numba as nb
from cffi import FFI
import numpy as np
from numpy.random import PCG64
ffi = FFI()
if os.path.exists('./distributions.dll'):
    lib = ffi.dlopen('./distributions.dll')
elif os.path.exists('./libdistributions.so'):
    lib = ffi.dlopen('./libdistributions.so')
else:
    raise RuntimeError('Required DLL/so file was not found.')
ffi.cdef('\ndouble random_standard_normal(void *bitgen_state);\n')
x = PCG64()
xffi = x.cffi
bit_generator = xffi.bit_generator
random_standard_normal = lib.random_standard_normal

def normals(n, bit_generator):
    out = np.empty(n)
    for i in range(n):
        out[i] = random_standard_normal(bit_generator)
    return out
normalsj = nb.jit(normals, nopython=True)
bit_generator_address = int(ffi.cast('uintptr_t', bit_generator))
norm = normalsj(1000, bit_generator_address)
print(norm[None:12])
