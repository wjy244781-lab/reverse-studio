from __future__ import annotations
from dataclasses import dataclass
from typing import ClassVar, Callable
import pandas as pd
from pandas import DataFrame
from seaborn._core.scales import Scale
from seaborn._core.groupby import GroupBy
from seaborn._stats.base import Stat
from seaborn._statistics import EstimateAggregator, WeightedAggregator
from seaborn._core.typing import Vector
Agg = dataclass()
Est = dataclass()
Rolling = dataclass()
