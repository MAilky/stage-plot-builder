/* Extras (16 Dec 2026): set dressing, fun props and backstage bits, last in
   the category grid. Trees, plants and rocks are drawn by js/models/nature.js,
   set pieces by js/models/scenery.js, the rest by js/models/extras.js.
   `art` picks the simplified drawing. In 3D things stand on 'box' and 'riser'
   pieces, and on any marked `stack`. */
(function () {
  const SP = window.SP;
  if (!SP || !SP.library) return;
  const cat = 'Extras';
  const X = (id, name, model, w, d, h, mo = {}, extra = {}) => {
    const it = { id: 'x-' + id, name, cat, art: 'prop', model, mo, w, d, h, real: true, ...extra };
    SP.library.push(it);
    SP.libraryById[it.id] = it;
  };
  const tree = { art: 'tree', find: 'tree' }, plant = { art: 'bush', find: 'plant greenery foliage' };
  const hedge = { art: 'hedge', find: 'plant greenery planter screen' }, rock = { art: 'rock', find: 'rock stone boulder' };
  const set = { art: 'setflat', find: 'set scenery flat stage piece' };

  // trees and plants
  X('oak', 'Big oak tree', 'xoak', 150, 150, 180, {}, tree);
  X('blossom', 'Cherry blossom tree', 'xblossom', 132, 132, 156, {}, { art: 'tree', find: 'tree cherry blossom pink spring' });
  X('willow', 'Weeping willow', 'xwillow', 144, 144, 156, {}, tree);
  X('birch', 'Silver birch', 'xbirch', 78, 78, 168, {}, tree);
  X('pine', 'Pine tree', 'xpine', 72, 72, 168, {}, { art: 'tree', find: 'tree fir conifer forest' });
  X('bare', 'Bare winter tree', 'xbare', 108, 108, 168, {}, { art: 'tree', find: 'tree dead spooky winter' });
  X('fir', 'Christmas tree', 'xfir', 60, 60, 96, {}, { art: 'tree', find: 'tree xmas lights festive' });
  X('palm', 'Palm tree (potted)', 'palm', 60, 60, 96, {}, { art: 'palm', find: 'tree plant tropical' });
  X('palm-small', 'Palm (small, potted)', 'palm', 36, 36, 60, {}, { art: 'palm', find: 'tree plant tropical' });
  X('palm-tall', 'Palm tree (tall)', 'palm', 120, 120, 192, {}, { art: 'palm', find: 'tree tropical beach' });
  X('tree', 'Tree (potted)', 'tree', 54, 54, 96, {}, tree);
  X('olive', 'Olive tree (potted)', 'xolive', 48, 48, 78, {}, tree);
  X('topiary', 'Topiary ball', 'xtopiary', 24, 24, 54, {}, plant);
  X('monstera', 'Monstera (potted)', 'xmonstera', 40, 40, 52, {}, { art: 'bush', find: 'plant cheese plant tropical leaves' });
  X('fern', 'Fern (potted)', 'xfern', 36, 36, 32, {}, plant);
  X('snake-plant', 'Snake plant', 'xsnake', 18, 18, 40, {}, plant);
  X('pampas', 'Pampas grass in a vase', 'xpampas', 34, 34, 68, {}, plant);
  X('grass', 'Tall grass clump', 'xgrass', 30, 30, 30, {}, plant);
  X('bamboo', 'Bamboo screen', 'xbamboo', 48, 18, 84, {}, hedge);
  X('hedge', 'Box hedge', 'xhedge', 48, 14, 40, {}, hedge);
  X('ivy', 'Ivy trellis', 'xivy', 48, 14, 72, {}, hedge);
  X('flowers', 'Flower planter', 'xflowers', 48, 14, 20, {}, hedge);
  X('cactus', 'Cactus (saguaro)', 'cactus', 30, 18, 72, {}, plant);

  // rocks and ground
  X('boulder', 'Boulder (large)', 'xrock', 56, 44, 34, { seed: 3 }, rock);
  X('boulder-small', 'Boulder (small)', 'xrock', 26, 22, 17, { seed: 8 }, rock);
  X('rocks', 'Rock cluster', 'xrock', 90, 56, 36, { kind: 'cluster', seed: 5 }, rock);
  X('rock-podium', 'Rock to stand on', 'xrock', 48, 36, 18, { kind: 'podium', seed: 12 }, { art: 'riser', o: { rock: true }, find: 'rock stone boulder podium step riser' });
  X('stones', 'Scattered stones', 'xrock', 60, 42, 5, { kind: 'pebbles', seed: 21 }, rock);
  X('stump', 'Tree stump', 'xstump', 30, 30, 18, {}, { art: 'rock', stack: true, find: 'wood log forest' });
  X('log', 'Fallen log', 'xlog', 72, 22, 16, {}, { art: 'log', find: 'wood tree trunk forest' });
  X('campfire', 'Campfire', 'xcampfire', 42, 42, 28, {}, { art: 'fire', find: 'fire flames logs camp' });
  X('toadstools', 'Giant toadstools', 'xtoadstools', 36, 36, 30, {}, { art: 'bush', find: 'mushroom fairy forest' });
  X('hay-bale', 'Hay bale', 'haybale', 36, 18, 14, {}, { art: 'box' });

  // set pieces
  X('flat', 'Scenic flat (painted)', 'xflat', 48, 24, 96, {}, set);
  X('flat-angled', 'Angled set (two painted flats)', 'xflat', 96, 46, 96, { kind: 'angled' }, { art: 'setflat', o: { shape: 'angled' }, find: 'set scenery flat stage piece angled corner wings' });
  X('flat-brick', 'Brick wall flat', 'xflat', 96, 24, 96, { kind: 'brick' }, set);
  X('flat-window', 'Window flat', 'xflat', 48, 24, 96, { kind: 'window' }, set);
  X('flat-door', 'Door flat', 'xflat', 48, 24, 96, { kind: 'door' }, set);
  X('rake', 'Angled deck 4 × 4 ft', 'xrake', 48, 48, 16, { rake: true }, { art: 'riser', o: { rake: true }, find: 'ramp rake wedge slope angled riser set' });
  X('rake-long', 'Angled deck 8 × 4 ft', 'xrake', 96, 48, 24, { rake: true }, { art: 'riser', o: { rake: true }, find: 'ramp rake wedge slope angled riser set' });
  X('arch', 'Stone arch', 'xarch', 96, 20, 108, {}, { art: 'setflat', o: { shape: 'arch' }, find: 'set scenery stone doorway' });
  X('column', 'Stone column', 'xcolumn', 22, 22, 96, {}, { stack: true, find: 'set pillar greek roman' });
  X('column-broken', 'Broken column', 'xcolumn', 48, 28, 42, { broken: true }, { find: 'set pillar ruin greek roman' });
  X('lamp-post', 'Street lamp', 'xlamppost', 22, 22, 120, {}, { find: 'victorian post lantern light' });
  X('bench', 'Park bench', 'xbench', 60, 26, 34, {}, { art: 'box', find: 'seat garden' });
  X('picket-fence', 'Picket fence', 'xfence', 96, 10, 36, {}, { art: 'setflat', o: { shape: 'fence' }, find: 'garden set' });
  X('railings', 'Iron railings', 'xfence', 96, 8, 44, { kind: 'iron' }, { art: 'setflat', o: { shape: 'fence' }, find: 'fence gate set' });
  X('scaffold', 'Scaffold tower', 'xscaffold', 56, 56, 108, {}, { find: 'set platform industrial' });

  // furniture and lamps
  X('chesterfield', 'Chesterfield sofa', 'chesterfield', 84, 36, 30, {}, { art: 'box' });
  X('wingback', 'Wingback armchair', 'wingback', 32, 34, 44);
  X('std-lamp', 'Standard lamp (fringed shade)', 'stdlamp', 22, 22, 64);
  X('tripod-lamp', 'Big tripod floor lamp', 'tripodlamp', 34, 34, 76);
  X('candelabra', 'Candelabra (floor)', 'candelabra', 22, 22, 60);
  X('bookcase', 'Bookcase', 'bookcase', 36, 12, 72);
  X('throne', 'Throne chair', 'xthrone', 34, 32, 64, {}, { find: 'chair royal king queen seat' });
  X('lanterns', 'Lanterns', 'xlanterns', 30, 22, 28, {}, { find: 'candle light' });
  X('candles', 'Pillar candles', 'xcandles', 22, 22, 22, {}, { find: 'candle light flame' });
  X('light-star', 'Light-up star', 'xstar', 44, 14, 72, {}, { find: 'marquee bulbs sign vintage' });

  // props
  X('skeleton-mic', 'Skeleton mic stand', 'skelstand', 20, 24, 66, {}, { inputs: [['Vocal', 'Dynamic', 'Skeleton stand']] });
  X('skull', 'Giant skull on plinth', 'skull', 20, 24, 44);
  X('skull-floor', 'Skull prop (floor)', 'skull', 12, 14, 13);
  X('painting', 'Painting on easel', 'easel', 30, 26, 68);
  X('portrait', 'Gold-framed portrait on easel', 'easel', 34, 26, 72, { gilt: true });
  X('neon-heart', 'Neon sign (heart)', 'neon', 30, 10, 60);
  X('neon-bolt', 'Neon sign (lightning bolt)', 'neon', 24, 10, 56, { shape: 'bolt', color: 0x40c8ff });
  X('disco-ball', 'Disco ball on stand', 'discoball', 40, 24, 84);
  X('dress-form', 'Mannequin (dress form)', 'dressform', 20, 20, 64);
  X('tv-stack', 'Retro TV stack', 'tvstack', 66, 20, 54);
  X('gramophone', 'Gramophone', 'gramophone', 28, 30, 34);
  X('flamingo', 'Giant flamingo', 'flamingo', 18, 24, 48);

  X('barrel', 'Wooden barrel', 'xbarrel', 26, 26, 36, {}, { stack: true, find: 'cask keg set' });
  X('oil-drum', 'Oil drum', 'xbarrel', 24, 24, 35, { kind: 'oil' }, { stack: true, find: 'barrel industrial set' });
  X('crates', 'Crate stack', 'xcrates', 44, 30, 46, {}, { art: 'box', find: 'box wood set' });
  X('treasure-chest', 'Treasure chest', 'xchest', 38, 26, 28, {}, { stack: true, find: 'pirate gold box' });
  X('suitcases', 'Vintage suitcases', 'xsuitcases', 32, 22, 34, {}, { art: 'box', find: 'luggage trunk retro' });
  X('graves', 'Gravestones', 'xgraves', 72, 32, 34, {}, { find: 'spooky halloween cemetery tomb' });
  X('stepladder', 'Stepladder', 'xladder', 26, 44, 72, {}, { find: 'ladder steps' });
  X('rope-barrier', 'Rope barrier', 'xrope', 72, 14, 40, {}, { art: 'setflat', o: { shape: 'rope' }, find: 'stanchion velvet queue post' });

  // cases and backstage
  X('gazebo-3', 'Gazebo 3 × 3 m', 'gazebo', 118, 118, 120);
  X('gazebo-3x6', 'Gazebo 3 × 6 m', 'gazebo', 236, 118, 120);
  X('quick-change', 'Quick change area', 'quickchange', 96, 72, 84);
  X('fcase-s', 'Flight case (small)', 'trunk', 24, 18, 18, {}, { art: 'box' });
  X('fcase-m', 'Flight case (medium)', 'trunk', 36, 24, 24, {}, { art: 'box' });
  X('fcase-l', 'Flight case (large)', 'trunk', 48, 30, 34, { castors: true }, { art: 'box' });
  X('wardrobe', 'Wardrobe case', 'trunk', 24, 22, 48, { castors: true }, { art: 'box' });
  SP.categories = [...new Set(SP.library.map((i) => i.cat))];
})();
