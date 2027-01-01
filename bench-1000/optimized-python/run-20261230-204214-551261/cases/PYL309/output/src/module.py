'''
pygments.styles.solarized
~~~~~~~~~~~~~~~~~~~~~~~~~

Solarized by Camil Staps

A Pygments style for the Solarized themes (licensed under MIT).
See: https://github.com/altercation/solarized

:copyright: Copyright 2006-2025 by the Pygments team, see AUTHORS.
:license: BSD, see LICENSE for details.
'''
from pygments.style import Style
from pygments.token import Comment, Error, Generic, Keyword, Name, Number, Operator, String, Token
__all__ = [
    'SolarizedLightStyle',
    'SolarizedDarkStyle']

def make_style(colors):
    return {
        **{ },
        **{
            Error: 'bg:' + colors['red'],
            Generic.Traceback: colors['blue'],
            Generic.EmphStrong: 'bold italic',
            Generic.Strong: 'bold',
            Generic.Prompt: 'bold ' + colors['blue'],
            Generic.Output: colors['base0'],
            Generic.Inserted: colors['green'],
            Generic.Subheading: 'underline',
            Generic.Heading: 'bold',
            Generic.Error: colors['red'],
            Generic.Emph: 'italic' } }

DARK_COLORS = { }
LIGHT_COLORS = { }

class SolarizedDarkStyle(Style):
    '''
The solarized style, dark.
'''
    name = 'solarized-dark'
    styles = make_style(DARK_COLORS)
    background_color = DARK_COLORS['base03']
    highlight_color = DARK_COLORS['base02']
    line_number_color = DARK_COLORS['base01']
    line_number_background_color = DARK_COLORS['base02']


class SolarizedLightStyle(SolarizedDarkStyle):
    '''
The solarized style, light.
'''
    name = 'solarized-light'
    styles = make_style(LIGHT_COLORS)
    background_color = LIGHT_COLORS['base03']
    highlight_color = LIGHT_COLORS['base02']
    line_number_color = LIGHT_COLORS['base01']
    line_number_background_color = LIGHT_COLORS['base02']
