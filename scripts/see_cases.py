"""Every number behind the "Seeing more than a label" track.

    python scripts/see_cases.py boxes twins      # run these parts and store their numbers
    python scripts/see_cases.py --check boxes    # run them and compare with what is stored

They write src/data/seeFacts.json, and what the labs need goes to src/data/seeNets.json. The world is a tray of 32 by 32 pixels
with one to four digits from scikit-learn on it, in five sizes. So every box, every outline and every caption is known exactly,
and nothing had to be downloaded or labelled by hand. Processor only, three threads.
"""
import tempfile
from pathlib import Path

import conv_cases as cc
import seq_cases as sc
from conv_cases import *

sc.OUT, sc.NETS = ROOT / "src" / "data" / "seeFacts.json", ROOT / "src" / "data" / "seeNets.json"
S, CELL = 32, 4                                             # the tray, and how many pixels one place of the last map stands for
G = S // CELL
SIZES = (8, 10, 12, 14, 16)
X, Y, Xt, Yt = digits()
BIG = {k: {n: Fn.interpolate(Z[:, None], size=(n, n), mode="bilinear", align_corners=False)[:, 0] for n in SIZES} for k, Z in (("train", X), ("test", Xt))}
LAB = {"train": Y, "test": Yt}


def iou(a, b):
    "a: n x 4, b: m x 4, each box as left, top, right, bottom"
    lo, hi = torch.maximum(a[:, None, :2], b[None, :, :2]), torch.minimum(a[:, None, 2:], b[None, :, 2:])
    i = (hi - lo).clamp_min(0).prod(2); area = lambda q: (q[:, 2:] - q[:, :2]).prod(1)
    return i / (area(a)[:, None] + area(b)[None] - i)


def tight(p):
    "the box around the ink of a digit"
    on = p > .25; r, c = torch.where(on.any(1))[0], torch.where(on.any(0))[0]
    return int(c[0]), int(r[0]), int(c[-1]) + 1, int(r[-1]) + 1


def tray(g, part="train", n=None, overlap=.1, sizes=SIZES):
    "one tray: the picture, the boxes, the digits, and for each pixel what it belongs to (10: nothing)"
    n = n or int(torch.randint(1, 5, (1,), generator=g)); P = torch.zeros(S, S); M = torch.full((S, S), 10); B, C = [], []
    for _ in range(40):
        if len(B) == n:
            break
        k, s = int(torch.randint(len(LAB[part]), (1,), generator=g)), sizes[int(torch.randint(len(sizes), (1,), generator=g))]
        p = BIG[part][s][k]; a, t = (int(v) for v in torch.randint(0, S - s + 1, (2,), generator=g)); q = tight(p)
        b = torch.tensor([[a + q[0], t + q[1], a + q[2], t + q[3]]], dtype=torch.float32)
        if B and iou(b, torch.stack(B)).max() > overlap:
            continue
        P[t:t + s, a:a + s] = torch.maximum(P[t:t + s, a:a + s], p); M[t:t + s, a:a + s] = torch.where(p > .25, LAB[part][k], M[t:t + s, a:a + s])
        B.append(b[0]); C.append(int(LAB[part][k]))
    return P, torch.stack(B), torch.tensor(C), M


def trays(count, seed, part="train", **k):
    g = torch.Generator().manual_seed(seed); return [tray(g, part, **k) for _ in range(count)]


def noisy(P, g, s=.08):
    return (P + s * torch.randn(P.shape, generator=g)).clamp(0, 1)


# ---------------------------------------------------------------- boxes
def finder(w=16):
    "three rounds of windows; at the end, each of 8 by 8 places says: anything here? which box? which digit?"
    c = lambda a, b: [nn.Conv2d(a, b, 3, padding=1), nn.ReLU()]
    return nn.Sequential(*c(1, w), nn.MaxPool2d(2), *c(w, 2 * w), nn.MaxPool2d(2), *c(2 * w, 3 * w), *c(3 * w, 3 * w), nn.Conv2d(3 * w, 15, 1))


mid = (torch.arange(G) + .5) * CELL


def targets(B, C):
    "every place near the middle of a thing is responsible for it"
    ob, bx, cl = torch.zeros(G, G), torch.zeros(4, G, G), torch.zeros(G, G, dtype=torch.long)
    for b, c in zip(B, C):
        x, y = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        on = ((mid[None, :] - x).abs() < CELL) & ((mid[:, None] - y).abs() < CELL)
        ob[on] = 1; cl[on] = c
        v = torch.stack([(x - mid[None, :]).expand(G, G) / CELL, (y - mid[:, None]).expand(G, G) / CELL, torch.full((G, G), float(torch.log((b[2] - b[0]) / 10))), torch.full((G, G), float(torch.log((b[3] - b[1]) / 10)))])
        bx[:, on] = v[:, on]
    return ob, bx, cl


def bank(n, seed, **k):
    L = trays(n, seed, **k); T = [targets(b, c) for _, b, c, _ in L]
    return torch.stack([a[0] for a in L])[:, None], torch.stack([t[0] for t in T]), torch.stack([t[1] for t in T]), torch.stack([t[2] for t in T]), torch.stack([a[3] for a in L])


