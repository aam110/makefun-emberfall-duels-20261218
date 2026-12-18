'use strict';
/* Emberfall Duels — data: 5 named rivals, 36 unique cards, 12 relics, 4 factions. */
const FACTIONS = {
  ember: { name: 'Ember', suit: '◆', color: '#ff7a2f', dark: '#7a2408', pale: '#ffd9a8', verb: 'Burn' },
  tide:  { name: 'Tide',  suit: '●', color: '#2fb7d8', dark: '#0a4a63', pale: '#c8f2ff', verb: 'Draw' },
  thorn: { name: 'Thorn', suit: '▲', color: '#62c94e', dark: '#1e5a18', pale: '#dcffc8', verb: 'Heal' },
  void:  { name: 'Void',  suit: '★', color: '#b06ee8', dark: '#42146e', pale: '#ecd6ff', verb: 'Stun' },
  gild:  { name: 'Gild',  suit: '✦', color: '#f2c53d', dark: '#7a5410', pale: '#fff0b8', verb: 'Shield' }
};
/* [name, faction, cost, attack, health, effect, effectText] — effect: none|burn|draw|heal|shield|stun|summon|blast */
const CARD_DEFS = [
  ['Cinder Imp','ember',1,2,1,'burn','Burn: 2 dmg to rival hero'],
  ['Ash Hound','ember',2,3,2,'none','Swift paws, hotter bite'],
  ['Magma Golem','ember',5,5,7,'shield','Shield +3 when played'],
  ['Pyre Phoenix','ember',6,6,5,'burn','Burn: 3 dmg to rival hero'],
  ['Spark Duelist','ember',3,4,3,'blast','Blast: 2 dmg to a foe'],
  ['Coalback Boar','ember',3,3,5,'none','Armoured in living coal'],
  ['Flame Oracle','ember',4,3,4,'draw','Draw 1 card'],
  ['Ember Titan','ember',8,9,9,'burn','Burn: 4 dmg to rival hero'],
  ['Tide Sprite','tide',1,1,2,'draw','Draw 1 card'],
  ['Reef Guardian','tide',3,2,6,'shield','Shield +4 when played'],
  ['Storm Eel','tide',4,5,3,'stun','Stun a foe for a turn'],
  ['Pearl Leviathan','tide',7,7,8,'draw','Draw 2 cards'],
  ['Mist Archer','tide',2,3,2,'blast','Blast: 1 dmg to a foe'],
  ['Coral Knight','tide',4,4,5,'shield','Shield +2 when played'],
  ['Abyss Singer','tide',5,4,6,'stun','Stun a foe for a turn'],
  ['Wave Caller','tide',3,2,4,'summon','Summon a 2/2 Tide Sprite'],
  ['Thorn Cub','thorn',1,2,2,'none','Small teeth, big courage'],
  ['Briar Stag','thorn',4,4,6,'heal','Heal your hero 3'],
  ['Moss Giant','thorn',6,5,10,'heal','Heal your hero 4'],
  ['Venom Viper','thorn',2,3,1,'blast','Blast: 2 dmg to a foe'],
  ['Elder Treant','thorn',7,6,11,'shield','Shield +5 when played'],
  ['Petal Witch','thorn',3,3,3,'draw','Draw 1 card'],
  ['Root Warden','thorn',5,3,8,'heal','Heal your hero 3'],
  ['Thorn Queen','thorn',8,8,8,'summon','Summon two 2/2 Thorn Cubs'],
  ['Void Wisp','void',1,2,1,'stun','Stun a foe for a turn'],
  ['Star Reaper','void',5,6,4,'blast','Blast: 3 dmg to a foe'],
  ['Umbral Knight','void',4,4,5,'shield','Shield +3 when played'],
  ['Eclipse Dragon','void',9,10,10,'burn','Burn: 5 dmg to rival hero'],
  ['Moon Assassin','void',3,5,2,'none','Strikes from the dark side'],
  ['Gravity Sage','void',4,2,5,'draw','Draw 2 cards'],
  ['Nightmare Steed','void',5,5,5,'stun','Stun a foe for a turn'],
  ['Void Herald','void',6,5,7,'summon','Summon a 3/3 Void Wisp'],
  ['Coin Golem','gild',3,3,4,'shield','Shield +3 when played'],
  ['Gilded Griffin','gild',5,5,6,'draw','Draw 1 card'],
  ['Vault Dragon','gild',8,8,9,'shield','Shield +6 when played'],
  ['Lantern Thief','gild',2,2,3,'draw','Draw 1 card, steal the light']
];
const RELIC_DEFS = [
  ['Ember Flask','Q',3,'Deal 3 dmg to rival hero'],
  ['Iron Sigil','W',2,'Gain +5 shield'],
  ['Oracle Lens','E',1,'Draw 2 cards'],
  ['Phoenix Feather','Q',0,'Revive hero at 8 life'],
  ['Tide Pearl','W',0,'Refill 2 mana'],
  ['Thorn Crown','E',0,'Heal hero 6'],
  ['Void Mirror','Q',0,'Copy a foe creature'],
  ['Gild Key','W',0,'Gain 40 gold'],
  ['Storm Bell','E',0,'Stun all foes'],
  ['Ashen Banner','Q',0,'All allies +1 attack'],
  ['Moon Dial','W',0,'Take an extra turn'],
  ['Dragon Tooth','E',0,'Deal 5 dmg to a foe']
];
const RIVALS = [
  { name: 'Mira the Spark', title: 'Cinder Alley Champion', life: 24, faction: 'ember', hue: '#ff8a3d', skin: '#f2b98a', hair: '#8a2a10', style: 'Aggressive burn deck', power: 'Kindle: +1 burn each turn', agg: 0.85, medal: 'Bronze Ember' },
  { name: 'Captain Brine', title: 'Tide Corsair of Port Sable', life: 28, faction: 'tide', hue: '#2fb7d8', skin: '#c98a5e', hair: '#123a4a', style: 'Draw-and-shield control', power: 'High Tide: draws extra card', agg: 0.55, medal: 'Silver Pearl' },
  { name: 'Old Mother Briar', title: 'Warden of the Thornwood', life: 32, faction: 'thorn', hue: '#62c94e', skin: '#e8c39a', hair: '#d8d8c8', style: 'Heal wall, giant finishers', power: 'Regrowth: heals 2 each turn', agg: 0.45, medal: 'Verdant Crown' },
  { name: 'The Gilded Broker', title: 'Vault-Keeper of Coinspire', life: 36, faction: 'gild', hue: '#f2c53d', skin: '#d8a878', hair: '#3a2a10', style: 'Shield stack, gold engines', power: 'Compound: +2 shield each turn', agg: 0.6, medal: 'Gilded Key' },
  { name: 'Vael, Eclipse Sovereign', title: 'Final Rival — Throne of Night', life: 44, faction: 'void', hue: '#b06ee8', skin: '#cbb8e8', hair: '#1a0a2e', style: 'Stun locks, eclipse dragon', power: 'Eclipse: stuns an ally each turn', agg: 0.75, medal: 'Eclipse Throne' }
];
const OBJECTIVES = [
  'Reduce Mira to 0 life before her burn race ends you',
  'Break Captain Brine\u2019s shield wall and sink his fleet',
  'Outlast Mother Briar\u2019s regrowth — burst, don\u2019t chip',
  'Crack the Broker\u2019s vault: strip shield, then strike',
  'FINAL: dethrone Vael before the eclipse locks your board'
];
function makeCard(defIndex, uid) {
  const d = CARD_DEFS[defIndex % CARD_DEFS.length];
  return { uid: uid, def: defIndex % CARD_DEFS.length, name: d[0], faction: d[1], cost: d[2],
    atk: d[3], hp: d[4], maxHp: d[4], effect: d[5], text: d[6],
    shield: 0, stunned: false, burn: 0, sick: true, born: 0 };
}
