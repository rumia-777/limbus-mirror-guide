// Offline image lookup. Both query and candidates are local, no requests leave the app.
// The score is image similarity, not a probability. Near-identical art may tie.
(() => {
  'use strict';
  const SIDE = 21, GRID = 12, DIM = GRID * GRID * 3;
  const cache = new Map();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true, alpha: true });
  ctx.imageSmoothingQuality = 'high';
  const axes = Array.from({length: GRID}, (_, i) => (i + .5) / GRID - .5);
  const weights = Float32Array.from(axes.flatMap(y => axes.map(x =>
    Math.max(.035,1 - .96 * Math.pow((x*x + y*y) * 3.8, 2.25))
  )));
  const totalWeight = weights.reduce((s, x) => s + x, 0);

  async function raster(source) {
    if (typeof source === 'string' && !/^(?:blob:|data:image\/(?:webp|png|jpeg|gif|avif);)/i.test(source))
      throw new TypeError('仅支持本地图像');
    const isFile = source instanceof Blob;
    const url = isFile ? URL.createObjectURL(source) : source;
    if (typeof url !== 'string') throw new TypeError('图片格式不正确');
    const img = new Image();
    try {
      img.src = url;
      await img.decode();
      if (img.naturalWidth < 6 || img.naturalHeight < 6) throw new Error('截图过小');
      ctx.clearRect(0, 0, SIDE, SIDE);
      ctx.drawImage(img, 0, 0, SIDE, SIDE);
      const rgba = ctx.getImageData(0, 0, SIDE, SIDE).data;
      let empty = 0, energy = 0;
      for (let k=0; k<rgba.length; k+=4) {
        if (rgba[k+3]<80) empty++;
        energy += (rgba[k]+rgba[k+1]+rgba[k+2])*rgba[k+3]/765;
      }
      const composite = bg => {
        const p = new Float32Array(rgba.length);
        for (let k=0; k<rgba.length; k+=4) {
          const a = rgba[k+3]/255;
          for (let c=0;c<3;c++) p[k+c] = rgba[k+c]*a + bg[c]*(1-a);
        }
        return p;
      };
      // Black-on-black line art can reverse contrast on a lighter slot.
      const lowContrast = !isFile && empty > SIDE*SIDE*.12 && energy < SIDE*SIDE*24;
      return {pixels:composite([23,21,19]), dark:lowContrast?composite([10,10,10]):null,
        light:lowContrast?composite([44,40,39]):null, aspect:img.naturalWidth/img.naturalHeight};
    } finally {
      if (isFile) URL.revokeObjectURL(url);
    }
  }

  // Centered RGB retains hue, while the shared luminance offset and normalization
  // reduce changes due to the game's background, dimming and display gamma.
  function feature(pixels, scale, dx = 0, dy = 0) {
    const out = new Float32Array(DIM);
    let k = 0;
    const sums = [0,0,0];
    for (const y of axes) {
      const py = Math.min(SIDE - 1.001, Math.max(0, SIDE * (.5 + dy + .8 * scale * y) - .5));
      const iy = Math.floor(py), fy = py - iy;
      for (const x of axes) {
        const px = Math.min(SIDE - 1.001, Math.max(0, SIDE * (.5 + dx + .8 * scale * x) - .5));
        const ix = Math.floor(px), fx = px - ix;
        const a = (iy * SIDE + ix) * 4, b = a + SIDE * 4;
        const weight = weights[k / 3];
        for (let channel = 0; channel < 3; ++channel) {
          const top = pixels[a+channel] * (1-fx) + pixels[a+4+channel] * fx;
          const bottom = pixels[b+channel] * (1-fx) + pixels[b+4+channel] * fx;
          const value = top * (1-fy) + bottom * fy;
          out[k++] = value;
          sums[channel] += value * weight;
        }
      }
    }
    const mean = (sums[0]+sums[1]+sums[2]) / (3 * totalWeight);
    const centers = sums.map(s => s / totalWeight * .86 + mean * .14);
    let norm = 0;
    for (let j = 0; j < DIM; ++j) {
      const v = (out[j] - centers[j%3]) * weights[(j/3)|0];
      norm += v * v;
      out[j] = v;
    }
    const inv = 1 / Math.max(1, Math.sqrt(norm));
    for (let j = 0; j < DIM; ++j) out[j] *= inv;
    return out;
  }

  function candidateFeature(src) {
    if (cache.has(src)) return cache.get(src);
    const task = raster(src).then(({pixels,dark,light,aspect}) => ({vectors:[pixels,dark,light].filter(Boolean).map(v=>feature(v,1)),aspect}))
      .catch(() => { cache.delete(src); return null; });
    if (cache.size >= 1024) cache.delete(cache.keys().next().value);
    cache.set(src, task);
    return task;
  }
  function cosine(a, b) {
    let score = 0;
    for (let i = 0; i < DIM; ++i) score += a[i] * b[i];
    return score;
  }

  window.matchCrop = async function matchCrop(file, candidates) {
    const {pixels, aspect} = await raster(file);
    const probes = [];
    for (const scale of [1,.9,1.1,.8,1.2,.7]) {
      for (const x of [0,-.055,.055]) for (const y of [0,-.055,.055]) {
        probes.push({ vector:feature(pixels,scale,x,y), scale,x,y });
      }
    }
    const matches = [];
    for (let off = 0; off < candidates.length; off += 24) {
      const batch = candidates.slice(off, off + 24);
      const features = await Promise.all(batch.map(c => candidateFeature(c.src)));
      features.forEach((f, idx) => {
        if (!f) return;
        let best = -1, pose = probes[0], vector = f.vectors[0];
        for (const v of f.vectors) for (const p of probes) {
          const score = cosine(v,p.vector);
          if (score > best) { best = score; pose = p; vector = v; }
        }
        const aspectPenalty = Math.min(.22, Math.max(0, Math.abs(Math.log(aspect/f.aspect)) - .15) * .45);
        matches.push({c:batch[idx],vector,pose,aspectPenalty,score:best-aspectPenalty});
      });
    }
    // Refine just the shortlist for asymmetrical crops, then rerank.
    matches.sort((a,b) => b.score-a.score);
    for (const m of matches.slice(0,20)) {
      for (const step of [.0275,.01375]) {
        const {scale,x,y} = m.pose;
        for (const ds of [0,-2*step,2*step]) {
          for (const dx of [0,-step,step]) for (const dy of [0,-step,step]) {
            if (!ds && !dx && !dy) continue;
            const v = feature(pixels,scale+ds,x+dx,y+dy);
            const score = cosine(m.vector,v) - m.aspectPenalty;
            if (score > m.score) {
              m.score=score;
              m.pose={scale:scale+ds,x:x+dx,y:y+dy};
            }
          }
        }
      }
    }
    return matches.sort((a,b) => b.score-a.score).slice(0,10).map(({c,score}) => ({
      kind:c.kind,id:Number(c.id),score:Math.max(0,Math.min(100,Math.round(score*1000)/10))
    }));
  };
})();