def fit_finder(seed, data, steps=4000, w=16):
    P, ob, bx, cl, _ = data
    torch.manual_seed(seed); m = finder(w); opt = torch.optim.AdamW(m.parameters(), 2e-3, weight_decay=1e-3); g = torch.Generator().manual_seed(seed + 1)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = 2e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        j = torch.randint(len(P), (32,), generator=g); o = m(noisy(P[j], g)); on = ob[j] > 0
        l = Fn.binary_cross_entropy_with_logits(o[:, 0], ob[j]) * 4 + Fn.l1_loss(o[:, 1:5].permute(0, 2, 3, 1)[on], bx[j].permute(0, 2, 3, 1)[on]) + Fn.cross_entropy(o[:, 5:].permute(0, 2, 3, 1)[on], cl[j][on])
        opt.zero_grad(), l.backward(), opt.step()
    return m.eval()


@torch.no_grad()
def raw_boxes(m, P, least=.05):
    "for each tray: boxes, how sure, which digit. Before anything is thrown away"
    o = m(P); out = []
    for q in o:
        p = torch.sigmoid(q[0]); c = torch.softmax(q[5:], 0); v, k = c.max(0); on = p > least
        x, y = mid[None, :] + q[1] * CELL, mid[:, None] + q[2] * CELL; w, h = 10 * torch.exp(q[3]), 10 * torch.exp(q[4])
        out.append((torch.stack([x - w / 2, y - h / 2, x + w / 2, y + h / 2], -1)[on], (p * v)[on], k[on]))
    return out


def one_each(b, s, k, limit):
    "the surest box stays, and everything that overlaps it by more than the limit goes"
    order, keep = s.argsort(descending=True).tolist(), []
    while order:
        i = order.pop(0); keep.append(i)
        if order:
            r = iou(b[i:i + 1], b[order])[0]; order = [j for j, v in zip(order, r.tolist()) if v <= limit]
    return b[keep], s[keep], k[keep]


def mark(found, true, need=.5):
    "average precision over the ten digits; found and true: one entry per tray"
    ap, curves = [], []
    for c in range(10):
        L, n = [], 0
        for (b, s, k), (tb, tc) in zip(found, true):
            t = tb[tc == c]; n += len(t); free = torch.ones(len(t), dtype=torch.bool); i = torch.where(k == c)[0]
            for j in i[s[i].argsort(descending=True)].tolist():
                r = iou(b[j:j + 1], t)[0] * free if len(t) else torch.zeros(0)
                hit = len(t) > 0 and float(r.max()) >= need
                if hit:
                    free[int(r.argmax())] = False
                L.append((float(s[j]), hit))
        L.sort(key=lambda v: -v[0]); h = np.cumsum([v[1] for v in L]) if L else np.zeros(1); p = h / np.arange(1, len(h) + 1); r = h / max(n, 1)
        env = np.maximum.accumulate(p[::-1])[::-1]; ap.append(float(np.sum(np.diff(np.r_[0, r]) * env))); curves.append((p, r))
    return float(np.mean(ap)), curves


def scene(P, B, C, raw):
    return {"px": ["".join("0123456789abcdefg"[int(round(float(v) * 16))] for v in r) for r in P], "true": [[int(v) for v in b] + [int(c)] for b, c in zip(B, C)],
            "raw": [[round(float(v), 1) for v in b] + [round(float(s), 2), int(k)] for b, s, k in zip(*raw)]}


def finders(data):
    "three starts, kept in the temporary folder so that two parts can share them"
    f = Path(tempfile.gettempdir()) / "see_finders.pt"
    if f.exists():
        M = [finder() for _ in range(3)]
        for m, w in zip(M, torch.load(f)):
            m.load_state_dict(w); m.eval()
        return M
    M = [fit_finder(s, data) for s in range(3)]; torch.save([m.state_dict() for m in M], f)
    return M


def part_boxes():
    data = bank(6000, 1); easy, full = trays(400, 77, "test"), trays(400, 78, "test", n=4, overlap=.45, sizes=(12, 14, 16)); res = {"limits": [.1, .2, .3, .4, .5, .6, .7, .8, .9, 1.], "spread out": [], "crowded": []}
    M = finders(data)
    pics = lambda L: torch.stack([a[0] for a in L])[:, None]; true = lambda L: [(a[1], a[2]) for a in L]
    for name, L in (("spread out", easy), ("crowded", full)):
        R = [raw_boxes(m, pics(L)) for m in M]
        for t in res["limits"]:
            res[name].append(r3(np.mean([mark([one_each(*q, t) for q in r], true(L))[0] for r in R]))); print(name, t, res[name][-1], flush=True)
        if name == "spread out":
            F = [[one_each(*q, .4) for q in r] for r in R]
            res["by strictness"] = {str(n): r3(np.mean([mark(f, true(L), n)[0] for f in F])) for n in (.3, .5, .6, .7, .75, .8, .9)}; print(res["by strictness"])
            res["boxes per thing before"] = r3(np.mean([sum(int((q[1] > .3).sum()) for q in r) for r in R]) / sum(len(a[1]) for a in L)); res["weights"] = size(M[0])
            # every box above a threshold: how many are right, how many things are found?
            rows = []
            for t in (.1, .2, .3, .4, .5, .6, .7, .8, .9):
                a = []
                for f in F:
                    ok = got = 0
                    for (b, s, k), (tb, tc) in zip(f, true(L)):
                        j = s >= t; got += int(j.sum())
                        if j.any():
                            r = iou(b[j], tb) * (k[j][:, None] == tc[None]); ok += int((r.max(0).values >= .5).sum())
                    a.append((ok / max(got, 1), ok / sum(len(q[1]) for q in true(L))))
                rows.append([t, *[r3(v) for v in np.mean(a, 0)]])
            res["by threshold"] = rows; print(rows)
        nets["trays " + name] = [scene(L[i][0], L[i][1], L[i][2], R[0][i]) for i in range(10)]
    facts["boxes"] = res


