#!/usr/bin/env python3
"""Build earth/loss-q.png and earth/loss-s.png: where land became water (persistent land loss), 1932 to 2015.

Source: USGS ScienceBase, "Land area change in Coastal Louisiana (1932 to 2016) - persistent land change spatial data",
SIM 3381 data release, https://doi.org/10.5066/F74B30JM (file sim_3381_persistent_change_spatial_data_092616.img).
The raster has 15 m cells (UTM zone 15N). Classes 1 to 19 are persistent land loss by period, 20 to 38 are persistent
land gain by period (the class names are stored in the raster attribute table: 1932-1956 Loss ... 2014-2015 New Water Area).
Processing: resample to a 0.00015625 degree grid (nearest), then count classes inside 0.0025 degree cells (about 250 m).
Per cell we keep: the share of the cell that is persistent loss (0 to 255), and the loss period at the 1/6, 1/2 and 5/6
points of that cell's loss in time (so a cell that lost land in several periods fades in over several periods).
Gain keeps its share (3 bits) and its median period (5 bits).
  loss-q.png  R = period at 1/6, G = period at 1/2, B = period at 5/6   (0 = none, 1 to 19 = loss period)
  loss-s.png  R = loss share 0..255, G = (gain period << 3) | gain share 0..7
Needs: python3, numpy, pillow, rasterio. Usage: python3 build-loss.py <path to the .img> <output dir>
"""
import sys
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from PIL import Image

W, S, E, N = -94.2, 28.7, -88.3, 31.2
CELL = 0.0025
SUBDEG = 0.00015625
SUB = int(round(CELL / SUBDEG))
NX, NY = round((E - W) / CELL), round((N - S) / CELL)
src = rasterio.open(sys.argv[1])
data = src.read(1)
share = np.zeros((NY, NX), np.uint8); qa = share.copy(); qb = share.copy(); qc = share.copy()
gain = share.copy(); gidx = share.copy()
truth = np.zeros(39)
STRIP = max(1, int(0.125 / CELL))

def quant(c, tot, q):
    return (np.cumsum(c, axis=0) >= tot[None] * q).argmax(axis=0) + 1

for r0 in range(0, NY, STRIP):
    r1 = min(NY, r0 + STRIP); north = N - r0 * CELL
    dst = np.zeros(((r1 - r0) * SUB, NX * SUB), np.uint8)
    reproject(source=data, destination=dst, src_transform=src.transform, src_crs=src.crs,
              dst_transform=from_origin(W, north, SUBDEG, SUBDEG), dst_crs='EPSG:4326', resampling=Resampling.nearest)
    b = dst.reshape(r1 - r0, SUB, NX, SUB)
    counts = np.zeros((39, r1 - r0, NX), np.int32)
    for c in range(1, 39):
        counts[c] = (b == c).sum(axis=(1, 3))
    lat = north - (np.arange(r1 - r0) + 0.5) * CELL
    pxkm2 = (SUBDEG * 111.32 * np.cos(np.radians(lat))) * (SUBDEG * 110.574)
    for c in range(1, 39):
        truth[c] += (counts[c].sum(axis=1) * pxkm2).sum()
    lc, gc = counts[1:20], counts[20:39]
    lsum, gsum = lc.sum(axis=0), gc.sum(axis=0)
    has = lsum > 0
    share[r0:r1] = np.round(255 * np.minimum(1, lsum / (SUB * SUB))).astype(np.uint8)
    qa[r0:r1] = np.where(has, quant(lc, lsum, 1 / 6), 0)
    qb[r0:r1] = np.where(has, quant(lc, lsum, 0.5), 0)
    qc[r0:r1] = np.where(has, quant(lc, lsum, 5 / 6), 0)
    gain[r0:r1] = np.round(7 * np.minimum(1, gsum / (SUB * SUB))).astype(np.uint8)
    gidx[r0:r1] = np.where(gsum > 0, quant(gc, gsum, 0.5), 0)

out = sys.argv[2]
Image.fromarray(np.dstack([qa, qb, qc]), 'RGB').save(f'{out}/loss-q.png', optimize=True)
Image.fromarray(np.dstack([share, ((gidx.astype(np.uint16) << 3) | gain).astype(np.uint8), np.zeros_like(share)]), 'RGB').save(f'{out}/loss-s.png', optimize=True)
print('grid', NX, 'x', NY)
print('persistent loss by period, km2 (box):', [round(float(v), 1) for v in truth[1:20]])
print('persistent gain by period, km2 (box):', [round(float(v), 1) for v in truth[20:39]])
print('total loss', round(float(truth[1:20].sum()), 1), 'total gain', round(float(truth[20:39].sum()), 1))
