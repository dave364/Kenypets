"""Deja a Keny recortado sobre el violeta, sin la manta.

Tres pasos, en una sola pasada sobre el recorte del modelo:
  1. tono fuera del rango del pelo, o mas azul que rojo
  2. la huellita pegada al hombro, que es casi blanca con tinte lila y
     por eso ningun filtro de color la agarra: se la saca por falta de
     calidez (R-B chico) y acotado a su zona
  3. lo que quede desprendido del cuerpo se va
La cara queda protegida en los tres: ahi estan la nariz, el interior de
las orejas y los ojos celestes, que son los unicos colores del gato que
un filtro confundiria con la manta.
"""
import numpy as np
from PIL import Image
from scipy import ndimage

im = Image.open('/tmp/keny-isnet-general-use.png').convert('RGBA')
a = np.array(im).astype(float)
R, G, B, AL = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
r, g, b = R / 255, G / 255, B / 255
mx, mn = np.maximum.reduce([r, g, b]), np.minimum.reduce([r, g, b])
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
d = mx - mn + 1e-6
hue = np.zeros_like(mx)
m = mx == r; hue[m] = (60 * ((g - b) / d))[m] % 360
m = mx == g; hue[m] = (60 * ((b - r) / d) + 120)[m]
m = mx == b; hue[m] = (60 * ((r - g) / d) + 240)[m]

vis = AL > 24
ys, xs = np.nonzero(vis)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
an, al_ = x1 - x0, y1 - y0

cara = np.zeros(AL.shape, bool)
cara[y0:y0 + int(al_ * 0.50), x0 + int(an * 0.20):x0 + int(an * 0.88)] = True

fuera = (sat > 0.10) & ((hue < 18) | (hue > 52))
frio = B > R + 6

borrar = vis & ~cara & (fuera | frio)
a[..., 3] = np.where(borrar, 0, AL)

# La huellita pegada al hombro es casi blanca con tinte lila: ningun
# filtro de color la agarra, y borrarla por tono dejaba el borde
# dentado. La regla que si funciona: en esa franja, el contorno de Keny
# lo define su pelo, que siempre es calido (R-B >= 18). Todo lo que
# quede a la derecha del ultimo pixel calido de cada fila no es gato.
fila0, fila1 = y0 + int(al_ * 0.60), y0 + int(al_ * 0.92)
# La saturacion baja es la clave: el pelo de Keny es beige lavado, y
# las huellitas amarillas de la manta son calidas TAMBIEN (amarillo
# tiene R-B enorme), asi que sin este filtro pasaban por pelo y
# protegian todo lo que tenian a la izquierda.
calido = (a[..., 3] > 24) & (R - B >= 20) & (sat < 0.30)
for y in range(fila0, fila1):
    xw = np.nonzero(calido[y])[0]
    if len(xw):
        a[y, xw.max() + 1:, 3] = 0

# Suavizado del borde con apertura morfologica, acotado al rectangulo
# que queda a la DERECHA del cuerpo y por debajo de los bigotes. Ahi
# estan los restos de la manta y nada mas: las patas (x 300-500) y los
# bigotes (arriba del 50%) quedan fuera y no se tocan. Aplicada a toda
# la silueta, esta misma operacion le come las patas enteras, porque
# erosiona antes de dilatar y son finas.
rx0, ry0 = x0 + int(an * 0.62), y0 + int(al_ * 0.50)
sub = a[ry0:, rx0:, 3] > 24
sub = ndimage.binary_opening(sub, np.ones((5, 5)))
a[ry0:, rx0:, 3] = np.where(sub, a[ry0:, rx0:, 3], 0)

etq, n = ndimage.label(a[..., 3] > 24)
tam = ndimage.sum(np.ones_like(etq), etq, range(1, n + 1))
a[..., 3] = np.where(etq == int(np.argmax(tam)) + 1, a[..., 3], 0)

out = Image.fromarray(a.astype(np.uint8))
ys, xs = np.nonzero(np.array(out)[..., 3] > 8)
c = out.crop((xs.min() - 10, ys.min() - 10, xs.max() + 10, ys.max() + 10))

# Y aca se corta a la altura del pecho.
#
# No es por los restos de la manta — eso ya esta resuelto arriba. Es
# porque la foto esta tomada desde arriba: las patas traseras quedan
# escorzadas y no forman una base. Puesto entero, Keny flotaba adentro
# de la casa, sin apoyar en nada. Cortado al 62% y apoyado en la linea
# del piso, se lee como un gato asomado adentro de su casa, que es
# exactamente lo que dibuja el logo.
c = c.crop((0, 0, c.size[0], int(c.size[1] * 0.62)))
prop = c.size[0] / c.size[1]
c.resize((700, int(700 / prop)), Image.LANCZOS).save(
    'src/assets/Image/keny-recortado.webp', 'WEBP', quality=88, method=6)

bg = Image.new('RGB', c.size, (82, 43, 91)); bg.paste(c, (0, 0), c)
bg.resize((400, int(400 / prop))).save('/tmp/keny-final.png')
# donde queda la cabeza, para poder centrarlo por ella y no por la caja
fin = np.array(c)
# la cabeza es lo que ocupa el cuarto de arriba
arriba = fin[: fin.shape[0] // 4, :, 3] > 24
xs_cab = np.nonzero(arriba.any(0))[0]
cabeza = int((xs_cab.min() + xs_cab.max()) / 2)
print('proporcion', round(prop, 4),
      '| cabeza al', round(cabeza / c.size[0] * 100, 1), '% del ancho')
