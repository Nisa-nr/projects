"""Tedarikçi ve kapak görsellerini üretir (Blender Cycles, tamamen modellenmiş sahneler).

    pip install bpy pillow
    python tools/scenes.py                      hepsi, tam kalite
    python tools/scenes.py erguvan-yali hero    yalnızca bunlar
    python tools/scenes.py --draft              hızlı önizleme

Gerçek işletme fotoğrafı yüklendiğinde bu dosyaya gerek kalmaz.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
ARGS = sys.argv[1:]
DRAFT = '--draft' in ARGS
OUT = next((a[6:] for a in ARGS if a.startswith('--out=')), ROOT)
pi, tau, sin, cos = math.pi, math.tau, math.sin, math.cos
R = random.Random(1)


def hexc(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


# ---------- malzemeler ----------
MATS = {}


def mat(name, color='#ffffff', rough=.6, metal=0, glass=0, emit=0, sheen=0, coat=0, sub=0, noise=0, scale=8, wood=None, bump=0, ior=1.45, thin=False):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = hexc(color); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Transmission Weight'].default_value = glass; I['IOR'].default_value = ior; I['Sheen Weight'].default_value = sheen; I['Coat Weight'].default_value = coat
    if thin: I['Thin Wall'].default_value = True
    if sub: I['Subsurface Weight'].default_value = sub; I['Subsurface Scale'].default_value = .02
    if glass:  # gölge ışını camdan geçsin; yoksa kadehin altı simsiyah olur
        lp, tr, mx, out = (nt.nodes.new('ShaderNode' + t) for t in ('LightPath', 'BsdfTransparent', 'MixShader', 'OutputMaterial')); nt.nodes.remove(nt.nodes['Material Output'])
        nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    if emit: I['Emission Color'].default_value = hexc(color); I['Emission Strength'].default_value = emit
    if noise or wood or bump:
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); n = nt.nodes.new('ShaderNodeTexNoise')
        nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector'])
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
        if wood: mp.inputs['Scale'].default_value = wood
        fac = n.outputs[0]
        if noise or wood:
            r = nt.nodes.new('ShaderNodeValToRGB'); c = hexc(color); k = noise or .45
            r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
            r.color_ramp.elements[0].color = tuple(x * (1 - k) for x in c[:3]) + (1,); r.color_ramp.elements[1].color = c
            nt.links.new(fac, r.inputs[0]); nt.links.new(r.outputs[0], I['Base Color'])
        if bump:
            u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02
            nt.links.new(fac, u.inputs['Height']); nt.links.new(u.outputs[0], I['Normal'])
    MATS[name] = m
    return m


def std():
    """Ortak malzeme seti"""
    mat('plaster', '#f3ece1', .9, noise=.06, scale=3, bump=.25); mat('linen', '#fbf7f0', .85, sheen=.4, bump=.12, scale=60)
    mat('white', '#fffdf8', .35, coat=.4); mat('stone', '#d9cdbb', .85, noise=.22, scale=4, bump=.4); mat('gold', '#dcc096', .26, 1)
    mat('glass', '#ffffff', .02, glass=1, thin=True); mat('stem', '#ffffff', .03, glass=1); mat('wax', '#fbf3e4', .5, sub=.4); mat('flame', '#ffb765', emit=26); mat('bulb', '#ffca86', emit=16)
    mat('oak', '#b98a5c', .5, wood=(1, 14, 14), scale=2.2, bump=.1); mat('walnut', '#6b432b', .42, wood=(1, 12, 12), scale=2.4, bump=.08, coat=.2)
    mat('leaf', '#6f8a5f', .6, noise=.4, scale=1.4); mat('olive', '#8b9a77', .6, noise=.35, scale=1.4); mat('trunk', '#77624c', .9, noise=.4, scale=6)
    mat('grass', '#7c8f5c', .95, noise=.45, scale=2.5, bump=.6); mat('blush', '#f3d5cd', .6, sub=.2); mat('cream', '#fbf0e2', .6, sub=.2); mat('plum', '#6d3049', .6, sub=.1); mat('rose', '#d99a92', .6, sub=.2)
    mat('sage', '#8c9c85', .85, sheen=.3); mat('dark', '#1c1a19', .35); mat('steel', '#cfd0cf', .2, 1); mat('water', '#6f97a0', .08, bump=.5, scale=1.1); mat('terra', '#bf7d57', .85, noise=.2, scale=5)
    mat('wine', '#7a1f35', .1, glass=.5); mat('champ', '#f2cf8b', .03, glass=.85, thin=True); mat('black', '#0d0c0c', .12, coat=1); mat('floor', '#cbb79c', .35, wood=(1, 9, 1), scale=1.6)


# ---------- geometri ----------
def obj(name, verts, faces, m, smooth=True, mats=None, fm=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    for x in (mats or [m]): me.materials.append(MATS[x])
    if fm: me.polygons.foreach_set('material_index', fm)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    return o


class Kit:
    """Birden çok basit parçayı tek örgüde toplar; kopyaları hızlı çoğaltılır."""
    def __init__(s): s.v, s.f, s.m, s.names = [], [], [], []

    def mi(s, m):
        if m not in s.names: s.names.append(m)
        return s.names.index(m)

    def add(s, verts, faces, m):
        o = len(s.v); s.v += [tuple(v) for v in verts]; s.f += [tuple(i + o for i in f) for f in faces]; s.m += [s.mi(m)] * len(faces); return s

    def box(s, c, d, m, rot=(0, 0, 0)):
        x, y, z = (q / 2 for q in d); e = Euler(rot).to_matrix(); c = Vector(c)
        vs = [c + e @ Vector((a * x, b * y, k * z)) for a in (-1, 1) for b in (-1, 1) for k in (-1, 1)]
        return s.add(vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)

    def lathe(s, prof, m, c=(0, 0, 0), n=28, wob=None):
        """prof: [(yarıçap, z)]; wob(i, t) yarıçap çarpanı"""
        vs = [((r * (wob(a, k) if wob else 1)) * cos(a * tau / n) + c[0], (r * (wob(a, k) if wob else 1)) * sin(a * tau / n) + c[1], z + c[2]) for k, (r, z) in enumerate(prof) for a in range(n)]
        fs = [(k * n + a, k * n + (a + 1) % n, (k + 1) * n + (a + 1) % n, (k + 1) * n + a) for k in range(len(prof) - 1) for a in range(n)]
        return s.add(vs, fs, m)

    def rod(s, a, b, r, m, n=10, r2=None):
        a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_matrix(); r2 = r if r2 is None else r2
        vs = [p + q @ Vector((cos(i * tau / n) * k, sin(i * tau / n) * k, 0)) for p, k in ((a, r), (b, r2)) for i in range(n)]
        return s.add(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m)

    def tube(s, pts, r, m, n=8):
        for a, b in zip(pts, pts[1:]): s.rod(a, b, r, m, n)
        return s

    def ball(s, c, r, m, n=10, sq=1):
        return s.lathe([(max(1e-4, sin(pi * k / n)) * r, -cos(pi * k / n) * r * sq) for k in range(n + 1)], m, c, n * 2)

    def grid(s, fn, nu, nv, m):
        vs = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        return s.add(vs, [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], m)

    def done(s, name='k', smooth=True, loc=(0, 0, 0), rot=(0, 0, 0), sc=1):
        o = obj(name, s.v, s.f, None, smooth, s.names, s.m)
        if smooth:
            o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
            try: o.data.set_sharp_from_angle(angle=.7)
            except AttributeError: pass
        o.location, o.rotation_euler, o.scale = loc, rot, (sc,) * 3
        return o


def dup(o, loc, rot=(0, 0, 0), sc=1):
    c = o.copy(); c.location, c.rotation_euler, c.scale = loc, rot, (sc,) * 3 if not hasattr(sc, '__len__') else sc
    bpy.context.collection.objects.link(c); return c


def hide(o): o.location = (0, 0, -500); return o


def plane(size, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    x, y = size[0] / 2, size[1] / 2
    o = obj('plane', [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)], [(0, 1, 2, 3)], m, False); o.location, o.rotation_euler = loc, rot; return o


def bloom(m, seed=0):
    """Şakayık benzeri çok katlı çiçek"""
    k, r = Kit(), random.Random(seed)
    for ring, (n, tilt, L) in enumerate([(4, .25, .5), (5, .5, .7), (6, .8, .88), (7, 1.12, 1), (7, 1.4, 1.02)]):
        for i in range(n):
            a = i * tau / n + ring * .7 + r.uniform(-.15, .15); t = tilt + r.uniform(-.1, .1); W = .52 * L
            def f(u, v, a=a, t=t, L=L, W=W):
                x = (u - .5) * 2 * W * sin(pi * min(1, .18 + v * .72)) ** .7; bend = t * (v ** .8) + .12
                y, z = sin(bend) * v * L, cos(bend) * v * L * .9 + .16 * (abs(u - .5) * 2) ** 2 * L * v
                return (x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z)
            k.grid(f, 4, 5, m)
    return hide(k.done('bloom'))


def leaves(center, rad, n, m, size=.07, seed=0, name='leaves'):
    """Küresel kümeye dağılmış yapraklar"""
    r = random.Random(seed); vs, fs = [], []
    for _ in range(n):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * (r.random() ** .4)
        p = Vector(center) + Vector((d.x * rad[0], d.y * rad[1], d.z * rad[2])); e = Euler((r.uniform(0, tau), r.uniform(0, tau), r.uniform(0, tau))).to_matrix(); s = size * r.uniform(.6, 1.3); o = len(vs)
        vs += [p + e @ Vector(q) * s for q in ((0, -1, 0), (.42, 0, .1), (0, 1, 0), (-.42, 0, .1))]; fs += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
    return obj(name, vs, fs, m, False)


def tree(x, y, h=4.2, r=1.5, m='leaf', seed=0, n=9000, z=0):
    k, q = Kit(), random.Random(seed)
    k.rod((x, y, z), (x + .1, y, z + h * .55), .16, 'trunk', 9, .1)
    for i in range(6):
        a = i * tau / 6 + q.random(); b = Vector((x + cos(a) * r * .55, y + sin(a) * r * .55, z + h * q.uniform(.65, .92)))
        k.rod((x + .1, y, z + h * .5), b, .07, 'trunk', 6, .03); leaves(b, (r * .72, r * .72, r * .55), n // 7, m, .1, seed * 9 + i)
    leaves((x, y, z + h * .85), (r * .85, r * .85, r * .6), n // 7, m, .1, seed + 77); k.done('trunk')


BL = {}


def garland(pts, n, cols=('cream', 'blush', 'plum'), size=.07, green='olive', seed=3, spread=.1, dens=60):
    """Noktalar boyunca çiçek ve yaprak"""
    r = random.Random(seed)
    for c in cols: BL.setdefault(c, bloom(c, len(BL)))
    def at(t):
        q = t * (len(pts) - 1); i = min(int(q), len(pts) - 2); return Vector(pts[i]).lerp(Vector(pts[i + 1]), q - i)
    for i in range(n):
        p = at((i + r.random()) / n) + Vector([r.uniform(-spread, spread) for _ in 'xyz']) * .8
        dup(BL[r.choice(cols)], p, (r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(0, tau)), size * r.uniform(.85, 1.6))
    for i in range(n): leaves(at((i + r.random()) / n) - Vector((0, 0, spread * .3)), (spread * 1.35, spread * 1.35, spread * .8), int(dens * .55), green, .042, seed + i)


# ---------- eşya ----------
def goblet(): return hide(Kit().lathe([(.001, 0), (.036, .002), (.034, .006), (.005, .012), (.004, .09), (.012, .1), (.001, .101)], 'stem', n=24).lathe([(.012, .1), (.036, .125), (.042, .16), (.036, .205)], 'glass', n=24).done('goblet'))
def coupe(fill='champ'): return hide(Kit().lathe([(.001, 0), (.036, .002), (.034, .006), (.005, .012), (.004, .1), (.012, .111), (.001, .112)], 'stem', n=30).lathe([(.014, .112), (.046, .128), (.056, .15), (.057, .165)], 'glass', n=30).lathe([(.001, .114), (.012, .115), (.043, .13), (.052, .15), (.001, .1505)], fill, n=30).done('coupe'))
def plate(): return hide(Kit().lathe([(.001, .006), (.085, .006), (.095, .012), (.14, .02), (.142, .023), (.139, .025), (.095, .017), (.001, .012)], 'white', n=40).lathe([(.1425, .0215), (.1428, .024), (.1385, .0262)], 'gold', n=40).done('plate'))
def candle(h=.28): return hide(Kit().lathe([(.001, 0), (.045, .001), (.046, .008), (.012, .014), (.01, .05), (.016, .06), (.016, .075)], 'gold', n=20).lathe([(.0115, .06), (.0105, .06 + h), (.001, .062 + h)], 'wax', n=14).lathe([(.001, .07 + h), (.0075, .084 + h), (.006, .096 + h), (.0005, .12 + h)], 'flame', n=10).done('candle'))


def chair(m='oak'):
    k = Kit().lathe([(.001, .45), (.2, .45), (.21, .465), (.2, .48), (.001, .485)], 'linen', n=20)
    for x in (-1, 1):
        k.rod((x * .17, .17, 0), (x * .16, .16, .46), .015, m, 8); k.rod((x * .18, -.2, 0), (x * .17, -.17, .46), .015, m, 8); k.rod((x * .17, -.17, .46), (x * .19, -.25, .95), .014, m, 8); k.rod((x * .16, .16, .2), (x * .17, -.18, .2), .009, m, 6)
    k.tube([(x * .19 / 4, -.25 - .012 * (1 - (x / 4) ** 2), .95 + .02 * (1 - (x / 4) ** 2)) for x in range(-4, 5)], .015, m)
    k.tube([(-.18, -.21, .62), (0, -.24, .78), (.19, -.25, .92)], .008, m); k.tube([(.18, -.21, .62), (0, -.24, .78), (-.19, -.25, .92)], .008, m); k.rod((-.18, -.2, .6), (.18, -.2, .6), .01, m, 6)
    return hide(k.done('chair'))


def table(L, W=.95, H=.76, x=0, y=0, m='linen', rot=0, drop=.7):
    """Etekli, kumaş kıvrımlı uzun masa"""
    k = Kit(); l, w = L / 2, W / 2; per = 2 * (L + W); n = int(per * 26)
    def edge(d):
        d %= per
        if d < L: return -l + d, -w, 0, -1
        d -= L
        if d < W: return l, -w + d, 1, 0
        d -= W
        if d < L: return l - d, w, 0, 1
        return -l, w - (d - L), -1, 0
    def f(u, v):
        ex, ey, nx, ny = edge(u * per); s = u * per; o = v ** .8 * (.035 + .03 * sin(s * 19) + .018 * sin(s * 31 + 1))
        return ex + nx * o, ey + ny * o, H - v * drop
    k.grid(f, n, 6, m); k.add([(-l, -w, H), (l, -w, H), (l, w, H), (-l, w, H)], [(0, 1, 2, 3)], m)
    return k.done('table', loc=(x, y, 0), rot=(0, 0, rot))


def dress(L, y=0, H=.76, seats=None, cols=('cream', 'blush', 'plum'), rot=0, x=0, ch='oak', chairs=True, tall=.28, W=.95, flowers=True, front=True):
    """Uzun masayı kurar: tabak, kadeh, mum, çiçek, sandalye"""
    P, G, C = plate(), goblet(), candle(tall); K = chair(ch) if chairs else None; r = random.Random(5); M = Matrix.Rotation(rot, 4, 'Z')
    def put(o, px, py, pz, a=0, s=1): v = M @ Vector((px, py, 0)); dup(o, (v.x + x, v.y + y, pz), (0, 0, a + rot), s)
    n = seats or int(L / .62)
    for i in range(n):
        px = -L / 2 + (i + .5) * L / n
        for sd in (-1, 1):
            put(P, px, sd * (W / 2 - .19), H); put(P, px, sd * (W / 2 - .19), H + .022, 0, .72); put(G, px + .17, sd * (W / 2 - .33), H)
            if K and (front or sd > 0): put(K, px + r.uniform(-.02, .02), sd * (W / 2 + .3), 0, pi if sd > 0 else 0)
    for i in range(int(L / .34)): put(C, -L / 2 + .3 + i * .34, r.uniform(-.07, .07), H, 0, r.uniform(.8, 1.15))
    if flowers:
        a, b = M @ Vector((-L / 2 + .15, 0, 0)), M @ Vector((L / 2 - .15, 0, 0)); garland([(a.x + x, a.y + y, H + .06), (b.x + x, b.y + y, H + .06)], int(L * 11), cols, .06, seed=7, spread=.09)


def lights(a, b, sag=.5, n=14):
    a, b = Vector(a), Vector(b); k = Kit(); p = lambda t: a.lerp(b, t) - Vector((0, 0, 4 * sag * t * (1 - t)))
    k.tube([p(i / 24) for i in range(25)], .006, 'dark', 5)
    for i in range(n): q = p((i + .5) / n); k.ball(q - Vector((0, 0, .06)), .034, 'bulb', 6)
    k.done('lights')


def archwall(W, H, holes, m='plaster', y=0, x=0, depth=.35, rot=0):
    """holes: [(merkez x, genişlik, yükseklik, taban z)] kemerli açıklıklar"""
    c = bpy.data.curves.new('w', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth / 2; c.bevel_depth = .012
    def sp(pts): s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True; [setattr(s.points[i], 'co', (*p, 0, 1)) for i, p in enumerate(pts)]
    sp([(-W / 2, 0), (W / 2, 0), (W / 2, H), (-W / 2, H)])
    for cx, w, h, z in holes: sp([(cx - w / 2, z + .001), (cx + w / 2, z + .001)] + [(cx + cos(a * pi / 24) * w / 2, z + h - w / 2 + sin(a * pi / 24) * w / 2) for a in range(25)])
    c.materials.append(MATS[m]); o = bpy.data.objects.new('wall', c); bpy.context.collection.objects.link(o); o.rotation_euler = (pi / 2, 0, rot); o.location = (x, y, 0); return o


# ---------- ışık, kamera ----------
def sun(az, el, e=4, col='#ffe2b8', soft=.02):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.angle, l.color = e, soft, hexc(col)[:3]; o = bpy.data.objects.new('sun', l); bpy.context.collection.objects.link(o)
    d = Vector((cos(el) * sin(az), cos(el) * cos(az), sin(el))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def area(loc, target, size, e, col='#fff1de'):
    l = bpy.data.lights.new('a', 'AREA'); l.size, l.energy, l.color = size, e, hexc(col)[:3]; o = bpy.data.objects.new('a', l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(loc) - Vector(target)).to_track_quat('Z', 'Y').to_euler()


def sky(lo, hi, s=1):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    co, sep, r = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(co.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = s
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0, .5; r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = hexc(lo), hexc(hi)


def cam(loc, tgt, lens=50, f=0, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = loc; c.lens = lens
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus or tgt) - Vector(loc)).length


# ---------- sahneler: v = 0,1,2,3 çeşitleme ----------
WARM = [('#ffd9a8', '#7fb0d6'), ('#ffe6c8', '#9cc4e0'), ('#ffbd88', '#7799c4'), ('#ffdcc0', '#8fbad2')]
COLS = [('cream', 'blush', 'plum'), ('cream', 'blush', 'rose'), ('cream', 'cream', 'blush'), ('rose', 'plum', 'blush')]


def s_yali(v):  # su kenarı, revak
    sky(*WARM[(v * 2) % 4], 1.0); sun(-1.0 if v else .9, .3, 5.5, '#ffc98f'); plane((14, 12), 'stone', (0, 0, 0)); plane((400, 400), 'water', (0, 206, -.5))
    archwall(13, 4.6, [(-4.2, 2.1, 3.6, 0), (-1.4, 2.1, 3.6, 0), (1.4, 2.1, 3.6, 0), (4.2, 2.1, 3.6, 0)], y=4.6, depth=.5)
    k = Kit()
    for i in range(7): k.ball((-60 + i * 22, 170 + (i % 3) * 14, -4), 17 + (i * 7) % 9, 'sage', 14, .55)
    k.done('hills'); table(4.6, y=1.4); dress(4.6, 1.4, cols=COLS[v % 4], ch='white' if v else 'oak')
    for x in (-2.8, 2.8): garland([(x, 4.25, .1), (x + .1, 4.2, 1.5), (x - .05, 4.2, 2.9)], 26, COLS[v % 4], .1, spread=.17)
    cam((-2.6 + 4.6 * v, -4.4, 1.75), (.2, 2.2, 1.35), 33, 4, (0, 1.2, .8))


def s_bahce(v):  # kır bahçesi, tören kemeri
    sky(*WARM[v % 4], .9); sun([-.8, .7, -.5][v % 3], .42, 5, '#ffd9a3'); plane((80, 80), 'grass'); m = 'olive' if v == 2 else 'leaf'
    for i, (x, y) in enumerate([(-5, 6), (5.2, 6.5), (-7.5, 2.5), (7.4, 2.2), (-1.8, 11), (2.8, 12), (-9, 10), (9, 11), (0, 15), (-5, 15), (6, 16)]): tree(x, y, 4.6 + i % 3 * .7, 1.9, m, i + v * 13, 8000)
    n = 22; p = [(cos(pi - i * pi / n) * 1.25, 5, 1.55 + sin(i * pi / n) * 1.25) for i in range(n + 1)]; pts = [(-1.25, 5, 0), *p, (1.25, 5, 0)]
    Kit().tube(pts, .035, 'gold').done(); garland(pts[(0 if v != 1 else 8):], 95 if v != 1 else 60, COLS[v % 4], .13, spread=.15, dens=80)
    C = chair('white' if v == 1 else 'oak')
    for row in range(4):
        for i in range(4):
            for sd in (-1, 1): dup(C, (sd * (.95 + i * .52), 3.2 - row * .95, 0), (0, 0, 0))
    k = Kit(); r = random.Random(v); k.box((0, 1.6, .008), (1.15, 7.2, .012), 'linen'); k.done()
    for i in range(70): sd = r.choice((-1, 1)); dup(BL[COLS[v % 4][0]], (sd * r.uniform(.42, .7), r.uniform(-1.5, 4.6), .02), (r.random() * 3, r.random() * 3, 0), .045)
    for y in (1.2, 4.4): lights((-6, y, 4.1), (0, y + .4, 4.3), .5); lights((0, y + .4, 4.3), (6, y, 4.1), .5)
    cam(([.5, -1.9, 0][v % 3], -3.6, 1.6), (0, 5, 1.55), 38, 4, (0, 4.6, 1.5))


def s_ambar(v):  # ahşap / tuğla iç mekan
    sky('#ffe7c6', '#dfe8ea', 1.1); wall = 'stone' if v == 0 else 'brick'; mat('brick', '#a9674c', .9, noise=.35, scale=9, bump=.6); plane((12, 24), 'floor', (0, 5, 0))
    archwall(8, 6.4, [(0, 2.4, 3.4, 0), (-2.6, .8, 1.8, 1.4), (2.6, .8, 1.8, 1.4)], wall, 12)
    for sd in (-1, 1): archwall(20, 3.9, [(i * 3 - 7.5, 1.1, 2.2, .9) for i in range(6)], wall, 4, sd * 4, .3, pi / 2)
    k = Kit()
    for i in range(7):
        y = -3 + i * 2.4; k.box((0, y, 3.9), (8, .2, .24), 'walnut'); k.box((0, y, 4.9), (.2, .2, 2), 'walnut')
        for sd in (-1, 1): k.box((sd * 2.05, y, 5.05), (4.75, .18, .22), 'walnut', (0, sd * .52, 0))
    for sd in (-1, 1): k.box((sd * 2.15, 5, 5.25), (5.2, 22, .08), 'oak', (0, sd * .52, 0))
    k.done('beams', False); garland([(-3.8, 1.8, 3.75), (0, 1.8, 3.6), (3.8, 1.8, 3.75)], 30, COLS[v], .1, spread=.2, dens=150)
    for x in (-1.75, 1.75):
        table(9, x=x, y=4.6, rot=pi / 2); dress(9, 4.6, x=x, rot=pi / 2, cols=COLS[v], seats=12)
    for y in (-1, 1.4, 3.8, 6.2, 8.6): lights((-3.9, y, 3.7), (0, y, 3.75), .35, 9); lights((0, y, 3.75), (3.9, y, 3.7), .35, 9)
    sun(1.1, .5, 5, '#ffdba8'); area((0, 3, 3.6), (0, 3, 0), 4, 160, '#ffd3a0'); cam((.0 + .5 * v, -3.4, 1.65), (0, 6, 1.55), 30, 4, (0, 1.5, 1))


def s_balo(v):  # balo salonu
    ev = v == 2; sky(['#fff0da', '#e4eef2', '#33436b', '#ffe2cf'][v], ['#d9e6ee', '#cfe0ea', '#141b33', '#cfdfe8'][v], .9 if ev else 1.5); mat('cloth', ['#fbf7f0', '#fbf7f0', '#f6efe4', '#f0d6cd'][v], .85, sheen=.4); mat('drape', ['#fbf7f0', '#8c9c85', '#582f41', '#efe0d2'][v], .85, sheen=.5); mat('par', '#c8a67d', .16, wood=(1, 7, 1), scale=2, coat=.3); plane((22, 26), 'par', (0, 5, 0)); wall = 'plaster'
    archwall(18, 6, [(i * 3.1 - 6.2, 1.9, 4.4, .3) for i in range(5)], wall, 12)
    for sd in (-1, 1): archwall(22, 6, [(i * 3.2 - 8, 1.9, 4.4, .3) for i in range(6)], wall, 4, sd * 8.6, .3, pi / 2)
    plane((18, 24), 'white', (0, 5, 6), (pi, 0, 0)); k = Kit()
    for i in range(6):
        for sd in (-1, 1): k.grid(lambda a, b, x=i * 3.1 - 7.75, sd=sd: (x + sd * (.12 + .26 * (.3 + b * .7)) * (1 if a > .5 else 1) + (a - .5) * .5, 11.7 + .05 * sin(a * 30), .02 + b * 5.4), 30, 4, 'drape')
    k.done()
    P, G, C, K = plate(), goblet(), candle(.3), chair('gold'); r = random.Random(v)
    T = hide(Kit().lathe([(.001, .76), (.9, .76), (.915, .74), (.93, .4), (.96, .02)], 'cloth', n=120, wob=lambda a, k: 1 + (0 if k < 2 else .02 * (k - 1) * sin(a * tau / 120 * 16)) + (0 if k < 2 else .012 * sin(a * tau / 120 * 27))).done())
    for ix in range(-2, 3):
        for iy in range(4):
            x, y = ix * 2.9 + (iy % 2) * .8 - .4, .6 + iy * 2.9
            if abs(x) > 7.4: continue
            dup(T, (x, y, 0))
            for i in range(8):
                a = i * tau / 8 + .2; dup(P, (x + cos(a) * .66, y + sin(a) * .66, .76)); dup(G, (x + cos(a + .24) * .52, y + sin(a + .24) * .52, .76)); dup(K, (x + cos(a) * 1.16, y + sin(a) * 1.16, 0), (0, 0, a + pi / 2))
            for i in range(3): a = i * tau / 3; dup(C, (x + cos(a) * .26, y + sin(a) * .26, .76), (0, 0, 0), .9)
            Kit().lathe([(.05, 0), (.06, .01), (.012, .03), (.012, .42), (.07, .5)], 'gold', (x, y, .76), 16).done(); garland([(x - .1, y, 1.36), (x + .1, y, 1.36)], 15, COLS[v % 4], .1, spread=.16, dens=60, seed=ix + iy * 7)
    for y in (3, 8):
        k = Kit().rod((0, y, 6), (0, y, 4.7), .015, 'gold')
        for R0, z, n in ((.95, 4.2, 18), (.6, 4.5, 12)):
            k.tube([(cos(i * tau / 40) * R0, y + sin(i * tau / 40) * R0, z) for i in range(41)], .02, 'gold')
            for i in range(n):
                a = i * tau / n; q = (cos(a) * R0, y + sin(a) * R0, z); k.rod(q, (q[0], q[1], z + .12), .012, 'wax'); k.ball((q[0], q[1], z + .16), .026, 'bulb', 6, 1.5)
                k.rod(q, (0, y, 4.75), .003, 'gold', 4)
        k.done(); area((0, y, 4), (0, y, 0), 1.6, 330 if ev else 120, '#ffcf98')
    if not ev: sun([1.0, -1.1, 0, -.9][v], .42, 4.5, '#ffe0b5')
    cam(*[((-1.6, -3.6, 1.9), (0, 6, 1.7), 28, 4, (0, .8, 1)), ((1.5, -1.5, 1.5), (-.6, 3, 1.05), 34, 3.2, (.3, .7, 1)), ((.4, -3.7, 2.7), (0, 6, 1.7), 26, 5, (0, 1.5, 1)), ((-3.4, -2.4, 1.6), (.8, 3.4, 1.2), 36, 3.2, (-1.2, .8, 1))][v])


def s_teras(v):  # çatı terası, akşamüstü
    sky('#ffb98a', '#6f86a8', .75); sun(-.5, .12, 3, '#ffb477'); plane((16, 14), 'floor'); k, r = Kit(), random.Random(4)
    for i in range(170):
        x, y = r.uniform(-60, 60), r.uniform(22, 90); h = r.uniform(3, 9) + (y - 20) * .06; k.box((x, y, h / 2 - 9), (r.uniform(2, 5), r.uniform(2, 5), h), r.choice(('stone', 'plaster', 'terra')))
        for _ in range(5): k.box((x + r.uniform(-1, 1), y - 2.55, h - 9 - r.uniform(.5, 2)), (.28, .05, .4), 'bulb')
    k.lathe([(4.5, 0), (4.4, 1.6), (3.6, 3.2), (2, 4.4), (.05, 5)], 'stone', (9, 60, 0), 32); k.box((9, 60, -4), (12, 12, 9), 'stone')
    for x in (1, 17): k.rod((x, 60, -8), (x, 60, 8), .6, 'plaster'); k.rod((x, 60, 8), (x, 60, 11), .7, 'sage', 10, .05)
    k.box((0, 5.6, .3), (16, .3, .6), 'plaster')
    for i in range(41): k.rod((-8 + i * .4, 5.6, .6), (-8 + i * .4, 5.6, 1.05), .012, 'dark', 6)
    k.box((0, 5.6, 1.07), (16, .06, .04), 'dark'); k.done('city', False)
    table(5.4, y=2.2); dress(5.4, 2.2, cols=COLS[0], ch='walnut')
    for x in (-4, 4): Kit().rod((x, 4.6, 0), (x, 4.6, 3.1), .03, 'dark').rod((x, -.6, 0), (x, -.6, 3.1), .03, 'dark').done()
    for a, b in (((-4, 4.6, 3.1), (4, 4.6, 3.1)), ((-4, 4.6, 3.1), (4, -.6, 3.1)), ((-4, -.6, 3.1), (4, 4.6, 3.1)), ((-4, 2, 3.1), (4, 2, 3.1))): lights(a, b, .35, 15)
    area((0, 1, 4), (0, 2, 0), 5, 130, '#ffca94'); cam((-3, -3.6, 1.75), (.5, 3.2, 1.35), 32, 4, (0, 2, .9))


def s_kosk(v):  # taş ev, begonvil
    sky(*WARM[1 if v else 3], 1.05); sun(-2.3 + v * 4.5, .75, 5.5, '#ffe6c0'); plane((30, 30), 'stone'); mat('shut', '#7f93a0' if v else '#6f8069', .6)
    archwall(11, 6.4, [(0, 1.5, 2.7, 0), (-3, 1, 1.6, 1), (3, 1, 1.6, 1), (-3, 1, 1.6, 3.8), (0, 1, 1.6, 3.8), (3, 1, 1.6, 3.8)], 'plaster' if not v else 'stone', 4, depth=.4); plane((11, 8), 'dark', (0, 4.6, 3), (pi / 2, 0, 0)); k = Kit()
    for x, z in ((-3, 1), (3, 1), (-3, 3.8), (0, 3.8), (3, 3.8)):
        for sd in (-1, 1):
            k.box((x + sd * .78, 3.74, z + .72), (.5, .05, 1.5), 'shut')
            for j in range(9): k.box((x + sd * .78, 3.71, z + .12 + j * .15), (.42, .03, .03), 'shut', (.5, 0, 0))
        k.box((x, 3.7, z - .06), (1.3, .25, .08), 'white')
    for sd in (-1, 1): k.box((sd * .38, 4.1, 1), (.72, .06, 2), 'oak')
    k.box((0, 3.4, .09), (2.2, 1, .18), 'stone'); k.box((0, 3.1, .04), (2.7, 1.2, .08), 'stone'); k.done('ev', False)
    mat('beg', '#b23a68', .6, sub=.2); cl = ('beg', 'rose', 'plum') if v else COLS[1]
    garland([(-1.5, 3.65, .1), (-1.4, 3.6, 1.8), (-1.1, 3.6, 3), (.4, 3.6, 3.35), (1.6, 3.6, 3.2)], 150, cl, .1, 'leaf', spread=.26, dens=170); P = Kit()
    for x, y in ((-2, 2.9), (2, 2.9), (3.4, 2.7)): P.lathe([(.16, 0), (.27, .3), (.3, .5), (.33, .52), (.33, .58), (.27, .58)], 'terra', (x, y, 0), 28); leaves((x, y, 1.15), (.4, .4, .6), 1500, 'olive', .06, int(x * 9))
    P.done(); tb = Kit().lathe([(.2, 0), (.03, .04), (.03, .72), (.42, .73), (.42, .76), (.001, .76)], 'white', (1.4, 1, 0), 30).done(); C = chair('white')
    for a in (.3, 2.4, 4.4): dup(C, (1.4 + cos(a) * .75, 1 + sin(a) * .75, 0), (0, 0, a + pi / 2))
    garland([(1.35, 1, .9), (1.45, 1, .95)], 14, cl, .08, spread=.1); cp = coupe(); dup(cp, (1.62, .82, .76)); dup(cp, (1.2, .78, .76))
    cam((-2.2 + v * 2.6, -4.6, 1.7), (.3, 3.4, 1.9), 34, 5, (.6, 2.6, 1.6))


def s_bag(v):  # bağ sıraları
    sky(*WARM[2 if not v else 0], .95); sun(.35 - .9 * v, .2, 5.5, '#ffc384'); plane((160, 160), 'grass'); k = Kit()
    for sd in (-1, 1):
        for j in range(4):
            x = sd * (2.1 + j * 1.7)
            for i in range(20): y = -2 + i * 1.7; k.rod((x, y, 0), (x, y, 1.6), .04, 'trunk', 6); leaves((x, y + .8, 1.25), (.42, .95, .62), 1000 if j < 2 else 420, 'leaf', .11, i * 31 + j * 7 + (sd + 1) * 501)
    for i in range(9): k.ball((-90 + i * 24, 150, -12), 26 + i * 11 % 13, 'sage', 14, .7)
    k.done(); table(9, y=5, rot=pi / 2); dress(9, 5, rot=pi / 2, cols=COLS[1 + v], seats=13, ch='oak')
    for y in (1, 4, 7, 10): Kit().rod((-1.75, y, 0), (-1.75, y, 3), .025, 'dark').rod((1.75, y, 0), (1.75, y, 3), .025, 'dark').done(); lights((-1.75, y, 3), (1.75, y, 3), .28, 8); lights((-1.75, y, 3), (1.75, y + 3, 3), .28, 9)
    cam((-1.05 + 1.9 * v, -2.6, 1.75), (.05, 7, 1.15), 34, 4, (0, 2, .9))


FOOD = {}


def meal(x, y, z, v):
    """Tabakta yemek: ana parça, sebze, sos, yeşillik"""
    mat('meat', '#8f4f33', .45, noise=.4, scale=25, bump=.6, coat=.3); mat('veg1', '#d98a3d', .4, coat=.3); mat('veg2', '#6d8a45', .5); mat('pea', '#dfc06a', .4); mat('sauce', '#5d2a1f', .15, coat=1); mat('fish', '#f0d3b4', .4, noise=.2, scale=20, bump=.4, coat=.3); mat('beet', '#7b2543', .35, coat=.4)
    k, r = Kit(), random.Random(v); k.lathe([(.001, 0), (.05, .001), (.054, -.001)], 'sauce' if v % 2 == 0 else 'pea', (x - .012, y + .01, z + .002), 30, lambda a, i: 1 + .16 * sin(a * tau / 30 * 3 + v))
    main = 'meat' if v % 2 == 0 else 'fish'
    for i in range(3): k.ball((x - .02 + i * .017, y + .008 + i * .006, z + .016 + i * .003), .024, main, 10, .6)
    for i in range(7): a = r.uniform(0, tau); k.ball((x + .034 * cos(a), y - .03 + .014 * sin(a), z + .009), r.uniform(.005, .01), r.choice(('veg1', 'veg2', 'beet', 'pea')), 8)
    k.rod((x + .02, y - .015, z + .012), (x + .052, y + .03, z + .02), .004, 'veg1', 8, .002); k.rod((x + .03, y - .018, z + .012), (x + .058, y + .02, z + .016), .004, 'beet', 8, .002)
    k.done(); leaves((x, y + .005, z + .038), (.028, .024, .012), 34, 'leaf', .011, v)


def cutlery(x, y, z):
    k = Kit()
    k.box((x - .185, y - .01, z + .003), (.009, .13, .003), 'gold'); k.box((x - .185, y + .062, z + .004), (.024, .02, .003), 'gold')
    for i in range(4): k.box((x - .194 + i * .006, y + .092, z + .004), (.003, .045, .003), 'gold')
    k.box((x + .185, y - .03, z + .003), (.011, .1, .004), 'gold'); k.box((x + .186, y + .065, z + .003), (.017, .1, .002), 'steel'); k.done()


def s_tabak(v):  # tek kişilik kuver, yakın plan
    sky('#fff4e6', '#e9eef0', .55); sun([-.9, 1.0, -.6, .8][v], .55, 4.2, '#ffe0b3', .03); cloth = ['linen', 'walnut', 'linen', 'stone'][v]; plane((4, 4), cloth)
    P = plate(); dup(P, (0, 0, 0), sc=1.15); dup(P, (0, 0, .026), sc=.86); meal(0, 0, .044, v); cutlery(0, 0, 0); G = goblet(); dup(G, (.2, .22, 0)); dup(G, (.3, .15, 0), sc=.85); dup(coupe('wine' if v % 2 else 'champ'), (.11, .28, 0))
    k = Kit(); k.grid(lambda a, b: (-.4 + a * .15 + .01 * sin(b * 9), -.14 + b * .3, .006 + .012 * abs(sin(a * 9 + b * 2)) + .003), 26, 20, 'sage' if v != 2 else 'blush'); k.done()
    garland([(-.5, .34, .05), (-.1, .42, .06), (.5, .4, .05)], 26, COLS[v], .055, spread=.06, dens=70); C = candle(.2)
    for x, y in ((-.22, .34), (.42, .36), (.02, .5)): dup(C, (x, y, 0))
    dup(P, (.72, .1, 0), sc=1.15); dup(P, (-.75, .05, 0), sc=1.15); leaves((-1.1, -.9, 1.6), (.7, .5, .4), 260, 'leaf', .12, v)
    cam(([.1, -.14, .02, .16][v], -.62, [.52, .58, .66, .48][v]), (.01, .045, .03), 48, 5, (0, -.02, .05))


def s_bufe(v):  # açık büfe
    sky('#fff1df', '#dfe7e8', .6); sun([-2.1, 2.1, -1.9, 2.2, -2.2][v], .6, 5, '#ffdfb2', .04); mat('bw', ['#f3ece1', '#8f9f88', '#e2b79c', '#f3ece1', '#a9bcc4'][v], .9, noise=.08, scale=3, bump=.25); archwall(8, 5, [], 'bw', 1.3); table(3.6, 1.1, .8, m='linen', drop=.75); r = random.Random(v + 2); z = .8
    mat('bread', '#c98d4f', .6, noise=.35, scale=20, bump=.5); mat('fig', '#5b2a45', .45); mat('grape', '#7f9a4e', .2, coat=.6); mat('tom', '#b8402e', .25, coat=.7); mat('chz', '#f1dba3', .5); mat('pom', '#a32a3c', .3, coat=.4); mat('org', '#dd8d3a', .45)
    k = Kit()
    def stand(x, y, h, R0): k.lathe([(.001, 0), (.09, .002), (.08, .012), (.014, .03), (.014, h - .02), (.03, h - .005), (R0, h), (R0 + .006, h + .014), (R0, h + .006), (.001, h + .004)], 'gold' if v % 2 else 'white', (x, y, z), 40); return z + h + .006
    def pile(x, y, zz, R0, ms, s, n):
        for i in range(n):
            t = i / n; a = r.uniform(0, tau); q = R0 * (1 - t) ** .5 * r.uniform(.3, 1); k.ball((x + q * cos(a), y + q * sin(a), zz + s * .9 + t * s * 3.4), s * r.uniform(.85, 1.1), r.choice(ms), 9, r.uniform(.8, 1))
    sets = [('tom', 'chz', 'grape'), ('fig', 'grape', 'pom'), ('bread', 'bread', 'chz'), ('org', 'pom', 'fig'), ('tom', 'org', 'grape')]
    for i, (x, y, h, R0) in enumerate([(-1.05, .12, .22, .2), (-.52, .2, .4, .17), (.08, .1, .16, .22), (.62, .22, .36, .18), (1.12, .1, .2, .2)]): zz = stand(x, y, h, R0); pile(x, y, zz, R0 * .78, sets[(i + v) % 5], [.036, .03, .045, .034, .038][i], 34)
    for i, x in enumerate((-.8, -.24, .36, .9)):
        k.lathe([(.001, .008), (.07, .01), (.13, .05), (.15, .075), (.153, .075), (.13, .044), (.07, .002), (.001, 0)], ['white', 'terra', 'white', 'stone'][(i + v) % 4], (x, -.27, z), 40); pile(x, -.27, z + .02, .1, sets[(i + v + 2) % 5], .024, 40)
    k.box((-1.35, -.2, z + .012), (.5, .24, .024), 'walnut', (0, 0, .3))
    for i in range(4): k.ball((-1.5 + i * .1, -.22 + i * .02, z + .055), .055, 'bread', 10, .65)
    k.done(); C = candle(.26)
    for x in (-1.3, -.28, .34, 1.4): dup(C, (x, .32, z))
    garland([(-1.7, .4, z + .08), (0, .46, z + .1), (1.7, .4, z + .08)], 46, COLS[v % 4], .08, spread=.13, dens=90); leaves((-1.8, -2.6, 3.2), (1, .7, .6), 380, 'leaf', .16, v)
    cam(([-.7, .75, .1, -1.15, .95][v], [-1.75, -1.3, -1.75, -1.1, -1.5][v], [1.42, 1.3, 1.5, 1.62, 1.28][v]), ([-.15, .1, 0, -.35, .2][v], .1, [.97, 1.02, .97, .9, 1][v]), [42, 44, 40, 40, 46][v], 4, ([0, .2, 0, -.5, .4][v], -.1, .95))


def s_kokteyl(v):  # kokteyl ve tek lokmalık ikram
    sky('#fff0dc', '#dfe7e6', .55); sun([-1.9, 1.9, -1.75][v], .5, 5, '#ffd9a6', .03); plane((5, 5), ['stone', 'walnut', 'linen'][v]); archwall(8, 5, [(0, 2.4, 3, -1)], 'plaster', 2.4)
    c = coupe(['champ', 'pinkd', 'champ'][v]) if v != 1 else None
    if v == 1: mat('pinkd', '#eaa08d', .03, glass=.8, thin=True); c = coupe('pinkd')
    for i, (x, y) in enumerate([(-.2, .08), (-.08, .2), (-.3, .24), (.04, .06), (-.17, .36), (.06, .34), (-.42, .1)]): dup(c, (x, y, 0), (0, 0, i))
    mat('toast', '#d3a062', .7, noise=.3, scale=60, bump=.4); mat('top1', '#f3e6cf', .5); mat('salm', '#e58c66', .35, coat=.4); mat('fig2', '#6b2d49', .4); k = Kit().lathe([(.001, .012), (.17, .012), (.18, .016), (.182, .02), (.17, .016), (.001, .016)], 'gold', (.26, .02, 0), 50)
    r = random.Random(v)
    for i in range(3):
        for j in range(4):
            x, y = .26 + (i - 1) * .075, .02 + (j - 1.5) * .07; k.lathe([(.001, 0), (.025, 0), (.026, .004), (.026, .011), (.001, .012)], 'toast', (x, y, .017), 20); k.ball((x, y, .034), .018, 'top1', 9, .6); m = ('salm', 'fig2', 'veg')[(i + j + v) % 3]
            mat('veg', '#7f9a55', .4); k.ball((x + .003, y, .045), .012, m, 8, .7); leaves((x, y, .057), (.006, .006, .005), 6, 'leaf', .007, i * 9 + j)
    k.done(); garland([(-.6, .5, .05), (0, .62, .07), (.6, .5, .05)], 28, COLS[v], .07, spread=.08); C = candle(.2); dup(C, (.36, .36, 0)); dup(C, (.5, .28, 0), sc=.8); leaves((-1.1, -1, 1.6), (.6, .5, .4), 200, 'leaf', .12, v)
    cam(([-.05, .16, -.2][v], -.74, [.34, .4, .3][v]), (.03, .1, .09), 46, 3.5, (.05, .05, .1))


def bokeh(n, y, seed=1, spread=4, col='bulb'):
    r, k = random.Random(seed), Kit()
    for _ in range(n): k.ball((r.uniform(-spread, spread), y + r.uniform(-1, 1), r.uniform(-.4, spread * .8)), r.uniform(.02, .04), col, 6)
    k.done()


def s_dj(v):  # plak
    sky('#3a2a30', '#141318', .5); mat('deck', ['#221f1f', '#e9e2d6', '#2b2623', '#cbb79c'][v], .3, coat=.4); mat('vinyl', '#0b0b0c', .2, coat=.8); mat('lab', ['#c28e5c', '#582f41', '#3a5a40', '#d99a92'][v], .5); plane((6, 6), 'walnut'); k = Kit()
    k.box((0, 0, .05), (.5, .4, .1), 'deck'); k.lathe([(.001, .1), (.165, .1), (.168, .104), (.168, .118), (.001, .119)], 'steel', (-.05, 0, 0), 64); gr = [(.001, .121)]
    for i in range(46): q = .052 + i * .00225; gr += [(q, .1222), (q + .0011, .1213)]
    k.lathe(gr + [(.157, .1215)], 'vinyl', (-.05, 0, 0), 96); k.lathe([(.001, .1226), (.05, .1226), (.051, .1215)], 'lab', (-.05, 0, 0), 48); k.lathe([(.0035, .12), (.0035, .131), (.001, .132)], 'steel', (-.05, 0, 0), 12)
    k.lathe([(.034, .1), (.034, .125), (.022, .13), (.022, .15), (.001, .152)], 'steel', (.185, .13, 0), 30); k.tube([(.185, .13, .148), (.19, .02, .146), (.17, -.08, .14), (.1, -.115, .132)], .005, 'steel', 10); k.rod((.185, .13, .148), (.183, .185, .148), .013, 'steel', 16); k.box((.09, -.12, .129), (.045, .017, .012), 'dark', (0, 0, .35))
    for i in range(3): k.lathe([(.012, .1), (.012, .114), (.001, .115)], 'steel', (.13 + i * .042, -.165, 0), 20)
    k.done('deck'); mat('sl', ['#e7ddd0', '#c28e5c', '#8c9c85', '#582f41'][v], .6)
    for i in range(3): Kit().box((-.62 + i * .02, .1 + i * .03, .005 + i * .006), (.3, .3, .005), ('sl', 'cream', 'lab')[i], (0, 0, .2 + i * .24)).done('s', False)
    garland([(-.55, .36, .04), (-.2, .42, .06)], 16, COLS[v], .07, spread=.07); C = candle(.18); dup(C, (.42, .22, 0)); dup(C, (.52, .1, 0), sc=.8); bokeh(90, 5, v + 3); area((-1.2, -.6, 1.6), (0, 0, .1), .7, 26, '#ffd6a8'); area((1.4, 1.2, 1), (0, 0, .1), .6, 22, ['#ff9d7a', '#ffcf9d', '#c8d8ff', '#ffb0a0'][v])
    cam(([-.3, .34, -.12, .18][v], -.66, [.44, .4, .56, .38][v]), (.01, -.01, .1), 44, 3.2, (0, -.05, .12))


def s_ud(v):  # ud ve nota sehpası
    sky('#f7e6d2', '#d6dee0', .5); sun(-2 if not v else 2, .55, 5, '#ffd7a5', .03); archwall(9, 5, [(1.9 if not v else -1.9, 1.3, 2.9, 0)], 'plaster', 1.2); plane((9, 9), 'floor'); mat('face', '#dcb27a', .4, wood=(14, 1, 1), scale=3, coat=.3); mat('rib', '#7c4a2a', .3, coat=.5, wood=(6, 1, 1), scale=2)
    k = Kit(); L = .5; w = lambda t: .19 * (sin(pi * min(1, t) ** .62)) ** .8 if 0 < t < 1 else .001; n = 40  # gövde: önde düz kapak, arkada kaburgalı sırt
    k.grid(lambda a, b: ((a - .5) * 2 * w(b), 0, b * L), 16, n, 'face'); k.grid(lambda a, b: (-cos(a * pi) * w(b), sin(a * pi) * w(b) * .95, b * L), 24, n, 'rib')
    k.tube([(cos(i * tau / 32) * .048, -.003, .3 + sin(i * tau / 32) * .048) for i in range(33)], .005, 'walnut'); k.add([(cos(i * tau / 32) * .046, -.002, .3 + sin(i * tau / 32) * .046) for i in range(32)], [tuple(range(32))], 'dark')
    k.box((0, -.006, .1), (.11, .012, .014), 'walnut'); k.box((0, .004, .6), (.042, .026, .24), 'dark'); k.box((0, .055, .735), (.036, .13, .022), 'walnut', (.25, 0, 0))
    for i in range(5):
        for sd in (-1, 1): k.rod((sd * .015, .02 + i * .022, .728 + i * .005), (sd * .052, .02 + i * .022, .73 + i * .005), .0035, 'dark', 6)
    for i in range(6): x = (i - 2.5) * .0062; k.rod((x * 1.5, -.013, .1), (x, -.011, .72), .0009, 'steel', 4)
    o = k.done('ud', rot=(-.2, 0, .25 if not v else -.3), loc=(.05, .1, .47), sc=1.25); st = Kit().lathe([(.001, .45), (.2, .45), (.21, .465), (.2, .48), (.001, .485)], 'linen', (0, 0, 0), 28)
    for a in range(4): t = a * pi / 2 + pi / 4; st.rod((cos(t) * .15, sin(t) * .15, .45), (cos(t) * .2, sin(t) * .2, 0), .014, 'walnut')
    st.done(loc=(.05, .05, 0)); s = Kit().rod((-.62, .4, 0), (-.62, .4, 1), .01, 'gold').box((-.62, .36, 1.12), (.46, .02, .32), 'gold', (-.35, 0, 0)).box((-.62, .343, 1.125), (.42, .004, .29), 'cream', (-.35, 0, 0))
    for i in range(7): s.box((-.62, .372 - .036 * (i - 3) * -.36 - .034, 1.12 + (i - 3) * .036), (.36, .002, .002), 'dark', (-.35, 0, 0))
    s.done(); garland([(.55, .5, .1), (.75, .6, .5)], 34, COLS[v], .1, spread=.2, dens=170); C = candle(.3)
    for x, y in ((.5, -.05), (.66, .1), (-.4, .1)): dup(C, (x, y, 0), sc=1.3)
    cam(([-.55, .6][v], -1.95, .98), (.02, .2, .82), 46, 3.5, (.05, .05, .8))


def s_piyano(v):  # kuyruklu piyano, klavye
    sky('#4a3a35', '#1b1a1d', .7); k = Kit(); n = 24; W = .0235
    for i in range(-n, n):
        k.box(((i + .5) * W, 0, 0), (W - .0012, .15, .02), 'white')
        if i % 7 in (0, 1, 3, 4, 5): k.box(((i + 1) * W, .027, .014), (.0125, .094, .02), 'black')
    k.box((0, 0, -.03), (1.5, .2, .03), 'black'); k.box((0, -.1, -.012), (1.5, .03, .04), 'black'); k.box((0, .1, .04), (1.5, .03, .13), 'black'); k.box((0, .4, .1), (1.7, .6, .02), 'black'); k.box((0, .074, .012), (1.2, .006, .008), 'plum')
    k.box((.02, .2, .24), (.52, .012, .26), 'black', (-.22, 0, 0)); k.box((-.1, .186, .235), (.21, .003, .24), 'cream', (-.22, 0, 0)); k.box((.115, .186, .235), (.21, .003, .24), 'cream', (-.22, 0, 0))
    for p in (-.1, .115):
        for i in range(24): k.box((p, .183 + .22 * (i - 12) * .0088 - .0005, .235 + (i - 12) * .0088), (.18, .0008, .0012 if i % 6 < 5 else .0001), 'dark', (-.22, 0, 0))
    k.done('piyano', False); garland([(.38, .24, .15), (.62, .3, .2)], 26, COLS[v * 2], .075, spread=.1, dens=110); C = candle(.2); dup(C, (-.36, .24, .11)); dup(C, (-.46, .3, .11), sc=.8); bokeh(80, 5, 8 + v)
    area((-.9, -.5, 1.2), (0, 0, 0), .5, 13, '#ffd7a6'); area((1, .9, .9), (0, 0, 0), .5, 12, '#ffc39a'); cam(([-.42, .4][v], -.44, .33), ([.02, 0][v], .06, .07), 38, 3.2, (0, 0, .03))


def s_mikrofon(v):  # vintage mikrofon
    sky('#4b3530' if not v else '#33404a', '#17161a', .6); k = Kit(); z = 1.4
    k.lathe([(.12, 0), (.12, .012), (.02, .03), (.011, .05), (.011, 1.24), (.017, 1.245), (.017, 1.27)], 'gold', n=30); k.done(); m = Kit()
    m.lathe([(.001, -.085), (.022, -.084), (.036, -.07), (.044, -.03), (.046, .02), (.042, .06), (.028, .088), (.001, .096)], 'steel', n=44, wob=lambda a, i: 1 - .035 * (a % 4 < 1))
    for zz in (-.052, -.01, .034): m.lathe([(.0465, zz - .005), (.05, zz), (.0465, zz + .005)], 'gold', n=44)
    for i in range(12): a = i * tau / 12; m.tube([(cos(a) * r, sin(a) * r, h) for r, h in ((.043, -.05), (.0475, -.01), (.048, .025), (.043, .062), (.027, .09))], .0032, 'steel', 6)
    m.rod((0, 0, -.13), (0, 0, -.08), .014, 'steel', 16); m.done('mic', loc=(0, 0, 1.4), rot=(-.28, .1, 0), sc=1.25); bokeh(150, 4.5, 21 + v, 3.2); garland([(.5 - v, .5, 1.02), (.75 - v * 1.6, .6, 1.2)], 22, COLS[v], .1, spread=.13, dens=90)
    area((-1, -.9, 2.3), (0, 0, 1.4), .5, 22, '#ffd9ae'); area((1, 1.2, 1.9), (0, 0, 1.4), .5, 30, '#ffb98d' if not v else '#ffd0b0'); cam(([-.16, .2][v], -.78, 1.4), (([.09, .02][v]), 0, 1.4), 52, 2.6, (0, -.05, 1.41))


def s_davul(v):  # davul ve zurna
    sky('#fbe4c8', '#d3dde0', .55); sun(-2 if not v else 2, .55, 5, '#ffd6a0', .03); archwall(9, 5, [], 'plaster', 1.5); plane((9, 9), 'floor'); mat('skin', '#f1e3cb', .6, noise=.12, scale=9, sub=.2); mat('shell', '#7d3a2b' if not v else '#3f5644', .4, coat=.4, wood=(1, 6, 6)); mat('rope', '#efe4d0', .9); mat('sash', '#8e2438' if not v else '#582f41', .8, sheen=.5)
    R0, H = .29, .3; k = Kit().lathe([(R0, 0), (R0, H)], 'shell', n=64)
    for z in (0, H): s = 1 if z else -1; k.lathe([(R0 + .004, z - s * .035), (R0 + .02, z - s * .03), (R0 + .02, z + s * .004), (R0 + .004, z + s * .006)], 'oak', n=64); k.lathe([(R0 + .006, z + s * .005), (R0 - .01, z + s * .008), (.001, z + s * .006)], 'skin', n=64)
    n = 16
    for i in range(n): a, b, c = i * tau / n, (i + .5) * tau / n, (i + 1) * tau / n; q = R0 + .012; k.rod((cos(a) * q, sin(a) * q, .03), (cos(b) * q, sin(b) * q, H - .03), .005, 'rope', 6); k.rod((cos(b) * q, sin(b) * q, H - .03), (cos(c) * q, sin(c) * q, .03), .005, 'rope', 6)
    k.done('davul', loc=(0, .05, .02 + R0), rot=(pi / 2 - .16, 0, .35 if not v else -.4)); s = Kit(); s.grid(lambda a, b: (.34 + b * .5 - .1 * sin(b * 5), -.35 + (a - .5) * .17 + .1 * sin(b * 4), .012 + .028 * abs(sin(a * 7 + b * 6))), 26, 46, 'sash'); s.done()
    t = Kit(); t.rod((-.62, -.42, .035), (-.2, -.5, .035), .013, 'walnut', 14, .017); t.rod((-.2, -.5, .035), (-.12, -.515, .04), .017, 'walnut', 20, .05); t.done()
    b = Kit().rod((-.3, -.3, .02), (.28, -.62, .02), .011, 'oak', 10, .008).ball((.3, -.63, .024), .024, 'oak').done(); garland([(-.7, .5, .06), (-.45, .55, .3)], 34, COLS[v * 3], .1, spread=.16, dens=140); C = candle(.26)
    for x, y in ((.55, .3), (.68, .15), (.5, .05)): dup(C, (x, y, 0), sc=1.2)
    cam(([-.35, .35][v], -1.75, .72), (.02, 0, .29), 42, 4, (0, -.12, .32))


def s_hero(v):  # kapak: sıva duvar, yaprak gölgesi, uzun sofra, kemer, ud
    sky('#fff0dc', '#c5dbe8', .66); sun(-2.15, .56, 5.2, '#ffe0b4', .016); plane((40, 30), 'stone'); mat('wallh', '#f7f1e7', .95, noise=.03, scale=2, bump=.12)
    archwall(26, 7, [(-3.75, 1.5, 2.75, 0), (3.75, 1.5, 2.75, 0)], 'wallh', 2.4, depth=.5); plane((60, 60), 'grass', (0, 34, -.05)); k = Kit(); [k.ball((x, 60 + abs(x) * .3, -5), 9 + i % 3 * 2.5, 'sage', 14, .8) for i, x in enumerate(range(-60, 61, 12))]; k.done(); tree(-4.6, 7, 4.4, 1.8, 'olive', 3, 9000); tree(5.2, 7.5, 4.6, 1.8, 'olive', 5, 9000); tree(-4.2, 9.5, 4.8, 1.9, 'leaf', 8, 8000)
    table(8.4, 1, .76, y=.2); dress(8.4, .2, cols=('cream', 'blush', 'cream', 'rose', 'plum'), seats=11, tall=.36, W=1, front=False); garland([(-4, .2, .84), (4, .2, .84)], 70, ('cream', 'blush', 'cream', 'rose', 'plum'), .085, seed=12, spread=.1)
    leaves((-5.6, -2.2, 5.5), (2.6, 1.2, 1.1), 620, 'leaf', .24, 4); leaves((-2.6, -2.6, 6.2), (2.2, 1, .7), 330, 'leaf', .22, 6)
    for x in (-2.55, 2.6): Kit().lathe([(.17, 0), (.3, .34), (.33, .6), (.36, .62), (.36, .7), (.3, .7)], 'terra', (x, 1.75, 0), 32).rod((x, 1.75, .6), (x + .05, 1.75, 1.5), .045, 'trunk').done(); [leaves((x + dx, 1.7, z), (.42, .4, .38), 900, 'olive', .075, int(z * 10)) for dx, z in ((0, 1.75), (.2, 2.05), (-.2, 1.95))]
    cam((0, -7.6, 1.6), (0, 1, 1.78), 40, 5.6, (0, 0, .9))


JOBS = {
    'hero': (s_hero, 0), 'og': (s_hero, 1),
    'erguvan-yali': (s_yali, 0), 'gol-kosku': (s_yali, 1), 'cinaralti-bahce': (s_bahce, 0), 'incek-kir-bahcesi': (s_bahce, 1), 'zeytin-avlu': (s_bahce, 2), 'tas-ambar': (s_ambar, 0), 'etimesgut-tugla-fabrika': (s_ambar, 1),
    'salon-meridyen': (s_balo, 0), 'pendik-kristal-davet': (s_balo, 1), 'baskent-balo': (s_balo, 2), 'kordon-davet': (s_balo, 3), 'teras-34': (s_teras, 0), 'kadikoy-nikah-evi': (s_kosk, 0), 'alacati-ruzgar-evi': (s_kosk, 1), 'baglar-ciftligi': (s_bag, 0), 'bagarasi': (s_bag, 1),
    'sini-sofra': (s_tabak, 0), 'atolye-tabak': (s_tabak, 1), 'kavakli-mutfak': (s_tabak, 2), 'ege-otlari': (s_tabak, 3), 'bereket-catering': (s_bufe, 0), 'ot-ve-koz': (s_bufe, 1), 'ankara-sofrasi-catering': (s_bufe, 2), 'hasat-bufe': (s_bufe, 3), 'korfez-catering': (s_bufe, 4),
    'limon-agaci-mutfak': (s_kokteyl, 0), 'lokma-kokteyl': (s_kokteyl, 1), 'imbat-kokteyl': (s_kokteyl, 2), 'plak-gecesi': (s_dj, 0), 'gece-vardiyasi': (s_dj, 1), 'dj-ayaz': (s_dj, 2), 'meltem-dj-set': (s_dj, 3), 'mesk-toplulugu': (s_ud, 0), 'zeybek-toplulugu': (s_ud, 1),
    'bogaz-caz-beslisi': (s_piyano, 0), 'kavaklidere-orkestrasi': (s_piyano, 1), 'defne-solo': (s_mikrofon, 0), 'liman-akustik': (s_mikrofon, 1), 'davulcu-kardesler': (s_davul, 0), 'seymen-bandosu': (s_davul, 1),
}


def render(name):
    global MATS, BL
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS, BL = {}, {}; std(); fn, v = JOBS[name]; fn(v); s = bpy.context.scene; r = s.render
    r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 14 if DRAFT else 30 if name != 'hero' else 48; c.use_adaptive_sampling = True; c.adaptive_threshold = .06 if DRAFT else .04
    c.use_denoising = True; c.max_bounces = 7; c.transmission_bounces = 6; c.transparent_max_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    W, H = {'hero': (2200, 1240), 'og': (1200, 630)}.get(name, (960, 720)); q = 2.6 if DRAFT else 1
    r.resolution_x, r.resolution_y = int(W / q), int(H / q); r.film_transparent = False; s.view_settings.exposure = .25 if fn in (s_dj, s_piyano, s_mikrofon, s_teras) else (.1, .15, .5, .1)[v] if fn is s_balo else .8 if fn is s_hero else .55
    for vt in ('AgX', 'Filmic'):
        try: s.view_settings.view_transform = vt; s.view_settings.look = vt + ' - Medium High Contrast' if vt == 'AgX' else 'Medium High Contrast'; break
        except TypeError: pass
    r.image_settings.file_format = 'PNG'; tmp = os.path.join(OUT, '_' + name + '.png'); r.filepath = os.path.abspath(tmp); bpy.ops.render.render(write_still=True); im = Image.open(tmp).convert('RGB')
    if name == 'og': im.save(os.path.join(OUT, 'og.jpg'), quality=86)  # depodaki sürümde başlık yazısı sonradan eklendi
    else: im.save(os.path.join(OUT, name + '.webp'), quality=80, method=6)
    if name == 'hero' and not DRAFT:  # örtünün altı kırpılır; telefon için dar kesit
        im = im.crop((0, 0, 2200, 1010)); im.save(os.path.join(OUT, 'hero.webp'), quality=84, method=6); im.crop((720, 0, 1480, 1010)).save(os.path.join(OUT, 'hero-m.webp'), quality=82, method=6)
    os.remove(tmp)


if __name__ == '__main__':
    import time
    for n in [a for a in ARGS if not a.startswith('--')] or list(JOBS): t = time.time(); render(n); print(f'>> {n} {time.time() - t:.0f} sn', flush=True)