def part_twice():
    "look once: the finder names the digit itself. Look twice: a second network gets the piece cut out, always at the same size"
    data = bank(6000, 1); M = finders(data)

    def cut(P, b, n=16):
        x = torch.linspace(0, 1, n); gx = b[:, 0:1] + (b[:, 2:3] - b[:, 0:1]) * x; gy = b[:, 1:2] + (b[:, 3:4] - b[:, 1:2]) * x
        q = torch.stack([gx[:, None].expand(-1, n, n), gy[:, :, None].expand(-1, n, n)], -1) / S * 2 - 1
        return Fn.grid_sample(P, q, align_corners=False)
    src = trays(6000, 1); pi = torch.tensor([i for i, a in enumerate(src) for _ in a[1]]); pb, pc = torch.cat([a[1] for a in src]), torch.cat([a[2] for a in src])

    def second(seed):
        def batch(g):
            j = torch.randint(len(pi), (64,), generator=g); wide = (pb[j, 2:] - pb[j, :2]).repeat(1, 2)
            return cut(noisy(data[0][pi[j]], g), pb[j] + wide * (.08 * torch.randn(64, 4, generator=g))), pc[j]
        return fit(lambda: nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(512, 64), nn.ReLU(), nn.Linear(64, 10)), batch, 3000, 2e-3, seed)
    C = [second(s) for s in range(3)]; L = trays(400, 77, "test"); P = torch.stack([a[0] for a in L])[:, None]; true = [(a[1], a[2]) for a in L]; once, twice, t1, t2 = [], [], [], []
    for m, c in zip(M, C):
        t = time.time(); F = [one_each(*q, .4) for q in raw_boxes(m, P)]; t1.append(time.time() - t); once.append(mark(F, true)[0]); t = time.time(); N = []
        with torch.no_grad():
            for p, (b, s, k) in zip(P, F):
                q = torch.softmax(c(cut(p[None].expand(len(b), -1, -1, -1), b)), 1); v, k2 = q.max(1); N.append((b, s * v, k2))
        t2.append(time.time() - t); twice.append(mark(N, true)[0])
    facts["twice"] = {"once": many(once), "twice": many(twice), "ms once": r3(1000 * np.mean(t1) / 400), "ms for the second look": r3(1000 * np.mean(t2) / 400)}; print(facts["twice"])


# ---------------------------------------------------------------- which pixels
class Hourglass(nn.Module):
    def __init__(s, out=11, skip=True, small=False, w=16):
        super().__init__(); s.skip, s.small = skip, small
        c = lambda a, b: nn.Sequential(nn.Conv2d(a, b, 3, padding=1), nn.ReLU(), nn.Conv2d(b, b, 3, padding=1), nn.ReLU())
        s.a, s.b, s.c = c(1, w), c(w, 2 * w), c(2 * w, 4 * w); k = 1 if skip else 0
        s.d, s.e = c(4 * w + 2 * w * k, 2 * w), c(2 * w + w * k, w); s.end = nn.Conv2d(4 * w if small else w, out, 1)

    def forward(s, x):
        up = lambda q, n=2: Fn.interpolate(q, scale_factor=n, mode="bilinear", align_corners=False)
        a = s.a(x); b = s.b(Fn.max_pool2d(a, 2)); c = s.c(Fn.max_pool2d(b, 2))
        if s.small:
            return up(s.end(c), 4)
        d = s.d(torch.cat([up(c), b], 1) if s.skip else up(c))
        return s.end(s.e(torch.cat([up(d), a], 1) if s.skip else up(d)))


def fit_map(make, P, T, seed, loss, steps=3000, lr=2e-3):
    torch.manual_seed(seed); m = make(); opt = torch.optim.AdamW(m.parameters(), lr, weight_decay=1e-4); g = torch.Generator().manual_seed(seed + 1)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        j = torch.randint(len(P), (16,), generator=g); l = loss(m(noisy(P[j], g)), T[j]); opt.zero_grad(), l.backward(), opt.step()
    return m.eval()


def shares(p, t, k):
    "overlap for each kind: common pixels over all pixels that either of the two gives to it"
    return [float(((p == c) & (t == c)).sum()) / max(1, float(((p == c) | (t == c)).sum())) for c in range(k)]


