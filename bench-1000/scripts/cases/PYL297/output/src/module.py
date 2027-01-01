import math
from openpyxl.utils.units import pixels_to_EMU

class Drawing:
    '''a drawing object - eg container for shapes or charts
we assume user specifies dimensions in pixels; units are
converted to EMU in the drawing part
'''
    count = 0
    
    def __init__(self):
        self.name = ''
        self.description = ''
        self.coordinates = ((1, 2), (16, 8))
        self.left = 0
        self.top = 0
        self._width = 21
        self._height = 192
        self.resize_proportional = False
        self.rotation = 0
        self.anchortype = 'absolute'
        self.anchorcol = 0
        self.anchorrow = 0

    width = property()
    width = width.setter()
    height = property()
    height = height.setter()
    
    def set_dimension(self, w = 0, h = 0):
        xratio = w / self._width
        yratio = h / self._height
        if self.resize_proportional:
            if w:
                if h:
                    if xratio * self._height < h:
                        self._height = math.ceil(xratio * self._height)
                        self._width = w
                    return None
                self._width = None.ceil(yratio * self._width)
                self._height = h
                return None

    anchor = property()
