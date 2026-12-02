// GENERATED from w1_bakery_v4.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_bakery_v4",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "mon",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ],
      [
       "free",
       "present",
       "grin"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "nana",
     "at": [
      -24.4,
      3.1
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "kid1",
     "at": [
      -23.8,
      3.4
     ],
     "seq": [
      [
       0,
       "bounce",
       "happy"
      ]
     ],
     "gaze": "pops"
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    }
   ]
  },
  {
   "name": "setup",
   "place": "mon",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "think",
       "neutral"
      ],
      [
       "throws",
       "shrug",
       "smug"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "nana",
     "at": [
      -24.4,
      3.1
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "kid1",
     "at": [
      -23.8,
      3.4
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "pops"
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    },
    {
     "kind": "card",
     "at": [
      -29.6,
      0,
      2.9
     ],
     "text": "$4|ONE LOAF",
     "from": "costs",
     "col": "#2a2230",
     "ry": 0.25
    },
    {
     "kind": "card",
     "at": [
      -30.6,
      0,
      2.9
     ],
     "text": "200|LOAVES A DAY",
     "from": "bakes",
     "col": "#2a2230",
     "ry": 0.25
    },
    {
     "kind": "card",
     "at": [
      -28.6,
      0,
      2.9
     ],
     "text": "-$800|EVERY MONDAY",
     "from": "throws",
     "col": "#c8323a",
     "ry": 0.25
    }
   ]
  },
  {
   "name": "mock",
   "place": "mon",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "nana",
     "at": [
      -24.4,
      3.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "kid1",
     "at": [
      -23.8,
      3.4
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "cross",
       "smug"
      ],
      [
       "laughs",
       "point",
       "grin"
      ],
      [
       "charity",
       "cross",
       "smug"
      ]
     ],
     "gaze": "pops"
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    }
   ]
  },
  {
   "name": "calm",
   "place": "mon",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "hands",
       "present",
       "happy"
      ],
      [
       "Tuesday",
       "idle",
       "smug"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "nana",
     "at": [
      -24.4,
      3.1
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "kid1",
     "at": [
      -23.8,
      3.4
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "man1",
     "seq": [
      [
       0,
       "walk",
       "smug"
      ],
      [
       "hands",
       "idle",
       "surprised"
      ],
      [
       "Tuesday",
       "shrug",
       "tired"
      ]
     ],
     "gaze": "pops",
     "path": [
      [
       0,
       -15.6,
       1.7
      ],
      [
       "just",
       -23.0,
       1.6
      ],
      [
       "hands",
       -25.7,
       2.95
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    },
    {
     "kind": "loaf",
     "at": [
      -26.4,
      0.78,
      2.35
     ]
    }
   ]
  },
  {
   "name": "w1",
   "place": "weeks1",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "woman",
     "at": [
      -25.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngman",
     "at": [
      -24.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "grandma",
     "at": [
      -23.5,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "cross",
       "smug"
      ]
     ],
     "gaze": "pops"
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    },
    {
     "kind": "card",
     "at": [
      -29.6,
      0,
      2.9
     ],
     "text": "WEEK 1",
     "col": "#2f8a8a",
     "ry": 0.25
    }
   ]
  },
  {
   "name": "w2",
   "place": "weeks2",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "woman",
     "at": [
      -25.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngman",
     "at": [
      -24.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "grandma",
     "at": [
      -23.5,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper",
     "at": [
      -22.55,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "nurse",
     "at": [
      -21.6,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teacher",
     "at": [
      -20.65,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngwoman",
     "at": [
      -19.7,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mechanic",
     "at": [
      -18.75,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper2",
     "at": [
      -17.8,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "paperboy",
     "at": [
      -16.85,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mum",
     "at": [
      -15.9,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "dad",
     "at": [
      -14.95,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "nana",
     "at": [
      -14.0,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teen1",
     "at": [
      -13.05,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "theo",
     "at": [
      -12.1,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "you",
     "at": [
      -11.15,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mira",
     "at": [
      -10.2,
      2.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "jax",
     "at": [
      -9.25,
      2.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teen2",
     "at": [
      -8.3,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "woman1",
     "at": [
      -7.35,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "man",
     "at": [
      -6.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "woman",
     "at": [
      -5.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ]
     ],
     "gaze": [
      -5,
      1.2,
      3
     ]
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    },
    {
     "kind": "card",
     "at": [
      -29.6,
      0,
      2.9
     ],
     "text": "WEEK 2",
     "col": "#2f8a8a",
     "ry": 0.25
    }
   ]
  },
  {
   "name": "w3",
   "place": "weeks3",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "bounce",
       "grin"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "woman",
     "at": [
      -25.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngman",
     "at": [
      -24.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "grandma",
     "at": [
      -23.5,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper",
     "at": [
      -22.55,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "nurse",
     "at": [
      -21.6,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teacher",
     "at": [
      -20.65,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngwoman",
     "at": [
      -19.7,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mechanic",
     "at": [
      -18.75,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper2",
     "at": [
      -17.8,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "paperboy",
     "at": [
      -16.85,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mum",
     "at": [
      -15.9,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "dad",
     "at": [
      -14.95,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "nana",
     "at": [
      -14.0,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teen1",
     "at": [
      -13.05,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "theo",
     "at": [
      -12.1,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "you",
     "at": [
      -11.15,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mira",
     "at": [
      -10.2,
      2.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "jax",
     "at": [
      -9.25,
      2.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teen2",
     "at": [
      -8.3,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "woman1",
     "at": [
      -7.35,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "man",
     "at": [
      -6.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "woman",
     "at": [
      -5.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "kid",
     "at": [
      -24.6,
      3.3
     ],
     "seq": [
      [
       0,
       "bounce",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "kid1",
     "at": [
      -24.0,
      3.5
     ],
     "seq": [
      [
       0,
       "bounce",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "slump",
       "worried"
      ]
     ],
     "gaze": [
      -5,
      1.2,
      3
     ]
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "FREE BREAD|EVERY MONDAY",
     "ry": -0.35
    },
    {
     "kind": "card",
     "at": [
      -29.6,
      0,
      2.9
     ],
     "text": "WEEK 3",
     "col": "#2f8a8a",
     "ry": 0.25
    }
   ]
  },
  {
   "name": "yousee",
   "place": "tue",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ],
      [
       "pays",
       "proud",
       "proud"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "you",
     "at": [
      -25.7,
      2.8
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "cardboard",
       "idle",
       "sad"
      ],
      [
       "Tuesday",
       "idle",
       "happy"
      ],
      [
       "pays",
       "present",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "woman",
     "at": [
      -24.3,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngman",
     "at": [
      -23.35,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "grandma",
     "at": [
      -22.4,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper",
     "at": [
      -21.45,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "nurse",
     "at": [
      -20.5,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "teacher",
     "at": [
      -19.55,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "youngwoman",
     "at": [
      -18.6,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "mechanic",
     "at": [
      -17.65,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "shopper2",
     "at": [
      -16.7,
      2.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "paperboy",
     "at": [
      -15.75,
      2.85
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -27.0,
      1.2,
      2.3
     ]
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "idle",
       "worried"
      ]
     ],
     "gaze": "pops"
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "loaves",
     "at": [
      -27.35,
      0.78,
      2.3
     ],
     "n": 9
    },
    {
     "kind": "loaves",
     "at": [
      -26.55,
      0.78,
      2.3
     ],
     "n": 6,
     "s": 0.7
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "TUESDAY|$4 A LOAF",
     "ry": -0.35
    },
    {
     "kind": "bag",
     "at": [
      -29.2,
      0.78,
      2.4
     ],
     "text": "SUPERMART|WHITE",
     "from": "supermarket"
    },
    {
     "kind": "table",
     "at": [
      -29.2,
      0,
      2.4
     ]
    },
    {
     "kind": "card",
     "at": [
      -30.4,
      0,
      2.9
     ],
     "text": "TASTES LIKE|CARDBOARD",
     "from": "cardboard",
     "col": "#8a5a3a",
     "ry": 0.25
    }
   ]
  },
  {
   "name": "payoff",
   "place": "later",
   "people": [
    {
     "who": "pops",
     "at": [
      -27.0,
      1.55
     ],
     "seq": [
      [
       0,
       "proud",
       "proud"
      ],
      [
       "noon",
       "shrug",
       "grin"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "man1",
     "at": [
      -15.6,
      1.7
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "socks",
       "present",
       "grin"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "kid1",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "socks",
       "bounce",
       "happy"
      ]
     ],
     "gaze": "man1",
     "path": [
      [
       0,
       -19.0,
       3.4
      ],
      [
       "socks",
       -17.3,
       2.6
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "table",
     "at": [
      -27.0,
      0,
      2.3
     ]
    },
    {
     "kind": "board",
     "at": [
      -23.2,
      0,
      3.0
     ],
     "text": "SOLD OUT|BACK TOMORROW",
     "ry": -0.35,
     "col": "#5a1e24"
    },
    {
     "kind": "crate",
     "at": [
      -29.9,
      0,
      1.2
     ]
    },
    {
     "kind": "crate",
     "at": [
      -29.9,
      0.42,
      1.2
     ]
    },
    {
     "kind": "crate",
     "at": [
      -29.9,
      0.84,
      1.2
     ]
    },
    {
     "kind": "crate",
     "at": [
      -29.0,
      0,
      1.2
     ]
    },
    {
     "kind": "crate",
     "at": [
      -29.0,
      0.42,
      1.2
     ]
    },
    {
     "kind": "card",
     "at": [
      -30.3,
      0,
      2.9
     ],
     "text": "600|LOAVES A DAY",
     "from": "six",
     "col": "#2f8a8a",
     "ry": 0.25
    },
    {
     "kind": "clock",
     "at": [
      -22.5,
      0,
      3.2
     ],
     "text": "12:00"
    },
    {
     "kind": "socks",
     "at": [
      -16.0,
      0,
      2.2
     ],
     "text": "FREE SOCKS|MONDAYS"
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "pos:-23.2,0.6,3.0,0.6"
   ],
   "size": "MS",
   "az": 25,
   "el": 10,
   "fov": 58
  },
  {
   "shot": "hook",
   "subj": [
    "pops"
   ],
   "size": "MS",
   "az": 0,
   "el": 20,
   "fov": 54,
   "at": "baker"
  },
  {
   "shot": "hook",
   "subj": [
    "pos:-27.0,0.95,2.3,0.7"
   ],
   "size": "MS",
   "az": 0,
   "el": 32,
   "fov": 50,
   "at": "single",
   "dur": 0.8
  },
  {
   "shot": "hook",
   "subj": [
    "pops",
    "nana",
    "kid1"
   ],
   "size": "FS",
   "az": -10,
   "el": 22,
   "fov": 64,
   "at": "free",
   "dur": 0.8
  },
  {
   "shot": "setup",
   "subj": [
    "pos:-29.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48,
   "at": "costs",
   "dur": 0.7
  },
  {
   "shot": "setup",
   "subj": [
    "pos:-30.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48,
   "at": "bakes",
   "dur": 0.7
  },
  {
   "shot": "setup",
   "subj": [
    "pos:-28.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 46,
   "at": "throws",
   "dur": 0.7
  },
  {
   "shot": "setup",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 90,
   "el": 28,
   "fov": 60,
   "at": "dollars#2",
   "dur": 0.7
  },
  {
   "shot": "mock",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 0,
   "el": 14,
   "fov": 56
  },
  {
   "shot": "mock",
   "subj": [
    "man1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 6,
   "fov": 48,
   "at": "laughs"
  },
  {
   "shot": "mock",
   "subj": [
    "man1"
   ],
   "size": "MCU",
   "az": -25,
   "el": 8,
   "fov": 50,
   "at": "charity",
   "dur": 0.5
  },
  {
   "shot": "calm",
   "subj": [
    "pops",
    "man1"
   ],
   "size": "MS",
   "az": 110,
   "el": 32,
   "fov": 70,
   "at": "baker"
  },
  {
   "shot": "calm",
   "subj": [
    "pos:-26.4,0.9,2.35,0.35"
   ],
   "size": "MS",
   "az": 0,
   "el": 25,
   "fov": 54,
   "at": "warm",
   "dur": 0.7
  },
  {
   "shot": "calm",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 20,
   "fov": 48,
   "at": "Tuesday"
  },
  {
   "shot": "w1",
   "subj": [
    "pos:-29.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48
  },
  {
   "shot": "w1",
   "subj": [
    "woman",
    "youngman"
   ],
   "size": "MS",
   "az": 0,
   "el": 12,
   "fov": 56,
   "at": "few"
  },
  {
   "shot": "w2",
   "subj": [
    "pos:-29.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48
  },
  {
   "shot": "w2",
   "subj": [
    "pos:-15.0,0.8,2.7,10.5"
   ],
   "size": "WS",
   "az": 0,
   "el": 55,
   "fov": 62,
   "at": "line",
   "dur": 1.2
  },
  {
   "shot": "w2",
   "subj": [
    "pos:-3.5,1.0,3.4,2.2"
   ],
   "size": "MS",
   "az": 10,
   "el": 20,
   "fov": 58,
   "at": "stop",
   "dur": 0.9
  },
  {
   "shot": "w3",
   "subj": [
    "pos:-29.6,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48
  },
  {
   "shot": "w3",
   "subj": [
    "youngman",
    "grandma",
    "shopper"
   ],
   "size": "FS",
   "az": 15,
   "el": 18,
   "fov": 58,
   "at": "friends",
   "dur": 0.9
  },
  {
   "shot": "w3",
   "subj": [
    "kid",
    "kid1"
   ],
   "size": "FS",
   "az": 0,
   "el": 16,
   "fov": 58,
   "at": "kids",
   "dur": 0.9
  },
  {
   "shot": "yousee",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 30,
   "el": 4,
   "fov": 46
  },
  {
   "shot": "yousee",
   "subj": [
    "pos:-27.0,0.95,2.3,0.7"
   ],
   "size": "MS",
   "az": 0,
   "el": 32,
   "fov": 50,
   "at": "good",
   "dur": 0.7
  },
  {
   "shot": "yousee",
   "subj": [
    "pos:-29.2,0.92,2.4,0.3"
   ],
   "size": "MS",
   "az": 0,
   "el": 20,
   "fov": 44,
   "at": "supermarket",
   "dur": 0.7
  },
  {
   "shot": "yousee",
   "subj": [
    "pos:-30.4,1.05,2.9,0.5"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 48,
   "at": "cardboard",
   "dur": 0.7
  },
  {
   "shot": "yousee",
   "subj": [
    "pos:-23.2,0.6,3.0,0.6"
   ],
   "size": "MS",
   "az": -20,
   "el": 6,
   "fov": 50,
   "at": "Tuesday",
   "dur": 0.7
  },
  {
   "shot": "yousee",
   "subj": [
    "pops",
    "you"
   ],
   "size": "MS",
   "az": 30,
   "el": 30,
   "fov": 60,
   "at": "pays",
   "dur": 0.8
  },
  {
   "shot": "payoff",
   "subj": [
    "pos:-30.0,0.9,1.6,1.0"
   ],
   "size": "MS",
   "az": 10,
   "el": 8,
   "fov": 52
  },
  {
   "shot": "payoff",
   "subj": [
    "pos:-22.9,1.3,3.1,1.2"
   ],
   "size": "MS",
   "az": -10,
   "el": 8,
   "fov": 56,
   "at": "noon",
   "dur": 0.8
  },
  {
   "shot": "payoff",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 52,
   "at": "laundry",
   "dur": 0.8
  },
  {
   "shot": "payoff",
   "subj": [
    "pos:-16.0,0.3,2.2,0.45"
   ],
   "size": "MS",
   "az": 0,
   "el": 22,
   "fov": 46,
   "at": "socks",
   "dur": 0.6
  },
  {
   "shot": "payoff",
   "subj": [
    "man1",
    "kid1"
   ],
   "size": "MS",
   "az": 0,
   "el": 6,
   "fov": 54,
   "at": "Monday",
   "dur": 0.8
  }
 ],
 "emph": [
  "free",
  "eight",
  "charity",
  "Tuesday",
  "cardboard",
  "socks"
 ],
 "waivers": [
  {
   "key": "mona11~",
   "kind": "CAMIN",
   "why": "one travel frame (f602) grazes the sandwich board edge while the camera flies laundry -> baker"
  },
  {
   "key": "mona9",
   "kind": "CROP",
   "why": "one frame (f590): the laundry guy points and his cheek touches the frame edge"
  }
 ],
 "beats": {
  "maxHold": 3.2,
  "lastHold": 5.0,
  "minProps": 0.3
 }
};