def part_masks():
    P, _, _, _, M = bank(3000, 2); L = trays(300, 79, "test"); Pt, Mt = torch.stack([a[0] for a in L])[:, None], torch.stack([a[3] for a in L]); res = {}
    for name, k in (("only coarse", {"small": True, "skip": False}), ("without shortcuts", {"skip": False}), ("U-Net", {})):
        q = []
        for s in range(3):
            m = fit_map(lambda: Hourglass(**k), P, M, s, Fn.cross_entropy)
            with torch.no_grad():
                a = m(Pt).argmax(1)
            q.append((float((a == Mt).float().mean()), np.mean(shares(a, Mt, 11)[:10]), shares((a < 10).long(), (Mt < 10).long(), 2)[1]))
            if s == 0:
                nets["masks " + name] = [["".join("0123456789."[int(v)] for v in r) for r in a[i]] for i in range(6)]
        res[name] = {"pixels right": r3(np.mean([v[0] for v in q])), "digits": r3(np.mean([v[1] for v in q])), "ink": r3(np.mean([v[2] for v in q])), "weights": size(m)}; print(name, res[name], flush=True)
    nets["masks true"] = [["".join("0123456789."[int(v)] for v in r) for r in Mt[i]] for i in range(6)]; nets["masks trays"] = [scene(L[i][0], L[i][1], L[i][2], ([], [], []))["px"] for i in range(6)]
    res["nothing everywhere"] = r3((Mt == 10).float().mean()); facts["masks"] = res


def scratched(n, seed, part="train"):
    "trays with one or two scratches of three to five pixels, and what's scratched"
    g = torch.Generator().manual_seed(seed); L = trays(n, seed, part); P, T = torch.stack([a[0] for a in L]), torch.zeros(n, S, S)
    for i in range(n):
        for _ in range(int(torch.randint(0, 3, (1,), generator=g))):
            x, y, k = (int(torch.randint(4, S - 6, (1,), generator=g)) for _ in range(3)); d = int(torch.randint(2, (1,), generator=g)) * 2 - 1
            for j in range(3 + k % 3):
                a, b = min(S - 1, y + j), min(S - 1, max(0, x + d * j)); P[i, a, b] = .55 if P[i, a, b] < .3 else .1; T[i, a, b] = 1
    return P[:, None], T


def part_rare():
    P, T = scratched(3000, 3); Pt, Tt = scratched(500, 80, "test"); res = {"share of the scratches": r4(T.mean())}
    soft = lambda z, t: 1 - (2 * (torch.sigmoid(z[:, 0]) * t).sum() + 1) / (torch.sigmoid(z[:, 0]).sum() + t.sum() + 1)
    bce = Fn.binary_cross_entropy_with_logits
    def focal(z, t):
        p = torch.sigmoid(z[:, 0]); q = torch.where(t > 0, p, 1 - p); return (-(1 - q) ** 2 * torch.log(q.clamp_min(1e-6))).mean() * 10
    for name, f in (("plain", lambda z, t: bce(z[:, 0], t)), ("each scratch pixel counts 50 times", lambda z, t: bce(z[:, 0], t, pos_weight=torch.tensor(50.))), ("overlap as the loss", soft), ("overlap and plain", lambda z, t: soft(z, t) + bce(z[:, 0], t)), ("easy pixels count less", focal)):
        q = []
        for s in range(3):
            m = fit_map(lambda: Hourglass(1), P, T, s, f)
            with torch.no_grad():
                a = m(Pt)[:, 0] > 0
            t = Tt > 0; h = float((a & t).sum()); q.append((float((a == t).float().mean()), h / max(1, float(a.sum())), h / float(t.sum()), h / float((a | t).sum())))
        res[name] = dict(zip(("pixels right", "reported rightly", "found", "overlap"), (r3(v) for v in np.mean(q, 0)))); print(name, res[name], flush=True)
    res["never report anything"] = {"pixels right": r3(1 - (Tt > 0).float().mean()), "found": 0., "overlap": 0.}; facts["rare"] = res


# ---------------------------------------------------------------- pictures as sentences
class Tiles(nn.Module):
    "cut the picture into tiles, treat them as words"

    def __init__(s, side=20, tile=4, d=48, out=10, layers=2, place=True, chans=1):
        super().__init__(); s.t, n = tile, (side // tile) ** 2; s.into = nn.Linear(tile * tile * chans, d); s.where = nn.Parameter(torch.randn(n, d) * .02) if place else None
        s.body = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 2 * d, 0., "gelu", batch_first=True, norm_first=True), layers, enable_nested_tensor=False); s.end = nn.Linear(d, out)

    def cut(s, x):
        return Fn.unfold(x, s.t, stride=s.t).transpose(1, 2)

    def forward(s, x):
        h = s.into(s.cut(x)); h = h + s.where if s.where is not None else h
        return s.end(s.body(h).mean(1))


def part_tiles():
    T = put(Xt, torch.Generator().manual_seed(5)); res = {}
    for n in (100, 400, 1200):
        for name, make, lr in (("windows", lambda: cnn(16, 32), 3e-3), ("tiles", lambda: Tiles(), 1.5e-3), ("tiles without places", lambda: Tiles(place=False), 1.5e-3), ("plain", lambda: mlp(64), 2e-3)):
            a = [acc(fit(make, lambda g: (lambda q: (put(q[0], g), q[1]))(pick(X[:n], Y[:n], g)), 4000, lr, s), T, Yt) for s in range(3)]; res[f"{n} {name}"] = many(a); print(n, name, res[f"{n} {name}"], flush=True)
    res["weights"] = {"windows": size(cnn(16, 32)), "tiles": size(Tiles()), "plain": size(mlp(64))}; facts["tiles"] = res


