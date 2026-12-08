import { Photo } from '../models';

/** Fotos referenciales de Wikimedia Commons (ver /creditos). Se reemplazan por fotos de Munami. */
const p = (id: string, sizes: (number | 'full')[], width: number, height: number, alt: string): Photo => {
  const file = (s: number | 'full') => (s === 'full' ? `img/photo-${id}.jpg` : `img/photo-${id}-${s}.jpg`);
  const w = (s: number | 'full') => (s === 'full' ? width : s);
  return {
    src: file(sizes[sizes.length - 1]),
    srcset: sizes.map((s) => `${file(s)} ${w(s)}w`).join(', '),
    width,
    height,
    alt,
  };
};

export const PHOTOS = {
  hero: p('f98985822', [500, 960, 1280, 'full'], 1920, 1440, 'Golden retriever feliz mirando a su dueño'),
  puppy: p('f18130540', [500, 960], 960, 850, 'Cachorro Jack Russell mirando a la cámara'),
  puppy2: p('f7179352', [500, 960], 960, 720, 'Cachorro golden retriever apoyado en una banca'),
  adult: p('f7589161', [500, 960, 'full'], 1280, 851, 'Labrador adulto de perfil'),
  adult2: p('f80653964', [500, 960, 'full'], 1280, 853, 'Labrador chocolate atento'),
  collie: p('f178827415', [500, 960], 960, 1280, 'Border collie sonriendo'),
  senior: p('f135289644', [500, 960, 'full'], 1280, 960, 'Golden retriever senior descansando'),
  kibble: p('f132219108', [500, 960, 'full'], 1280, 855, 'Croquetas horneadas'),
  bowl: p('f128244943', [500, 960], 960, 960, 'Plato con croquetas'),
  raw: p('f24981467', [500], 500, 375, 'Plato con alimento fresco y croquetas'),
  frenchie: p('f85775596', [500], 500, 687, 'Bulldog francés cachorro'),
  beagle: p('f114418769', [500, 960, 'full'], 1280, 876, 'Beagle con correa en el parque'),
  owner: p('f26528715', [500], 500, 746, 'Dueña acariciando a su golden'),
  merle: p('f128366917', [500], 500, 667, 'Border collie blue merle'),
  pointer: p('f167959528', [500, 960], 960, 640, 'Pointer joven echado en el pasto'),
  labFemale: p('f68586009', [500, 960, 'full'], 1280, 851, 'Labradora mirando hacia arriba'),
};
