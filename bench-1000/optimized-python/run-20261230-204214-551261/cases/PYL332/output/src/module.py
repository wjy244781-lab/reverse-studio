'''Manager to read and modify config data in JSON files.
'''
from __future__ import annotations
import errno
import json
import os
from typing import Any
from traitlets.config import LoggingConfigurable
from traitlets.traitlets import Unicode

def recursive_update(target, new):
    '''Recursively update one dictionary using another.

None values will delete their keys.
'''
    for k, v in new.items():
        if isinstance(v, dict):
            if k not in target:
                target[k] = { }
            recursive_update(target[k], v)
            if not target[k]:
                del target[k]
                continue
            continue
        if v is None:
            target.pop(k, None)
            continue
        target[k] = v


class BaseJSONConfigManager(LoggingConfigurable):
    '''General JSON config manager

Deals with persisting/storing config in a json file
'''
    config_dir = Unicode('.')
    
    def ensure_config_dir_exists(self):
        
        try:
            os.makedirs(self.config_dir, 493)
            return None
        except OSError as e:
            if e.errno != errno.EEXIST:
                pass
            raise 
            e = None
            return None
            e = None


    
    def file_name(self, section_name):
        return os.path.join(self.config_dir, section_name + '.json')

    
    def get(self, section_name):
        """Retrieve the config data for the specified section.

Returns the data as a dictionary, or an empty dictionary if the file
doesn't exist.
"""
        filename = self.file_name(section_name)
        if os.path.isfile(filename):
            f = filename(encoding = 'utf-8')
            open(None, None)
        return json.load(f)
        return { }
        with None:
            if not None:
                pass

    
    def set(self, section_name, data):
        '''Store the given config data.'''
        filename = self.file_name(section_name)
        self.ensure_config_dir_exists()
        f = filename('w', encoding = 'utf-8')
        data(f, indent = 2)
        json.dump(None, None)
        return None
        with None:
            if not open:
                pass

    
    def update(self, section_name, new_data):
        '''Modify the config section by recursively updating it with new_data.

Returns the modified config data as a dictionary.
'''
        data = self.get(section_name)
        recursive_update(data, new_data)
        self.set(section_name, data)
        return data