# ---------------------------------------------------------------- without labels
def bend(P, g, moves=True, turns=True, light=True):
    "the same digits, moved, turned, made larger or smaller, darker and noisy"
    n = len(P); u = lambda a, b: a + (b - a) * torch.rand(n, generator=g)
    r, k = (u(-.4, .4) if turns else torch.zeros(n)), (u(.8, 1.3) if turns else torch.ones(n)); x, y = (u(-.55, .55), u(-.55, .55)) if moves else (torch.zeros(n), torch.zeros(n))
    A = torch.stack([torch.stack([torch.cos(r) * k, -torch.sin(r) * k, x], 1), torch.stack([torch.sin(r) * k, torch.cos(r) * k, y], 1)], 1)
    q = Fn.grid_sample(put(P, None, "middle"), Fn.affine_grid(A, (n, 1, 20, 20), align_corners=False), align_corners=False)
    return (q * u(.5, 1.2)[:, None, None, None] + .1 * torch.randn(q.shape, generator=g)).clamp(0, 1) if light else q


def body(d=64):
    return nn.Sequential(nn.Conv2d(1, 24, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(24, 48, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(48, d, 3, padding=1), nn.ReLU(), nn.AdaptiveMaxPool2d(1), nn.Flatten())


def pull(a, b, heat=.2):
    z = Fn.normalize(torch.cat([a, b]), dim=1); s = z @ z.T / heat; n = len(a); s.fill_diagonal_(-1e9)
    return Fn.cross_entropy(s, torch.cat([torch.arange(n) + n, torch.arange(n)]))


def twins(seed, steps=3000, how="push", heat=.2, batch=128, **k):
    torch.manual_seed(seed); m, head, guess = body(), nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 32)), nn.Sequential(nn.Linear(32, 32), nn.ReLU(), nn.Linear(32, 32))
    opt = torch.optim.AdamW([*m.parameters(), *head.parameters(), *guess.parameters()], 2e-3, weight_decay=1e-4); g = torch.Generator().manual_seed(seed + 1); near = lambda a, b: -Fn.cosine_similarity(a, b).mean()
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = 2e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        P = X[torch.randperm(len(X), generator=g)[:batch]]; a, b = head(m(bend(P, g, **k))), head(m(bend(P, g, **k)))
        l = pull(a, b, heat) if how == "push" else near(a, b) if how == "only pull" else (near(guess(a), b.detach()) + near(guess(b), a.detach())) / 2 if how == "guess, one side held still" else (near(guess(a), b) + near(guess(b), a)) / 2
        opt.zero_grad(), l.backward(), opt.step()
    return m.eval(), head.eval()


