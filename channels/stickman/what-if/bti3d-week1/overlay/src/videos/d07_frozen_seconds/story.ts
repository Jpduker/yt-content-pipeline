// GENERATED from d07_frozen_seconds.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d07_frozen_seconds",
 "world": "bti2:street,home",
 "shots": [
  {
   "name": "hook",
   "place": "kitchen",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "ten",
       "eureka",
       "surprised"
      ],
      [
       "midnight",
       "think",
       "neutral"
      ]
     ],
     "at": [
      898.4,
      -3.4
     ],
     "gaze": "cam"
    }
   ],
   "props": [
    {
     "kind": "cup",
     "at": [
      898.6,
      0.97,
      -4.45
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "kitchen",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "spills",
       "shrug",
       "smirk"
      ],
      [
       "run",
       "walk",
       "worried"
      ]
     ],
     "gaze": "cam",
     "path": [
      [
       0,
       898.4,
       -3.4
      ],
      [
       "run",
       898.4,
       -3.4
      ],
      [
       "run+0.8",
       898.6,
       0.2
      ],
      [
       "run+2.2",
       894.0,
       0.9
      ]
     ],
     "pace": 1.9
    }
   ],
   "props": [
    {
     "kind": "cup",
     "path": [
      [
       0,
       898.6,
       0.97,
       -4.45
      ],
      [
       "spills",
       898.65,
       0.97,
       -4.4
      ],
      [
       "spills+0.5",
       898.8,
       0.04,
       -3.85
      ]
     ]
    }
   ]
  },
  {
   "name": "mock",
   "place": "street",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "never",
       "shrug",
       "neutral"
      ]
     ],
     "at": [
      19.6,
      2.7
     ],
     "gaze": "jax"
    },
    {
     "who": "jax",
     "seq": [
      [
       0,
       "talk",
       "grin"
      ],
      [
       "used",
       "point",
       "smirk"
      ]
     ],
     "at": [
      20.7,
      3.0
     ],
     "gaze": "you"
    },
    {
     "who": "girlF",
     "seq": [
      [
       0,
       "bounce",
       "happy"
      ]
     ],
     "at": [
      24.0,
      3.0
     ],
     "gaze": "momF"
    },
    {
     "who": "momF",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "at": [
      25.3,
      2.4
     ],
     "gaze": "girlF"
    }
   ],
   "props": [
    {
     "kind": "ball",
     "at": [
      24.35,
      0.12,
      3.3
     ]
    }
   ]
  },
  {
   "name": "freeze",
   "place": "street",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "car",
       "idle",
       "shock"
      ]
     ],
     "at": [
      19.6,
      2.7
     ],
     "gaze": [
      24,
      1.0,
      6.6
     ]
    },
    {
     "who": "jax",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "runs",
       "idle",
       "surprised"
      ]
     ],
     "at": [
      20.7,
      3.0
     ],
     "gaze": [
      24,
      1.0,
      6.6
     ]
    },
    {
     "who": "girlF",
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "runs",
       "walk",
       "happy"
      ]
     ],
     "gaze": [
      24,
      0.3,
      7.2
     ],
     "path": [
      [
       0,
       24.0,
       3.0
      ],
      [
       "runs",
       24.0,
       3.0
      ],
      [
       "corner",
       24.1,
       6.7
      ]
     ]
    },
    {
     "who": "momF",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "runs",
       "point",
       "shock"
      ]
     ],
     "at": [
      25.3,
      2.4
     ],
     "gaze": "girlF"
    }
   ],
   "props": [
    {
     "kind": "ball",
     "path": [
      [
       0,
       24.35,
       0.12,
       3.3
      ],
      [
       "bounces",
       24.4,
       0.6,
       4.6
      ],
      [
       "bounces+0.5",
       24.5,
       0.12,
       6.0
      ],
      [
       "runs",
       24.6,
       0.12,
       7.3
      ]
     ]
    },
    {
     "kind": "car",
     "path": [
      [
       0,
       -14.0,
       0,
       7.6
      ],
      [
       "turns",
       -6.0,
       0,
       7.6
      ],
      [
       "corner+0.4",
       17.6,
       0,
       7.6
      ]
     ]
    }
   ]
  },
  {
   "name": "walk",
   "place": "street",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "lift",
       "push",
       "neutral"
      ],
      [
       "roll",
       "present",
       "happy"
      ]
     ],
     "gaze": "girlF",
     "path": [
      [
       0,
       19.6,
       2.7
      ],
      [
       "walk",
       19.6,
       2.7
      ],
      [
       "into",
       20.9,
       1.9
      ],
      [
       "street",
       22.6,
       3.7
      ],
      [
       "lift",
       23.6,
       6.4
      ],
      [
       "lift+0.3",
       23.6,
       6.4
      ],
      [
       "curb",
       23.0,
       3.7
      ]
     ],
     "pace": 1.8
    },
    {
     "who": "girlF",
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ]
     ],
     "at": [
      24.1,
      6.7
     ],
     "gaze": [
      24,
      0.3,
      7.2
     ],
     "carry": {
      "by": "you",
      "from": "lift+0.3",
      "dx": 0.55,
      "dy": 0
     }
    },
    {
     "who": "jax",
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ]
     ],
     "at": [
      20.7,
      3.0
     ],
     "gaze": [
      24,
      1.0,
      6.6
     ]
    },
    {
     "who": "momF",
     "seq": [
      [
       0,
       "point",
       "shock"
      ]
     ],
     "at": [
      25.3,
      2.4
     ],
     "gaze": "girlF"
    }
   ],
   "props": [
    {
     "kind": "ball",
     "path": [
      [
       0,
       24.6,
       0.12,
       7.3
      ],
      [
       "roll",
       24.6,
       0.12,
       7.3
      ],
      [
       "feet",
       23.9,
       0.12,
       3.9
      ]
     ]
    },
    {
     "kind": "car",
     "at": [
      17.6,
      0,
      7.6
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "street",
   "people": [
    {
     "who": "you",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Okay",
       "idle",
       "happy"
      ]
     ],
     "at": [
      23.0,
      3.7
     ],
     "gaze": "girlF"
    },
    {
     "who": "girlF",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "knows",
       "bounce",
       "happy"
      ]
     ],
     "at": [
      23.55,
      3.7
     ],
     "gaze": "momF"
    },
    {
     "who": "jax",
     "seq": [
      [
       0,
       "walk",
       "surprised"
      ],
      [
       "stares",
       "idle",
       "shock"
      ],
      [
       "Worth",
       "point",
       "grin"
      ]
     ],
     "gaze": "you",
     "path": [
      [
       0,
       20.7,
       3.0
      ],
      [
       "past",
       20.7,
       3.0
      ],
      [
       "stares",
       21.9,
       3.3
      ]
     ]
    },
    {
     "who": "momF",
     "seq": [
      [
       0,
       "walk",
       "worried"
      ],
      [
       "knows",
       "hug",
       "happy"
      ]
     ],
     "gaze": "girlF",
     "dir": -1,
     "path": [
      [
       0,
       25.3,
       2.4
      ],
      [
       "rolls",
       25.3,
       2.4
      ],
      [
       "knows",
       24.05,
       3.55
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "ball",
     "at": [
      23.9,
      0.12,
      3.9
     ]
    },
    {
     "kind": "car",
     "path": [
      [
       0,
       17.6,
       0,
       7.6
      ],
      [
       "again",
       17.6,
       0,
       7.6
      ],
      [
       "past+0.8",
       40.0,
       0,
       7.6
      ]
     ]
    }
   ]
  }
 ],
 "freezes": [
  {
   "from": "corner+0.3",
   "to": "feet",
   "shot": "freeze",
   "shotTo": "walk",
   "tail": 0.4,
   "movers": [
    "you",
    "girlF",
    "prop:ball"
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "you"
   ],
   "size": "WS",
   "az": -35,
   "el": 12,
   "fov": 62,
   "push": 1.06
  },
  {
   "shot": "hook",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 50,
   "at": "ten",
   "dur": 2.4
  },
  {
   "shot": "setup",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 30,
   "el": 8,
   "fov": 52
  },
  {
   "shot": "setup",
   "subj": [
    "you"
   ],
   "size": "WS",
   "az": -20,
   "el": 10,
   "fov": 62,
   "at": "run",
   "dur": 1.6
  },
  {
   "shot": "mock",
   "subj": [
    "you",
    "jax"
   ],
   "size": "WS",
   "az": -40,
   "el": 20,
   "fov": 68,
   "push": 1.05
  },
  {
   "shot": "mock",
   "subj": [
    "jax"
   ],
   "size": "MCU",
   "az": -40,
   "el": 13,
   "fov": 58,
   "at": "laughs"
  },
  {
   "shot": "mock",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 0,
   "el": 5,
   "fov": 48,
   "at": "never"
  },
  {
   "shot": "freeze",
   "subj": [
    "girlF",
    "momF"
   ],
   "size": "MS",
   "az": 70,
   "el": 12,
   "fov": 64,
   "at": "ball"
  },
  {
   "shot": "freeze",
   "subj": [
    "girlF"
   ],
   "size": "WS",
   "az": 70,
   "el": 14,
   "fov": 64,
   "at": "runs",
   "dur": 1.2
  },
  {
   "shot": "freeze",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 35,
   "el": 8,
   "fov": 54,
   "at": "car"
  },
  {
   "shot": "walk",
   "subj": [
    "you"
   ],
   "size": "WS",
   "az": -75,
   "el": 24,
   "fov": 70,
   "dur": 1.0
  },
  {
   "shot": "walk",
   "subj": [
    "you",
    "girlF"
   ],
   "size": "WS",
   "az": 40,
   "el": 16,
   "fov": 64,
   "at": "frozen",
   "dur": 3.6
  },
  {
   "shot": "walk",
   "subj": [
    "you",
    "girlF"
   ],
   "size": "MS",
   "az": 10,
   "el": 8,
   "fov": 56,
   "at": "roll",
   "dur": 1.6
  },
  {
   "shot": "payoff",
   "subj": [
    "you",
    "girlF",
    "momF"
   ],
   "size": "WS",
   "az": -30,
   "el": 10,
   "fov": 64,
   "at": "rolls"
  },
  {
   "shot": "payoff",
   "subj": [
    "jax"
   ],
   "size": "MCU",
   "az": 20,
   "el": 5,
   "fov": 48,
   "at": "stares"
  },
  {
   "shot": "payoff",
   "subj": [
    "you",
    "jax"
   ],
   "size": "MS",
   "az": -5,
   "el": 6,
   "fov": 56,
   "at": "Worth",
   "dur": 1.6
  }
 ],
 "emph": [
  "ten",
  "midnight",
  "save",
  "never",
  "car",
  "stops",
  "feet",
  "worth"
 ],
 "tod": {
  "hook": "dawnIn",
  "setup": "dawnIn",
  "mock": "day",
  "freeze": "day",
  "walk": "day",
  "payoff": "day"
 }
};
