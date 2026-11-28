// GENERATED from d03c_compliment_flowers.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d03c_compliment_flowers",
 "world": "city",
 "shots": [
  {
   "name": "hook",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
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
     "who": "man1",
     "at": [
      3.4,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "woman1",
     "at": [
      0.3,
      6.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "kid1",
     "at": [
      2.9,
      7.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mira"
    }
   ]
  },
  {
   "name": "demo",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "talk",
       "happy"
      ],
      [
       "Flower#3+0.3",
       "present",
       "happy"
      ]
     ],
     "talk": [
      0,
      "Flower#3"
     ]
    },
    {
     "who": "man1",
     "at": [
      3.4,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Flower",
       "idle",
       "happy"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "woman1",
     "at": [
      0.3,
      6.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Flower#2",
       "idle",
       "happy"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "kid1",
     "at": [
      2.9,
      7.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Flower#3",
       "bounce",
       "grin"
      ]
     ],
     "gaze": "mira"
    }
   ],
   "props": [
    {
     "kind": "flower",
     "at": [
      3.62,
      0.22,
      6.62
     ],
     "from": "Flower"
    },
    {
     "kind": "flower",
     "at": [
      0.52,
      0.22,
      6.22
     ],
     "from": "Flower#2"
    },
    {
     "kind": "flower",
     "at": [
      3.12,
      0.22,
      7.32
     ],
     "from": "Flower#3"
    }
   ]
  },
  {
   "name": "empty",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "empty",
       "slump",
       "sad"
      ]
     ]
    },
    {
     "who": "man1",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ]
     ],
     "path": [
      [
       0,
       3.4,
       6.5
      ],
      [
       "back",
       8.5,
       6.9
      ]
     ],
     "pace": 1.6
    },
    {
     "who": "woman1",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ]
     ],
     "path": [
      [
       0.3,
       0.3,
       6.1
      ],
      [
       "back",
       -5.5,
       6.6
      ]
     ],
     "pace": 1.6
    },
    {
     "who": "kid1",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ]
     ],
     "path": [
      [
       0.6,
       2.9,
       7.2
      ],
      [
       "back",
       8.0,
       7.6
      ]
     ],
     "pace": 1.8
    }
   ],
   "props": [
    {
     "kind": "flower",
     "path": [
      [
       0,
       3.62,
       0.22,
       6.62
      ],
      [
       "back",
       8.72,
       0.22,
       7.02
      ]
     ]
    },
    {
     "kind": "flower",
     "path": [
      [
       0.3,
       0.52,
       0.22,
       6.22
      ],
      [
       "back",
       -5.28,
       0.22,
       6.72
      ]
     ]
    }
   ]
  },
  {
   "name": "notice",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "slump",
       "sad"
      ]
     ]
    },
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "realise",
       "think",
       "worried"
      ]
     ],
     "gaze": "mira",
     "path": [
      [
       0,
       -1.2,
       6.7
      ],
      [
       "notice",
       0.9,
       6.4
      ]
     ]
    }
   ]
  },
  {
   "name": "say",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      0.9,
      6.4
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Mira",
       "talk",
       "happy"
      ]
     ],
     "gaze": "mira",
     "talk": [
      "Mira",
      "end"
     ]
    },
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "slump",
       "sad"
      ],
      [
       "Mira",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "you"
    }
   ]
  },
  {
   "name": "flower",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "grows",
       "present",
       "happy"
      ],
      [
       "first",
       "idle",
       "closed"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.4
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "mira"
    }
   ],
   "props": [
    {
     "kind": "flower",
     "path": [
      [
       "grows",
       2.22,
       0.0,
       6.32
      ],
      [
       "grows+1.2",
       2.22,
       0.22,
       6.32
      ]
     ],
     "from": "grows"
    }
   ]
  },
  {
   "name": "end",
   "place": "overlook",
   "people": [
    {
     "who": "mira",
     "at": [
      2.0,
      6.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.4
     ],
     "seq": [
      [
       0,
       "proud",
       "happy"
      ]
     ],
     "gaze": "cam"
    }
   ],
   "props": [
    {
     "kind": "flower",
     "at": [
      2.22,
      0.22,
      6.32
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "mira",
    "man1",
    "woman1",
    "kid1"
   ],
   "size": "FS",
   "az": 4,
   "el": 6,
   "fov": 56,
   "push": 1.04
  },
  {
   "shot": "hook",
   "subj": [
    "mira"
   ],
   "size": "MS",
   "az": 6,
   "el": 4,
   "fov": 44,
   "at": "Mira",
   "move": "dolly"
  },
  {
   "shot": "demo",
   "subj": [
    "mira",
    "man1"
   ],
   "size": "MS",
   "az": 20,
   "el": 4,
   "fov": 46,
   "move": "arc"
  },
  {
   "shot": "demo",
   "subj": [
    "mira",
    "woman1"
   ],
   "size": "MS",
   "az": -20,
   "el": 4,
   "fov": 48,
   "at": "Flower#2",
   "move": "arc"
  },
  {
   "shot": "demo",
   "subj": [
    "kid1",
    "mira"
   ],
   "size": "MS",
   "az": 10,
   "el": 4,
   "fov": 46,
   "at": "Flower#3",
   "move": "arc"
  },
  {
   "shot": "empty",
   "subj": [
    "mira"
   ],
   "size": "MS",
   "az": 0,
   "el": 3,
   "fov": 42,
   "move": "pullpush"
  },
  {
   "shot": "empty",
   "subj": [
    "mira"
   ],
   "size": "MCU",
   "az": 4,
   "el": 2,
   "fov": 40,
   "at": "Nobody",
   "move": "dolly"
  },
  {
   "shot": "notice",
   "subj": [
    "you",
    "mira"
   ],
   "size": "FS",
   "az": -10,
   "el": 6,
   "fov": 50,
   "move": "arc",
   "track": 6
  },
  {
   "shot": "say",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": -12,
   "el": 3,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "say",
   "subj": [
    "mira"
   ],
   "size": "MCU",
   "az": 12,
   "el": 3,
   "fov": 40,
   "at": "seen",
   "move": "arc"
  },
  {
   "shot": "flower",
   "subj": [
    "mira",
    "prop:hand"
   ],
   "size": "MS",
   "az": 6,
   "el": 6,
   "fov": 42,
   "move": "arc"
  },
  {
   "shot": "flower",
   "subj": [
    "mira",
    "prop:hand"
   ],
   "size": "MCU",
   "az": 4,
   "el": 4,
   "fov": 40,
   "at": "first",
   "move": "dolly"
  },
  {
   "shot": "end",
   "subj": [
    "you",
    "mira"
   ],
   "size": "MS",
   "az": -4,
   "el": 4,
   "fov": 44,
   "move": "pullpush"
  }
 ],
 "camProps": {
  "hand": [
   [
    2.2,
    0.55,
    6.3
   ],
   0.25
  ]
 },
 "emph": [
  "flower",
  "hundred",
  "empty",
  "seen",
  "first"
 ]
};
