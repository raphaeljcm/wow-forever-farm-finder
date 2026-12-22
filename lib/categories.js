// Known Classic materials by id. Classic item data often files these under a
// generic "Trade Goods" subclass, so the list wins over Blizzard's own class.
const raw = {
  skinning: `2934 Ruined Leather Scraps|2318 Light Leather|783 Light Hide|2319 Medium Leather|4232 Medium Hide|4234 Heavy Leather|4235 Heavy Hide|4304 Thick Leather|8169 Thick Hide|8170 Rugged Leather|8171 Rugged Hide|5082 Thin Kodo Leather|5784 Slimy Murloc Scale|5785 Thick Murloc Scale|6470 Deviate Scale|6471 Perfect Deviate Scale|7286 Black Whelp Scale|7287 Red Whelp Scale|7392 Green Whelp Scale|8154 Scorpid Scale|8165 Worn Dragonscale|8167 Turtle Scale|15408 Heavy Scorpid Scale|15412 Green Dragonscale|15414 Red Dragonscale|15415 Blue Dragonscale|15416 Black Dragonscale|15417 Devilsaur Leather|15419 Warbear Leather|15422 Frostsaber Leather|15423 Chimera Leather|17012 Core Leather`,
  herbalism: `765 Silverleaf|2447 Peacebloom|2449 Earthroot|785 Mageroyal|2450 Briarthorn|2452 Swiftthistle|2453 Bruiseweed|3355 Wild Steelbloom|3356 Kingsblood|3357 Liferoot|3358 Khadgar's Whisker|3369 Grave Moss|3818 Fadeleaf|3819 Wintersbite|3820 Stranglekelp|3821 Goldthorn|4625 Firebloom|8831 Purple Lotus|8836 Arthas' Tears|8838 Sungrass|8839 Blindweed|8845 Ghost Mushroom|8846 Gromsblood|13463 Dreamfoil|13464 Golden Sansam|13465 Mountain Silversage|13466 Plaguebloom|13467 Icecap|13468 Black Lotus`,
  mining: `2770 Copper Ore|2771 Tin Ore|2775 Silver Ore|2772 Iron Ore|2776 Gold Ore|3858 Mithril Ore|7911 Truesilver Ore|10620 Thorium Ore|11370 Dark Iron Ore|2840 Copper Bar|3576 Tin Bar|2841 Bronze Bar|2842 Silver Bar|3575 Iron Bar|3577 Gold Bar|3859 Steel Bar|3860 Mithril Bar|6037 Truesilver Bar|12359 Thorium Bar|11371 Dark Iron Bar|2835 Rough Stone|2836 Coarse Stone|2838 Heavy Stone|7912 Solid Stone|12365 Dense Stone|774 Malachite|818 Tigerseye|1210 Shadowgem|1206 Moss Agate|1705 Lesser Moonstone|1529 Jade|3864 Citrine|7909 Aquamarine|7910 Star Ruby|12361 Blue Sapphire|12799 Large Opal|12800 Azerothian Diamond|12364 Huge Emerald|12363 Arcane Crystal`,
  cloth: `2589 Linen Cloth|2592 Wool Cloth|4306 Silk Cloth|4338 Mageweave Cloth|14047 Runecloth|14256 Felcloth`,
  fishing: `6291 Raw Brilliant Smallfish|6289 Raw Longjaw Mud Snapper|6303 Raw Slitherskin Mackerel|6317 Raw Loch Frenzy|6308 Raw Bristle Whisker Catfish|6358 Oily Blackmouth|6359 Firefin Snapper|6361 Raw Rainbow Fin Albacore|6362 Raw Rockscale Cod|8365 Raw Mithril Head Trout|4603 Raw Spotted Yellowtail|13422 Stonescale Eel|13754 Raw Glossy Mightfish|13755 Winter Squid|13756 Raw Summer Bass|13758 Raw Redgill|13759 Raw Nightfin Snapper|13760 Raw Sunscale Salmon`,
  enchanting: `10940 Strange Dust|11083 Soul Dust|11137 Vision Dust|11176 Dream Dust|16204 Illusion Dust|10938 Lesser Magic Essence|10939 Greater Magic Essence|10998 Lesser Astral Essence|11082 Greater Astral Essence|11134 Lesser Mystic Essence|11135 Greater Mystic Essence|11174 Lesser Nether Essence|11175 Greater Nether Essence|16202 Lesser Eternal Essence|16203 Greater Eternal Essence|10978 Small Glimmering Shard|11084 Large Glimmering Shard|11138 Small Glowing Shard|11139 Large Glowing Shard|11177 Small Radiant Shard|11178 Large Radiant Shard|14343 Small Brilliant Shard|14344 Large Brilliant Shard`,
  elemental: `7067 Elemental Earth|7068 Elemental Fire|7069 Elemental Air|7070 Elemental Water|7075 Core of Earth|7076 Essence of Earth|7077 Heart of Fire|7078 Essence of Fire|7079 Globe of Water|7080 Essence of Water|7081 Breath of Wind|7082 Essence of Air|12803 Living Essence|12808 Essence of Undeath`,
};
export const known = new Map();
for (const [cat, s] of Object.entries(raw)) for (const e of s.split('|')) {
  const i = e.indexOf(' '); known.set(Number(e.slice(0, i)), { cat, name: e.slice(i + 1) });
}
const tradeSub = { 5: 'cloth', 6: 'skinning', 7: 'mining', 9: 'herbalism', 10: 'elemental', 12: 'enchanting' };
export function categorize(id, cls, sub) {
  if (known.has(id)) return known.get(id).cat;
  if (cls === 7) return tradeSub[sub] ?? 'materials';
  if (cls === 2) return 'weapons';
  if (cls === 4) return 'armor';
  if (cls === 9) return 'recipes';
  if (cls === 0) return 'consumables';
  return 'other';
}
