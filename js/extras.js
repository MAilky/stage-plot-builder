/* Extras (16 Dec 2026): set dressing, fun props and backstage bits, last in
   the category grid. Models are in js/models/extras.js. */
(function () {
  const SP = window.SP;
  if (!SP || !SP.library) return;
  const cat = 'Extras';
  const X = (id, name, model, w, d, h, mo = {}, extra = {}) => {
    const it = { id: 'x-' + id, name, cat, art: 'box', model, mo, w, d, h, real: true, ...extra };
    SP.library.push(it);
    SP.libraryById[it.id] = it;
  };
  X('skeleton-mic', 'Skeleton mic stand', 'skelstand', 20, 24, 66, {}, { inputs: [['Vocal', 'Dynamic', 'Skeleton stand']] });
  X('skull', 'Giant skull on plinth', 'skull', 20, 24, 44);
  X('skull-floor', 'Skull prop (floor)', 'skull', 12, 14, 13);
  X('palm', 'Palm tree (potted)', 'palm', 60, 60, 96);
  X('palm-small', 'Palm (small, potted)', 'palm', 36, 36, 60);
  X('tree', 'Tree (potted)', 'tree', 54, 54, 96);
  X('cactus', 'Cactus (saguaro)', 'cactus', 30, 18, 72);
  X('chesterfield', 'Chesterfield sofa', 'chesterfield', 84, 36, 30);
  X('wingback', 'Wingback armchair', 'wingback', 32, 34, 44);
  X('std-lamp', 'Standard lamp (fringed shade)', 'stdlamp', 22, 22, 64);
  X('tripod-lamp', 'Big tripod floor lamp', 'tripodlamp', 34, 34, 76);
  X('painting', 'Painting on easel', 'easel', 30, 26, 68);
  X('portrait', 'Gold-framed portrait on easel', 'easel', 34, 26, 72, { gilt: true });
  X('bookcase', 'Bookcase', 'bookcase', 36, 12, 72);
  X('neon-heart', 'Neon sign (heart)', 'neon', 30, 10, 60);
  X('neon-bolt', 'Neon sign (lightning bolt)', 'neon', 24, 10, 56, { shape: 'bolt', color: 0x40c8ff });
  X('disco-ball', 'Disco ball on stand', 'discoball', 40, 24, 84);
  X('candelabra', 'Candelabra (floor)', 'candelabra', 22, 22, 60);
  X('dress-form', 'Mannequin (dress form)', 'dressform', 20, 20, 64);
  X('tv-stack', 'Retro TV stack', 'tvstack', 66, 20, 54);
  X('hay-bale', 'Hay bale', 'haybale', 36, 18, 14);
  X('gramophone', 'Gramophone', 'gramophone', 28, 30, 34);
  X('flamingo', 'Giant flamingo', 'flamingo', 18, 24, 48);
  X('gazebo-3', 'Gazebo 3 × 3 m', 'gazebo', 118, 118, 120);
  X('gazebo-3x6', 'Gazebo 3 × 6 m', 'gazebo', 236, 118, 120);
  X('quick-change', 'Quick change area', 'quickchange', 96, 72, 84);
  X('fcase-s', 'Flight case (small)', 'trunk', 24, 18, 18);
  X('fcase-m', 'Flight case (medium)', 'trunk', 36, 24, 24);
  X('fcase-l', 'Flight case (large)', 'trunk', 48, 30, 34, { castors: true });
  X('wardrobe', 'Wardrobe case', 'trunk', 24, 22, 48, { castors: true });
  SP.categories = [...new Set(SP.library.map((i) => i.cat))];
})();
