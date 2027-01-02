# The source of public/capstone/worked-on-my-desk-capstone.ipynb (runnable as a script, too). Rebuild the notebook with
#   python scripts/py_to_ipynb.py scripts/desk_notebook.py public/capstone/worked-on-my-desk-capstone.ipynb
# Lines before the first cell marker are not copied into it.

# %% [markdown]
# # It worked on my desk: the notebook
#
# A digit reader that scores 93% on the desk and 20% on its first day at the post office. This notebook goes through
# the whole day: the honest test, the first morning, the steps before the network, a hundred new drawings, and the
# threshold from which a person takes over.
#
# **Data.** The 1,797 digits that come with scikit-learn. Nothing gets downloaded. The drawings of the first day come from a simulated
# pen, defined below. **Runtime.** About a minute on an ordinary processor. **Needs** NumPy, SciPy, scikit-learn.
#
# The numbers differ a little from those on the pages: here there are three starts and fewer writers, so that it stays short.

# %%
import numpy as np
from scipy.ndimage import distance_transform_edt
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier
import warnings; warnings.filterwarnings("ignore")

X, y = load_digits(return_X_y=True); X = X / 16
A, a, B, b = X[:1198], y[:1198], X[1198:], y[1198:]      # the last 599 digits of the file: whole writers, set aside

def train(Z, z, rounds=150): return [MLPClassifier((64,), max_iter=rounds, random_state=s, alpha=0.01).fit(Z, z) for s in range(3)]
def right(nets, Z, z): return np.mean([n.score(Z, z) for n in nets])

desk = train(A, a)
print(f"on the desk, writers it never saw: {right(desk, B, b):.1%}")

# %% [markdown]
# ## A pen, and people who use it
# Each made-up writer has a size, a slant, a pen, and their own way of writing a 1, a 4 and a 7.

# %%
def arc(cx, cy, rx, ry, p, q, n=14):
    t = np.radians(np.linspace(p, q, n)); return [(cx + rx * np.cos(v), cy + ry * np.sin(v)) for v in t]

HOOK, FOOT = [(.25, .25), (.55, 0), (.55, 1)], [(.25, 1), (.85, 1)]
SHAPES = {0: [[arc(.5, .5, .32, .48, -90, 270, 26)]],
          1: [[[(.5, 0), (.5, 1)]], [HOOK], [HOOK, FOOT]],
          2: [[arc(.5, .27, .32, .27, -170, 40) + [(.15, 1), (.88, 1)]]],
          3: [[arc(.45, .26, .32, .26, -150, 90) + arc(.45, .75, .37, .25, -90, 150)]],
          4: [[[(.6, 0), (.1, .65), (.95, .65)], [(.68, .35), (.68, 1)]], [[(.2, 0), (.15, .5), (.85, .5)], [(.8, 0), (.75, 1)]]],
          5: [[[(.85, 0), (.25, 0), (.2, .45)] + arc(.45, .69, .38, .31, -120, 140, 16)]],
          6: [[[(.75, .02), (.35, .35)] + arc(.48, .7, .33, .3, -170, 190, 24)]],
          7: [[[(.1, 0), (.9, 0), (.4, 1)]], [[(.1, 0), (.9, 0), (.4, 1)], [(.3, .5), (.8, .5)]]],
          8: [[arc(.5, .25, .27, .25, 90, -270, 20) + arc(.5, .75, .34, .25, -90, 270, 20)]],
          9: [[arc(.48, .3, .33, .3, 20, -340, 22) + [(.8, .3), (.7, 1)]]]}

def write(digit, writer, rng, side=160):
    w = np.random.default_rng(10_000 + writer)
    size, wide, slant, turn, pen = w.uniform(.42, .75), w.uniform(.55, .82), w.normal(.05, .13), w.normal(0, .07), w.uniform(6, 12)
    style = [int(w.integers(len(SHAPES[c]))) for c in range(10)][digit]
    P = np.zeros((side, side)); Y, Z = np.mgrid[0:side, 0:side]
    wobble, phase = rng.normal(0, .018, (4, 2)), rng.uniform(0, 6, 4); at = rng.uniform(.36, .64), rng.uniform(.42, .58)
    R = np.array([[np.cos(turn), -np.sin(turn)], [np.sin(turn), np.cos(turn)]])
    for s in SHAPES[digit][style]:
        p = np.array(s, float); p += np.sin(np.outer(np.linspace(0, 3, len(p)), [1, 2, 3, 4]) + phase) @ wobble
        p = (p - .5) * [size * wide, size]; p[:, 0] -= slant * p[:, 1]; p = (p @ R.T + at) * side
        for u, v in zip(p[:-1], p[1:]):
            d = v - u; t = np.clip(((Z - u[0]) * d[0] + (Y - u[1]) * d[1]) / max(1e-6, d @ d), 0, 1)
            P = np.maximum(P, np.clip(pen / 2 + .5 - np.hypot(Z - u[0] - t * d[0], Y - u[1] - t * d[1]), 0, 1))
    return P

def office(writers, seed):
    rng = np.random.default_rng(seed); return [write(c, w, rng) for w in writers for c in range(10)], np.array([c for w in writers for c in range(10)])

