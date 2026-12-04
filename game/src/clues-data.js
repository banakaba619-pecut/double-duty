// DOUBLE DUTY — 40 clue pairs (10 per level, levels 1-4 in order).
// One round = one pair: two clues, one word. Each pair has two genuinely
// different senses of the answer, shown on the feedback screen.

export const CLUES = [
  // ---- Level 1 — Everyday ----
  { level: 1, answer: "BAT", clueA: "A flying mammal", clueB: "Sports equipment you swing", senseA: "a nocturnal flying mammal", senseB: "a wooden club used in baseball" },
  { level: 1, answer: "BARK", clueA: "Sound a dog makes", clueB: "Tree's outer covering", senseA: "the sound a dog makes", senseB: "the outer layer of a tree" },
  { level: 1, answer: "NAIL", clueA: "You hammer it into wood", clueB: "Tip of your finger", senseA: "a small metal pin", senseB: "the hard cover of a fingertip" },
  { level: 1, answer: "SEAL", clueA: "Ocean mammal with flippers", clueB: "Wax stamp closing a letter", senseA: "a sea mammal with flippers", senseB: "a stamp that closes something" },
  { level: 1, answer: "FAN", clueA: "You wave it to cool down", clueB: "A devoted supporter", senseA: "a device that moves air", senseB: "an enthusiastic admirer" },
  { level: 1, answer: "KEY", clueA: "Opens a locked door", clueB: "One of a piano's black or white", senseA: "a device that opens locks", senseB: "a lever pressed to play notes" },
  { level: 1, answer: "WATCH", clueA: "A clock you wear", clueB: "Look at carefully", senseA: "a small clock worn on the wrist", senseB: "to observe with attention" },
  { level: 1, answer: "SPRING", clueA: "Season after winter", clueB: "Coil that bounces back", senseA: "the season after winter", senseB: "a coiled piece of metal" },
  { level: 1, answer: "RULER", clueA: "Leader of a country", clueB: "Straight edge for measuring", senseA: "a person who governs", senseB: "a strip used to measure length" },
  { level: 1, answer: "MATCH", clueA: "A sports contest", clueB: "Strike it to make fire", senseA: "a sporting contest", senseB: "a small stick that lights" },
  // ---- Level 2 — Common ----
  { level: 2, answer: "MINE", clueA: "A pit that yields coal", clueB: "Something that belongs to me", senseA: "a place where ore is dug", senseB: "belonging to me" },
  { level: 2, answer: "RING", clueA: "Jewellery worn on a finger", clueB: "Sound of a telephone", senseA: "a circular band for a finger", senseB: "the sound of a bell" },
  { level: 2, answer: "DATE", clueA: "A day on the calendar", clueB: "A sweet dried fruit", senseA: "a day of the month", senseB: "a sweet oval fruit" },
  { level: 2, answer: "BOWL", clueA: "A dish for soup", clueB: "Throw a ball in cricket", senseA: "a round dish for food", senseB: "to deliver a ball in cricket" },
  { level: 2, answer: "WAVE", clueA: "A swell in the sea", clueB: "Move your hand in greeting", senseA: "a moving ridge of water", senseB: "to move a hand in greeting" },
  { level: 2, answer: "BILL", clueA: "A duck's beak", clueB: "Paper money you pay with", senseA: "a bird's beak", senseB: "a banknote" },
  { level: 2, answer: "PEN", clueA: "It writes in ink", clueB: "Enclosure for animals", senseA: "a tool for writing in ink", senseB: "a small enclosure for animals" },
  { level: 2, answer: "COACH", clueA: "A bus for long trips", clueB: "Sports team's trainer", senseA: "a long-distance bus", senseB: "a person who trains athletes" },
  { level: 2, answer: "PLOT", clueA: "A secret plan", clueB: "A small piece of land", senseA: "a secret plan", senseB: "a small area of land" },
  { level: 2, answer: "SQUARE", clueA: "A shape with four equal sides", clueB: "An open place in a town", senseA: "a shape with four equal sides", senseB: "an open area in a town" },
  // ---- Level 3 — Tricky ----
  { level: 3, answer: "CRANE", clueA: "A tall bird with long legs", clueB: "Machine that lifts heavy loads", senseA: "a tall wading bird", senseB: "a machine for lifting loads" },
  { level: 3, answer: "PUPIL", clueA: "The black centre of your eye", clueB: "A child at school", senseA: "the opening in the eye", senseB: "a schoolchild" },
  { level: 3, answer: "TENDER", clueA: "Kind and gentle", clueB: "To offer a bid", senseA: "gentle and caring", senseB: "to make a formal offer" },
  { level: 3, answer: "GRAVE", clueA: "A burial place", clueB: "Serious and solemn", senseA: "a place where the dead are buried", senseB: "serious and solemn" },
  { level: 3, answer: "NOVEL", clueA: "A long fictional book", clueB: "New and unusual", senseA: "a long work of fiction", senseB: "new and unusual" },
  { level: 3, answer: "BRIDGE", clueA: "Structure crossing a river", clueB: "Card game for four", senseA: "a structure over a river", senseB: "a card game for four players" },
  { level: 3, answer: "LEAF", clueA: "Green part of a plant", clueB: "To flip through pages", senseA: "a green part of a plant", senseB: "to turn pages quickly" },
  { level: 3, answer: "BANK", clueA: "Place that keeps money", clueB: "Edge of a river", senseA: "an institution that keeps money", senseB: "the side of a river" },
  { level: 3, answer: "LETTER", clueA: "A symbol in the alphabet", clueB: "A message sent by post", senseA: "a symbol of the alphabet", senseB: "a written message sent by post" },
  { level: 3, answer: "TIE", clueA: "A knot you wear round your neck", clueB: "A game with no winner", senseA: "a necktie", senseB: "a draw in a game" },
  // ---- Level 4 — Rare ----
  { level: 4, answer: "MINT", clueA: "A small green sweet", clueB: "Place where coins are made", senseA: "a small flavoured sweet", senseB: "a factory that makes coins" },
  { level: 4, answer: "STALK", clueA: "To follow someone secretly", clueB: "A plant's main stem", senseA: "to follow someone secretly", senseB: "the main stem of a plant" },
  { level: 4, answer: "FLUKE", clueA: "A lucky accident", clueB: "A whale's tail fin", senseA: "a lucky chance", senseB: "the tail of a whale" },
  { level: 4, answer: "POUND", clueA: "A unit of weight", clueB: "To hit hard repeatedly", senseA: "a unit of weight", senseB: "to strike repeatedly" },
  { level: 4, answer: "QUARRY", clueA: "A pit where stone is dug", clueB: "An animal being hunted", senseA: "a place where stone is cut", senseB: "an animal pursued by a hunter" },
  { level: 4, answer: "BASS", clueA: "A low musical voice", clueB: "A freshwater fish", senseA: "the lowest singing voice", senseB: "a freshwater fish" },
  { level: 4, answer: "SOLE", clueA: "The bottom of your shoe", clueB: "A flat fish", senseA: "the underside of a shoe", senseB: "a flat sea fish" },
  { level: 4, answer: "LIME", clueA: "A green citrus fruit", clueB: "White powder for cement", senseA: "a green citrus fruit", senseB: "a white powder used in cement" },
  { level: 4, answer: "CHIP", clueA: "A thin fried potato slice", clueB: "A tiny part of a computer", senseA: "a thin slice of fried potato", senseB: "a small electronic circuit" },
  { level: 4, answer: "SPIRIT", clueA: "A ghost", clueB: "Strong alcoholic drink", senseA: "a ghost", senseB: "a strong alcoholic drink" },
];
