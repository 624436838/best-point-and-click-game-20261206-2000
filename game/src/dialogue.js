// All the words in Mothlight: Wren's lines, and what Brine the cat says back.
// The cat remembers: his answers change with what the player has already done, so
// talking to him twice is never the same line twice.
export const INTRO_LINE = {
  speaker: 'Wren',
  text: 'The lamp is dark, the storm is here, and the Marigold is coming in. I have to relight it — tonight.',
};

export const LAMP_LINES = {
  dark: { speaker: 'Wren', text: 'Dark and cold. A lamp needs oil first — and then a spark.' },
  needSpark: { speaker: 'Wren', text: 'The oil is in. Now it needs a spark. Where are the keeper\'s matches?' },
  needOil: { speaker: 'Wren', text: 'A spark won\'t catch in a dry lamp. It needs oil first.' },
  lit: { speaker: 'Wren', text: 'It burns! The beam is sweeping the sea — the Marigold will see it.' },
  alreadyLit: { speaker: 'Wren', text: 'The lamp burns bright and steady. Keep it that way.' },
};

export const PICKUP_LINES = {
  oil: { speaker: 'Wren', text: 'The oil can — heavy, and it sloshes. Whale oil, from the keeper\'s own store.' },
  matches: { speaker: 'Wren', text: 'The matchbox. Dry as bone, every one of them. One good strike is all I need.' },
  oilGone: { speaker: 'Wren', text: 'The shelf is bare now. The oil is in my pack.' },
  matchesGone: { speaker: 'Wren', text: 'Only an empty drawer now. The matches are in my pack.' },
};

export const WINDOW_LINES = {
  first: { speaker: 'Wren', text: 'Rain hammering the glass. There — the Marigold, running before the storm, straight for the rocks.' },
  later: { speaker: 'Wren', text: 'The ship is closer now. No time to stand and watch the weather.' },
  lit: { speaker: 'Wren', text: 'Through the rain I can see her turn — she saw the light! She\'s steering for the safe channel.' },
};

export const WRONG_USE_LINES = {
  matchesOnCat: { speaker: 'Brine', text: 'Mrrp! (Translation: not on the cat. The cat is not a lamp.)' },
  oilOnCat: { speaker: 'Brine', text: 'Mrrp. (Translation: I am not a lamp either. And I am watching you.)' },
  matchesOnWindow: { speaker: 'Wren', text: 'The storm doesn\'t need a match. The lamp does.' },
  oilOnWindow: { speaker: 'Wren', text: 'Pouring oil on the window won\'t light the sea.' },
  itemOnItem: { speaker: 'Wren', text: 'Those two don\'t belong together. The lamp is what needs them.' },
};

/** Brine's answer, chosen by what the player has already done. */
export function catLine(flags) {
  if (flags.lampLit) {
    return { speaker: 'Brine', text: 'Purrrr. (Translation: the light is back, little keeper. You did it.)' };
  }
  if (flags.lampOiled && flags.hasMatches) {
    return { speaker: 'Brine', text: 'Mrrp! (Translation: oil in, matches in hand — light it! Light it now!)' };
  }
  if (flags.lampOiled) {
    return { speaker: 'Brine', text: 'Mrrp. (Translation: the lamp is oiled. Now you need a spark — the keeper\'s matches, on the desk.)' };
  }
  if (flags.hasOil && flags.hasMatches) {
    return { speaker: 'Brine', text: 'Mrrp! (Translation: you have both! Pour the oil, then strike a match at the lamp!)' };
  }
  if (flags.hasOil) {
    return { speaker: 'Brine', text: 'Mrrp. (Translation: good, the oil. Now the matches — the keeper keeps them on the desk.)' };
  }
  if (flags.hasMatches) {
    return { speaker: 'Brine', text: 'Mrrp. (Translation: a spark is no good in a dry lamp. The oil can is on the shelf, by the door.)' };
  }
  if (flags.metCat) {
    return { speaker: 'Brine', text: 'Mrrp. (Translation: still dark, still a ship coming. Oil first, then a spark. I\'ll be here.)' };
  }
  return { speaker: 'Brine', text: 'Mrrp. (Translation: the lamp is dark, and the ship is coming. It needs oil — and then a spark.)' };
}

export const WIN_LINE = {
  speaker: 'Wren',
  text: 'The Marigold is turning for the safe channel. Mothlight burns again — and so do I, a little.',
};

export const HINT_LINE = {
  speaker: 'Brine',
  text: 'Mrrp. (Translation: oil from the shelf, matches from the desk, then the lamp. In that order.)',
};
