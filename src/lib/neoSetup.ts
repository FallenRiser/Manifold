import { asset } from "./asset";

// Hidden preambles for the asteroid capstone's code cells. The file is fetched once (3 MB, zipped), kept in
// Pyodide's own file system as neo_v2.csv, and every cell starts from a fresh copy of it.
// scripts/neo_regen.py runs the same text on a computer, where the file is already there.

/** df: the whole file */
export const NEO_SETUP = `import os
import numpy as np
import pandas as pd
pd.set_option("display.width", 100)
if not os.path.exists("neo_v2.csv"):
    import gzip
    from pyodide.http import pyfetch
    _raw = await (await pyfetch("${asset("/capstone/neo_v2.csv.gz")}")).bytes()
    open("neo_v2.csv", "wb").write(gzip.decompress(_raw) if _raw[:2] == bytes([31, 139]) else _raw)
if "_neo" not in globals():
    _neo = pd.read_csv("neo_v2.csv")
df = _neo.copy()`;

/** plus the three features and the grouped split of act 4 */
export const NEO_MODEL_SETUP = `${NEO_SETUP}
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import average_precision_score, roc_auc_score
features = ["absolute_magnitude", "relative_velocity", "miss_distance"]
X, y = df[features].to_numpy(), df["hazardous"].astype(int).to_numpy()
train, test = next(GroupShuffleSplit(test_size=0.25, random_state=0).split(X, y, groups=df["id"]))
X_train, X_test, y_train, y_test = X[train], X[test], y[train], y[test]`;

/** plus the table with one row per asteroid, tested on the same asteroids */
export const NEO_ROCK_SETUP = `${NEO_MODEL_SETUP}
from sklearn.ensemble import HistGradientBoostingClassifier
rocks = df.groupby("id").agg(H=("absolute_magnitude", "first"), closest=("miss_distance", "min"),
                             speed=("relative_velocity", "median"), flybys=("id", "size"),
                             hazardous=("hazardous", "first"))
rocks["hazardous"] = rocks["hazardous"].astype(int)
held_out = rocks.index.isin(df["id"].iloc[test])
rocks_train, rocks_test = rocks[~held_out], rocks[held_out]`;