fields, truth = office(range(0, 30), 1)                   # the first day: 300 drawings by 30 people
print(len(fields), "fields of", fields[0].shape)

# %% [markdown]
# ## The first morning
# One line makes 8 by 8 numbers out of a field. The shape fits, there is no error message.

# %%
squeezed = np.array([P.reshape(8, 20, 8, 20).mean(axis=(1, 3)).ravel() for P in fields])
print(f"right: {right(desk, squeezed, truth):.1%}")
print("what it answers, 0 to 9:", np.bincount(np.concatenate([n.predict(squeezed) for n in desk]), minlength=10))
print(f"ink: {squeezed.mean():.3f} against {A.mean():.3f} in training")

# %% [markdown]
# ## The steps from the label on the box, one at a time

# %%
INK = 0.305

def prepare(P, keep_shape=True, matched=True):
    r, c = np.where(P.max(axis=1) > .3)[0], np.where(P.max(axis=0) > .3)[0]
    if len(r) == 0: raise ValueError("no ink in this field")
    P = P[r[0]:r[-1] + 1, c[0]:c[-1] + 1]; h, w = P.shape; k = 32 / max(h, w)
    H, W = (max(1, round(h * k)), max(1, round(w * k))) if keep_shape else (32, 32)
    box = np.zeros((32, 32), bool); top, left = (32 - H) // 2, (32 - W) // 2
    box[top:top + H, left:left + W] = P[((np.arange(H) + .5) * h / H).astype(int)][:, ((np.arange(W) + .5) * w / W).astype(int)] > .5
    if matched:
        grow = box.mean() < INK; d = distance_transform_edt(~box if grow else box)
        box = min([box] + [(d <= q) if grow else (d > q) for q in np.arange(1, 7.1, .25)], key=lambda Q: abs(Q.mean() - INK))
    return (box.reshape(8, 4, 8, 4).sum(axis=(1, 3)) / 16).ravel()

for name, how in [("crop, stretch to fill", dict(keep_shape=False, matched=False)), ("crop, keep the shape", dict(matched=False)), ("and match the ink", {})]:
    Z = np.array([prepare(P, **how) for P in fields]); print(f"{name:24} right {right(desk, Z, truth):.1%}   ink {Z.mean():.3f}")
ready = Z

# %% [markdown]
# ## Who goes wrong? And a hundred drawings by ten people

# %%
guess = np.array([n.predict(ready) for n in desk])
print("first network, right for each digit:", {c: f"{np.mean(guess[:, truth == c] == c):.0%}" for c in range(10)})

new_fields, new_truth = office(range(30, 40), 2)
Q = np.array([prepare(P) for P in new_fields])
repaired = train(np.r_[A, np.repeat(Q, 6, axis=0)], np.r_[a, np.repeat(new_truth, 6)], 100)
only_new = train(Q, new_truth, 300)
check_fields, check_truth = office(range(100, 140), 3); C = np.array([prepare(P) for P in check_fields])      # 40 people nobody has used so far
print(f"\n{'':26} new writers   desk")
for name, nets in [("the desk's digits alone", desk), ("only the 100 drawings", only_new), ("old and new together", repaired)]:
    print(f"{name:26} {right(nets, C, check_truth):10.1%}   {right(nets, B, b):.1%}")

# %% [markdown]
# ## Six digits, and a person

# %%
rng = np.random.default_rng(7); codes = rng.integers(0, 10, (200, 6)); who = rng.integers(300, 380, 200)
Z = np.array([prepare(write(int(c), int(w), rng)) for w, code in zip(who, codes) for c in code])
P = np.mean([n.predict_proba(Z) for n in repaired], axis=0); ok = (P.argmax(axis=1).reshape(200, 6) == codes).all(axis=1); sure = P.max(axis=1).reshape(200, 6).min(axis=1)
print(f"digits right {np.mean(P.argmax(axis=1) == codes.ravel()):.1%}, codes right {ok.mean():.1%}")
print("threshold   read by a person   wrong town, of all")
for t in [0, 0.6, 0.8, 0.9]:
    print(f"{t:9}   {np.mean(sure < t):16.0%}   {np.mean((sure >= t) & ~ok):18.1%}")

# %% [markdown]
# ## A guard at the door
# Is there anything like this among the digits I know?

# %%
known = np.r_[A, Q]
far = lambda Z: np.sqrt(((Z[:, None] - known[None]) ** 2).sum(axis=2)).min(axis=1)
limit = np.quantile(far(C), 0.95)
turned = C.reshape(-1, 8, 8).transpose(0, 2, 1).reshape(-1, 64)
print(f"rows and columns swapped: the network is {np.mean([n.predict_proba(turned).max(axis=1).mean() for n in repaired]):.0%} sure, the guard stops {np.mean(far(turned) > limit):.0%}")

# %% [markdown]
# ## Your turn
# Draw a digit in any program, save it as a picture, load it as an array with 1 for ink, and send it through `prepare()`. Then print
# the 64 numbers next to a row of `A`. If you can't tell which is which, only then ask the network.
