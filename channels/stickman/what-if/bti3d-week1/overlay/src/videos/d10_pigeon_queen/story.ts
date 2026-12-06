// GENERATED from d10_pigeon_queen.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d10_pigeon_queen",
 "world": "bti2:park,hosp",
 "shots": [
  {
   "name": "hook",
   "place": "park",
   "people": [
    {
     "who": "rose",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "pigeons",
       "present",
       "happy"
      ],
      [
       "never",
       "proud",
       "happy"
      ]
     ],
     "at": [
      603.0,
      -0.95
     ],
     "gaze": [
      603.0,
      0.2,
      1.0
     ],
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "pigeon",
     "path": [
      [
       0,
       609,
       4.0,
       4.0
      ],
      [
       "pigeons",
       603.2,
       0.1,
       1.1
      ]
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      601.6,
      0.1,
      0.3
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      604.2,
      0.1,
      0.5
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "park",
   "people": [
    {
     "who": "rose",
     "seq": [
      [
       0,
       "present",
       "happy"
      ],
      [
       "Queen",
       "idle",
       "neutral"
      ]
     ],
     "at": [
      603.0,
      -0.95
     ],
     "gaze": [
      603.0,
      0.2,
      1.0
     ],
     "sit": true
    },
    {
     "who": "kidA",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "laugh",
       "cheer",
       "grin"
      ]
     ],
     "gaze": "rose",
     "path": [
      [
       0,
       594.0,
       1.6
      ],
      [
       "kids",
       599.4,
       1.5
      ]
     ]
    },
    {
     "who": "kidQ",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "laugh",
       "point",
       "grin"
      ]
     ],
     "gaze": "rose",
     "path": [
      [
       0,
       593.0,
       1.0
      ],
      [
       "kids",
       598.5,
       1.0
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "pigeon",
     "at": [
      601.6,
      0.1,
      0.3
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      602.3,
      0.1,
      0.9
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      604.2,
      0.1,
      0.5
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      603.6,
      0.1,
      1.4
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      602.9,
      0.1,
      0.15
     ]
    },
    {
     "kind": "pigeon",
     "path": [
      [
       0,
       608,
       3.5,
       3.0
      ],
      [
       "bench",
       602.2,
       0.62,
       -1.0
      ]
     ]
    },
    {
     "kind": "pigeon",
     "path": [
      [
       0,
       606,
       4.0,
       5.0
      ],
      [
       "shoes",
       603.25,
       0.1,
       -0.45
      ]
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "parkwinter",
   "people": [
    {
     "who": "kidA",
     "seq": [
      [
       0,
       "idle",
       "sad"
      ]
     ],
     "at": [
      600.6,
      1.6
     ],
     "gaze": [
      603.0,
      0.5,
      -1.0
     ]
    },
    {
     "who": "kidQ",
     "seq": [
      [
       0,
       "idle",
       "worried"
      ],
      [
       "wait",
       "idle",
       "sad"
      ]
     ],
     "at": [
      599.6,
      1.2
     ],
     "gaze": [
      603.0,
      0.5,
      -1.0
     ]
    }
   ],
   "props": [
    {
     "kind": "pigeon",
     "at": [
      602.4,
      0.1,
      0.6
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      603.2,
      0.1,
      0.2
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      603.9,
      0.1,
      0.8
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      602.8,
      0.52,
      -0.97
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      603.5,
      0.52,
      -0.97
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "window",
   "people": [
    {
     "who": "roseH",
     "seq": [
      [
       0,
       "idle",
       "tired"
      ],
      [
       "taps",
       "idle",
       "surprised"
      ],
      [
       "row",
       "cheer",
       "happy"
      ]
     ],
     "at": [
      1200,
      -0.9
     ],
     "gaze": [
      1200,
      1.2,
      -5.4
     ],
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "pigeon",
     "path": [
      [
       0,
       1206,
       3.0,
       -8.0
      ],
      [
       "taps-0.6",
       1206,
       3.0,
       -8.0
      ],
      [
       "taps",
       1198.85,
       1.12,
       -5.42
      ]
     ]
    },
    {
     "kind": "pigeon",
     "from": "five-0.5",
     "path": [
      [
       0,
       1205,
       3.2,
       -8.0
      ],
      [
       "five-0.5",
       1205,
       3.2,
       -8.0
      ],
      [
       "five",
       1200.8,
       1.12,
       -5.42
      ]
     ]
    },
    {
     "kind": "pigeon",
     "from": "five-0.5",
     "path": [
      [
       0,
       1195,
       3.2,
       -8.0
      ],
      [
       "five-0.5",
       1195,
       3.2,
       -8.0
      ],
      [
       "five+0.2",
       1199.25,
       1.12,
       -5.42
      ]
     ]
    },
    {
     "kind": "pigeon",
     "from": "row-0.6",
     "path": [
      [
       0,
       1206,
       3.4,
       -8.0
      ],
      [
       "row-0.6",
       1206,
       3.4,
       -8.0
      ],
      [
       "row",
       1201.2,
       1.12,
       -5.42
      ]
     ]
    },
    {
     "kind": "pigeon",
     "from": "row-0.6",
     "path": [
      [
       0,
       1194,
       3.4,
       -8.0
      ],
      [
       "row-0.6",
       1194,
       3.4,
       -8.0
      ],
      [
       "row+0.2",
       1200.45,
       1.12,
       -5.42
      ]
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "parkspring",
   "people": [
    {
     "who": "rose",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "bench",
       "idle",
       "happy"
      ],
      [
       "laughed",
       "idle",
       "surprised"
      ],
      [
       "bread",
       "cheer",
       "happy"
      ]
     ],
     "gaze": "kidA",
     "path": [
      [
       0,
       597.5,
       1.2
      ],
      [
       "slower",
       602.4,
       0.8
      ]
     ]
    },
    {
     "who": "kidA",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "bread",
       "present",
       "happy"
      ]
     ],
     "at": [
      603.6,
      1.3
     ],
     "gaze": "rose"
    },
    {
     "who": "kidQ",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "bread",
       "present",
       "grin"
      ]
     ],
     "at": [
      604.5,
      0.9
     ],
     "gaze": "rose"
    }
   ],
   "props": [
    {
     "kind": "pigeon",
     "at": [
      601.8,
      0.1,
      -0.3
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      602.6,
      0.1,
      0.05
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      604.3,
      0.1,
      -0.2
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      603.4,
      0.1,
      -0.45
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      605.2,
      0.1,
      0.1
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "rose"
   ],
   "size": "WS",
   "az": -40,
   "el": 14,
   "fov": 66,
   "push": 1.06
  },
  {
   "shot": "hook",
   "subj": [
    "rose"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52,
   "at": "pigeons",
   "dur": 2.4
  },
  {
   "shot": "hook",
   "subj": [
    "rose"
   ],
   "size": "MCU",
   "az": -5,
   "el": 4,
   "fov": 44,
   "at": "never"
  },
  {
   "shot": "setup",
   "subj": [
    "rose"
   ],
   "size": "MS",
   "az": 35,
   "el": 8,
   "fov": 56
  },
  {
   "shot": "setup",
   "subj": [
    "kidA",
    "kidQ",
    "rose"
   ],
   "size": "WS",
   "az": -35,
   "el": 12,
   "fov": 66,
   "at": "kids",
   "dur": 2.0
  },
  {
   "shot": "mid",
   "subj": [
    "kidA",
    "kidQ"
   ],
   "size": "WS",
   "az": 30,
   "el": 14,
   "fov": 66,
   "push": 1.07
  },
  {
   "shot": "mid",
   "subj": [
    "kidQ"
   ],
   "size": "MCU",
   "az": -15,
   "el": 5,
   "fov": 46,
   "at": "wait",
   "dur": 1.6
  },
  {
   "shot": "turn",
   "subj": [
    "roseH"
   ],
   "size": "MS",
   "az": 0,
   "el": 8,
   "fov": 62,
   "push": 1.04
  },
  {
   "shot": "turn",
   "subj": [
    "roseH"
   ],
   "size": "MS",
   "az": 25,
   "el": 8,
   "fov": 64,
   "at": "five",
   "dur": 2.4
  },
  {
   "shot": "turn",
   "subj": [
    "roseH"
   ],
   "size": "MS",
   "az": -25,
   "el": 6,
   "fov": 60,
   "at": "row"
  },
  {
   "shot": "payoff",
   "subj": [
    "rose"
   ],
   "size": "WS",
   "az": -40,
   "el": 12,
   "fov": 66,
   "push": 1.04
  },
  {
   "shot": "payoff",
   "subj": [
    "rose",
    "kidA",
    "kidQ"
   ],
   "size": "WS",
   "az": 35,
   "el": 10,
   "fov": 64,
   "at": "laughed",
   "dur": 2.6
  },
  {
   "shot": "payoff",
   "subj": [
    "rose"
   ],
   "size": "MCU",
   "az": -10,
   "el": 4,
   "fov": 46,
   "at": "bread"
  }
 ],
 "emph": [
  "noon",
  "forty",
  "never",
  "Queen",
  "empty",
  "wait",
  "taps",
  "row",
  "bread"
 ],
 "tod": {
  "hook": "day",
  "setup": "day",
  "mid": "winter",
  "turn": "winterIn",
  "payoff": "spring"
 }
};