def probe(f, n, seeds=5):
    "a simple straight classifier on top, trained with n labels; digits anywhere on the canvas"
    from sklearn.linear_model import LogisticRegression
    with torch.no_grad():
        T = f(put(Xt, torch.Generator().manual_seed(5))).numpy(); out = []
        for s in range(seeds):
            g = torch.Generator().manual_seed(s); j = torch.cat([torch.where(Y == c)[0][torch.randperm(int((Y == c).sum()), generator=g)[:n // 10]] for c in range(10)]); A = torch.cat([f(put(X[j], g)) for _ in range(8)]).numpy()
            mu, sd = A.mean(0), A.std(0) + 1e-6; out.append(LogisticRegression(C=1., max_iter=2000).fit((A - mu) / sd, Y[j].repeat(8).numpy()).score((T - mu) / sd, Yt.numpy()))
    return float(np.mean(out))


def part_twins():
    res = {"labels": [10, 50, 200, 1000]}
    def row(name, fs):
        res[name] = [r3(np.mean([probe(f, n) for f in fs])) for n in res["labels"]]; print(name, res[name], flush=True)
    row("raw pixels", [lambda x: x.flatten(1)])
    fresh = []
    for s in range(3):
        torch.manual_seed(s); fresh.append(body().eval())
    row("network that has learned nothing", fresh)
    T = [twins(s) for s in range(3)]; row("twins, no labels", [m for m, _ in T])
    row("twins without moving", [twins(s, moves=False)[0] for s in range(3)])
    row("twins with a small batch", [twins(s, batch=16)[0] for s in range(3)])
    # with labels only: the same network, the same bending, trained on the few labels
    a = []
    for n in res["labels"]:
        v = []
        for s in range(3):
            g = torch.Generator().manual_seed(s); j = torch.cat([torch.where(Y == c)[0][torch.randperm(int((Y == c).sum()), generator=g)[:n // 10]] for c in range(10)])
            v.append(acc(fit(lambda: nn.Sequential(body(), nn.Linear(64, 10)), lambda g, j=j: (lambda q: (bend(q[0], g), q[1]))(pick(X[j], Y[j], g)), 1500, 2e-3, s), put(Xt, torch.Generator().manual_seed(5)), Yt))
        a.append(r3(np.mean(v))); print("labels only", n, a[-1], flush=True)
    res["the same network, only the labels"] = a; facts["twins"] = res
    # a map of 300 test digits in the plane, before and after
    with torch.no_grad():
        P = put(Xt[:300], torch.Generator().manual_seed(6))
        for name, f in (("before", fresh[0]), ("after", T[0][0])):
            z = f(P); z = z - z.mean(0); U = torch.linalg.svd(z, full_matrices=False); q = U[0][:, :2] * U[1][:2]; q = q / q.abs().max(); nets["map " + name] = [[round(float(a), 2), round(float(b), 2), int(c)] for (a, b), c in zip(q, Yt[:300])]


def part_collapse():
    "four recipes, and three heats; half as long as in part_twins"
    res = {}
    for how in ("only pull", "guess, both sides move", "guess, one side held still", "push"):
        sp, pr = [], []
        for s in range(3):
            m, h = twins(s, 1500, how=how)
            with torch.no_grad():
                z = Fn.normalize(h(m(put(Xt, torch.Generator().manual_seed(5)))), dim=1); sp.append(float(z.std(0).mean()) * 32 ** .5)
            pr.append(probe(m, 50))
        res[how] = {"spread": r3(np.mean(sp)), "right with 50 labels": r3(np.mean(pr))}; print(how, res[how], flush=True)
    heat = {}
    for t in (.05, .2, 1.):
        heat[str(t)] = r3(np.mean([probe(twins(s, 1500, heat=t)[0], 50) for s in range(3)])); print("heat", t, heat[str(t)], flush=True)
    facts["collapse"], facts["heat"] = res, heat


class Hider(nn.Module):
    "tiles again: most of them are hidden, and the network fills them in"

    def __init__(s, d=64, side=16, tile=4):
        super().__init__(); s.t, s.n = tile, (side // tile) ** 2; s.into, s.where, s.gap = nn.Linear(tile * tile, d), nn.Parameter(torch.randn(s.n, d) * .02), nn.Parameter(torch.zeros(d))
        lay = lambda k: nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 2 * d, 0., "gelu", batch_first=True, norm_first=True), k, enable_nested_tensor=False)
        s.body, s.tail, s.out = lay(3), lay(1), nn.Linear(d, tile * tile)

    def seen(s, x, keep=None):
        w = Fn.unfold(x, s.t, stride=s.t).transpose(1, 2); h = s.into(w) + s.where
        return w, s.body(h if keep is None else torch.gather(h, 1, keep[..., None].expand(-1, -1, h.shape[2])))

    def forward(s, x, keep):
        w, h = s.seen(x, keep); full = s.gap.expand(len(x), s.n, -1).clone(); full = full.scatter(1, keep[..., None].expand(-1, -1, h.shape[2]), h) + s.where
        return w, s.out(s.tail(full))


def part_hide():
    Z, Zt = BIG["train"][16][:, None], BIG["test"][16][:, None]; res = {}
    def straight(f, n):
        from sklearn.linear_model import LogisticRegression
        with torch.no_grad():
            A, T = f(Z).numpy(), f(Zt).numpy(); mu, sd = A.mean(0), A.std(0) + 1e-6; out = []
            for s in range(5):
                g = torch.Generator().manual_seed(s); j = torch.cat([torch.where(Y == c)[0][torch.randperm(int((Y == c).sum()), generator=g)[:n // 10]] for c in range(10)]).numpy(); out.append(LogisticRegression(max_iter=2000).fit((A[j] - mu) / sd, Y[j]).score((T - mu) / sd, Yt))
        return float(np.mean(out))
    res["raw pixels"] = {"50": r3(straight(lambda x: x.flatten(1), 50)), "200": r3(straight(lambda x: x.flatten(1), 200))}
    for hide in (.25, .5, .75, .875):
        k = 16 - int(16 * hide); err, a, b = [], [], []
        for s in range(3):
            torch.manual_seed(s); m = Hider(); opt = torch.optim.AdamW(m.parameters(), 1.5e-3, weight_decay=.01); g = torch.Generator().manual_seed(s + 1)
            for i in range(4000):
                for q in opt.param_groups:
                    q["lr"] = 1.5e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / 4000))
                x = Z[torch.randint(len(Z), (64,), generator=g)]; keep = torch.rand(64, 16, generator=g).argsort(1)[:, :k]; w, o = m(x, keep); hid = torch.ones(64, 16).scatter(1, keep, 0.)
                l = (((o - w) ** 2).mean(2) * hid).sum() / hid.sum(); opt.zero_grad(), l.backward(), opt.step()
            m.eval()
            with torch.no_grad():
                keep = torch.rand(len(Zt), 16, generator=torch.Generator().manual_seed(9)).argsort(1)[:, :k]; w, o = m(Zt, keep); hid = torch.ones(len(Zt), 16).scatter(1, keep, 0.); err.append(float((((o - w) ** 2).mean(2) * hid).sum() / hid.sum()))
                if s == 0:
                    nets[f"hidden {hide}"] = [[[round(float(v), 2) for v in q] for q in o[i].clamp(0, 1)] + [sorted(keep[i].tolist())] for i in range(5)]
            f = lambda x: m.seen(x)[1].mean(1); a.append(straight(f, 50)); b.append(straight(f, 200))
        res[str(hide)] = {"error on hidden tiles": r4(np.mean(err)), "50": r3(np.mean(a)), "200": r3(np.mean(b))}; print(hide, res[str(hide)], flush=True)
    with torch.no_grad():
        nets["hidden true"] = [[[round(float(v), 2) for v in q] for q in Fn.unfold(Zt[i:i + 1], 4, stride=4).transpose(1, 2)[0]] for i in range(5)]
    facts["hide"] = res


# ---------------------------------------------------------------- pictures and words
NUM = "zero one two three four five six seven eight nine".split()
SPOT = {"top left": (2, 2), "top right": (2, 18), "bottom left": (18, 2), "bottom right": (18, 18)}
VOC = ["<pad>", "a", "small", "large", *NUM, "in", "the", "top", "bottom", "left", "right", "of", "is", "nothing", "an"]
side_by_side = lambda x, y: " left of ".join(("an " if v == 8 else "a ") + NUM[v] for v in (x, y))
ids = lambda s: [VOC.index(w) for w in s.split()]


def single(n, g, part="train", hold=(), only=False):
    "one digit in a corner, small or large, and a sentence about it. `hold`: pairs of digit and corner that never turn up"
    P, T, what = torch.zeros(n, 1, S, S), [], []; names = list(SPOT)
    while len(T) < n:
        k, c, big = int(torch.randint(len(LAB[part]), (1,), generator=g)), int(torch.randint(4, (1,), generator=g)), bool(torch.randint(2, (1,), generator=g)); y = int(LAB[part][k])
        if ((y, c) in hold) != only:
            continue
        s = 12 if big else 8; a, b = (v + int(torch.randint(0, 12 - s + 3, (1,), generator=g)) - 1 for v in SPOT[names[c]]); a, b = min(max(a, 0), S - s), min(max(b, 0), S - s)
        P[len(T), 0, a:a + s, b:b + s] = BIG[part][s][k]; T.append(f"a {'large' if big else 'small'} {NUM[y]} in the {names[c]}"); what.append((y, c, int(big)))
    return P, T, torch.tensor(what)


def pair(n, g, part="train"):
    "two different digits side by side: a three left of a five"
    P, T, what = torch.zeros(n, 1, S, S), [], []
    while len(T) < n:
        i, j = (int(v) for v in torch.randint(len(LAB[part]), (2,), generator=g)); a, b = int(LAB[part][i]), int(LAB[part][j])
        if a == b:
            continue
        for q, x in ((i, 2), (j, 18)):
            y, dx = int(torch.randint(0, S - 12, (1,), generator=g)), int(torch.randint(0, 3, (1,), generator=g)) - 1; P[len(T), 0, y:y + 12, x + dx:x + dx + 12] = BIG[part][12][q]
        T.append(side_by_side(a, b)); what.append((a, b, 0))
    return P, T, torch.tensor(what)


def words(T):
    n = max(len(t.split()) for t in T); return torch.tensor([ids(t) + [0] * (n - len(t.split())) for t in T])


class Both(nn.Module):
    "a network for pictures and one for sentences, into the same 32 numbers"

    def __init__(s, bag=True, d=32):
        super().__init__(); s.bag = bag
        s.eye = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(32, 48, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(48 * 16, 128), nn.ReLU(), nn.Linear(128, d))
        s.emb = nn.Embedding(len(VOC), 48, padding_idx=0); s.read = None if bag else nn.GRU(48, 64, batch_first=True); s.say = nn.Sequential(nn.Linear(48 if bag else 64, 64), nn.ReLU(), nn.Linear(64, d)); s.heat = nn.Parameter(torch.tensor(2.))

    def text(s, T):
        w = words(T); e = s.emb(w)
        h = e.sum(1) / (w > 0).sum(1, keepdim=True) if s.bag else s.read(e)[0][torch.arange(len(w)), (w > 0).sum(1) - 1]
        return Fn.normalize(s.say(h), dim=1)

    def picture(s, P):
        return Fn.normalize(s.eye(P), dim=1)


def marry(seed, bag, make, steps=2500, store=6000):
    g = torch.Generator().manual_seed(100 + seed); P, T, _ = make(store, g); torch.manual_seed(seed); m = Both(bag); opt = torch.optim.AdamW(m.parameters(), 2e-3, weight_decay=1e-3)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = 2e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        j = torch.randint(store, (96,), generator=g); t = [T[k] for k in j.tolist()]; z = m.picture(noisy(P[j], g)) @ m.text(t).T * m.heat.exp().clamp(max=50)
        same = torch.tensor([[a == b for b in t] for a in t]).float(); same = same / same.sum(1, keepdim=True)          # equal sentences are all right
        l = (Fn.cross_entropy(z, same) + Fn.cross_entropy(z.T, same)) / 2; opt.zero_grad(), l.backward(), opt.step()
    return m.eval()


def part_words():
    hold = tuple((y, (y * 3 + 1) % 4) for y in range(10)); names = list(SPOT); g = torch.Generator().manual_seed(7); res = {}
    A, B = single(1000, g, "test", hold), single(1000, g, "test", hold, True); Q = pair(1000, g, "test"); M = [marry(s, True, lambda n, g: single(n, g, "train", hold)) for s in range(3)]
    @torch.no_grad()
    def ask(m, P, prompts):
        return (m.picture(P) @ m.text(prompts).T).argmax(1)
    for name, (P, _, w) in (("pairs it knows", A), ("pairs it has never seen", B)):
        res[name] = {"which digit": r3(np.mean([(ask(m, P, [f"a {n}" for n in NUM]) == w[:, 0]).float().mean() for m in M])), "which corner": r3(np.mean([(ask(m, P, [f"in the {n}" for n in names]) == w[:, 1]).float().mean() for m in M])), "the whole sentence of 80": r3(np.mean([(ask(m, P, [f"a {z} {n} in the {c}" for n in NUM for c in names for z in ("small", "large")]) == w[:, 0] * 8 + w[:, 1] * 2 + w[:, 2]).float().mean() for m in M]))}; print(name, res[name], flush=True)
    for q in ("{}", "a {}", "the {}", "a large {}", "a small {} in the top left"):
        res.setdefault("wording", {})[q.format("three")] = r3(np.mean([(ask(m, A[0], [q.format(n) for n in NUM]) == A[2][:, 0]).float().mean() for m in M]))
    print(res["wording"])
    for name, bag in (("words in a bag", True), ("words in order", False)):
        v = []
        for s in range(3):
            m = marry(s, bag, pair)
            with torch.no_grad():
                z = m.picture(Q[0]); a, b = m.text([side_by_side(x, y) for x, y, _ in Q[2].tolist()]), m.text([side_by_side(y, x) for x, y, _ in Q[2].tolist()]); v.append(((z * a).sum(1) > (z * b).sum(1) + 1e-6).float().mean().item())
        res["left or right, " + name] = many(v); print(name, v, flush=True)
    facts["words"] = res
    with torch.no_grad():
        k = [int(torch.where((A[2][:, 0] == y))[0][i]) for y in range(6) for i in range(1)]; t = [A[1][i] for i in k]; nets["pictures and words"] = {"pictures": ["|".join("".join("0123456789abcdefg"[int(round(float(v) * 16))] for v in r) for r in A[0][i, 0]) for i in k], "words": t, "agree": [[round(float(v), 2) for v in r] for r in M[0].picture(A[0][k]) @ M[0].text(t).T]}


class Teller(nn.Module):
    "looks at the picture and answers a question, one word"

    def __init__(s, d=64):
        super().__init__(); s.eye = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(32, d, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2)); s.where = nn.Parameter(torch.randn(16, d) * .02)
        s.emb = nn.Embedding(len(VOC), d); s.pos = nn.Parameter(torch.randn(8, d) * .02); s.body = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 2 * d, 0., "gelu", batch_first=True, norm_first=True), 2, enable_nested_tensor=False); s.end = nn.Linear(d, len(VOC))

    def forward(s, P, w):
        a = s.eye(P).flatten(2).transpose(1, 2) + s.where; b = s.emb(w) + s.pos[:w.shape[1]]
        return s.end(s.body(torch.cat([a, b], 1))[:, -1])


def part_talk():
    "ask for the digit at the left or at the right. Then ask where there's nothing"
    def deck(n, g, part, empty):
        P, _, w = pair(n, g, part); side = torch.randint(2, (n,), generator=g); a = torch.where(side == 0, w[:, 0], w[:, 1]) + VOC.index("zero"); gone = torch.rand(n, generator=g) < empty
        for i in torch.where(gone)[0].tolist():
            P[i, 0, :, :16] = 0 if side[i] == 0 else P[i, 0, :, :16]; P[i, 0, :, 16:] = 0 if side[i] == 1 else P[i, 0, :, 16:]; a[i] = VOC.index("nothing")
        return P, torch.stack([torch.tensor(ids("the left is" if v == 0 else "the right is")) for v in side.tolist()]), a, gone
    res, nothing = {}, VOC.index("nothing")
    for name, share_ in (("never seen an empty side", 0.), ("one in fifty is empty", .02), ("one in five is empty", .2)):
        q = []
        for s in range(3):
            P, W, a, _ = deck(6000, torch.Generator().manual_seed(s), "train", share_); torch.manual_seed(s); m = Teller(); opt = torch.optim.AdamW(m.parameters(), 1.5e-3, weight_decay=1e-2); g = torch.Generator().manual_seed(s + 50)
            for i in range(3000):
                for z in opt.param_groups:
                    z["lr"] = 1.5e-3 * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / 3000))
                j = torch.randint(6000, (64,), generator=g); l = Fn.cross_entropy(m(noisy(P[j], g), W[j]), a[j]); opt.zero_grad(), l.backward(), opt.step()
            m.eval(); P, W, a, e = deck(1500, torch.Generator().manual_seed(99), "test", .5)
            with torch.no_grad():
                p = torch.softmax(m(P, W), 1)
            v, k = p.max(1); d = (k >= VOC.index("zero")) & (k <= VOC.index("nine")); q.append(((k == a)[~e].float().mean().item(), (k == nothing)[e].float().mean().item(), d[e].float().mean().item(), v[e].mean().item(), v[~e].mean().item()))
        res[name] = dict(zip(("right when there is a digit", "says nothing when there is none", "makes one up", "how sure on an empty side", "how sure on a digit"), (r3(v) for v in np.mean(q, 0)))); print(name, res[name], flush=True)
    facts["talk"] = res


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_") and f.__module__ == "__main__"})
