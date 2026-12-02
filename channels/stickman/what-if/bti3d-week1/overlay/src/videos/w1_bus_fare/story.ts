// GENERATED from w1_bus_fare.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_bus_fare",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "bus",
   "people": [
    {
     "who": "pops",
     "at": [
      -1.8,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "pays",
       "present",
       "happy"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    },
    {
     "who": "teen1",
     "at": [
      -0.6,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "behind",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "woman1",
     "at": [
      0.6,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    },
    {
     "who": "man1",
     "at": [
      1.8,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "bus",
   "people": [
    {
     "who": "pops",
     "at": [
      -1.8,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "explains",
       "shrug",
       "happy"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "teen1",
     "at": [
      -0.6,
      3.6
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
     "who": "woman1",
     "at": [
      0.6,
      4.15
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
     "who": "man1",
     "at": [
      1.8,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    }
   ]
  },
  {
   "name": "mock",
   "place": "bus",
   "people": [
    {
     "who": "pops",
     "at": [
      -1.8,
      4.15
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
     "who": "teen1",
     "at": [
      -0.6,
      3.6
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
     "who": "woman1",
     "at": [
      0.6,
      4.15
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
      1.8,
      3.6
     ],
     "seq": [
      [
       0,
       "cross",
       "smug"
      ],
      [
       "never",
       "point",
       "smug"
      ]
     ],
     "gaze": "pops"
    }
   ]
  },
  {
   "name": "calm",
   "place": "bus",
   "people": [
    {
     "who": "pops",
     "at": [
      -1.8,
      4.15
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
     "who": "teen1",
     "at": [
      -0.6,
      3.6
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
     "who": "woman1",
     "at": [
      0.6,
      4.15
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
     "who": "man1",
     "at": [
      1.8,
      3.6
     ],
     "seq": [
      [
       0,
       "cross",
       "neutral"
      ]
     ],
     "gaze": "pops"
    }
   ]
  },
  {
   "name": "mid",
   "place": "winter",
   "people": [
    {
     "who": "teen1",
     "at": [
      -1.8,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "empty",
       "idle",
       "sad"
      ]
     ],
     "gaze": [
      6,
      1.2,
      4.1
     ]
    },
    {
     "who": "woman1",
     "at": [
      -0.6,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    },
    {
     "who": "man1",
     "at": [
      0.6,
      4.15
     ],
     "seq": [
      [
       0,
       "cross",
       "neutral"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "winter",
   "people": [
    {
     "who": "teen1",
     "at": [
      -1.8,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "nurse",
       "present",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "woman1",
     "at": [
      -0.6,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "nurse#2",
       "present",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "man1",
     "at": [
      0.6,
      4.15
     ],
     "seq": [
      [
       0,
       "cross",
       "neutral"
      ],
      [
       "grumbling",
       "present",
       "smug"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "you",
     "at": [
      1.8,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "stranger",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "man1"
    }
   ],
   "props": [
    {
     "kind": "bus",
     "path": [
      [
       0,
       22.0,
       0,
       7.4
      ],
      [
       "teenager",
       9.0,
       0,
       7.0
      ],
      [
       "nurse",
       2.0,
       0,
       5.95
      ]
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "spring",
   "people": [
    {
     "who": "teen1",
     "at": [
      -1.8,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "turns",
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "woman1",
     "at": [
      -0.6,
      3.6
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "turns",
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "man1",
     "at": [
      0.6,
      4.15
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "turns",
       "present",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "pops",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "wallet",
       "present",
       "neutral"
      ],
      [
       "got",
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ],
     "path": [
      [
       0,
       5.3,
       4.2
      ],
      [
       "slowly+0.6",
       1.8,
       3.6
      ]
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "pops"
   ],
   "size": "FS",
   "az": -25,
   "el": 6,
   "fov": 58,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "pops",
    "teen1"
   ],
   "size": "MS",
   "az": 15,
   "el": 5,
   "fov": 54,
   "at": "pays"
  },
  {
   "shot": "setup",
   "subj": [
    "teen1"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "setup",
   "subj": [
    "woman1"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52,
   "at": "nurses",
   "dur": 0.9
  },
  {
   "shot": "setup",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52,
   "at": "suits",
   "dur": 0.9
  },
  {
   "shot": "setup",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 5,
   "fov": 46,
   "at": "never"
  },
  {
   "shot": "mock",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 15,
   "el": 5,
   "fov": 52
  },
  {
   "shot": "mock",
   "subj": [
    "man1"
   ],
   "size": "MCU",
   "az": 10,
   "el": 4,
   "fov": 48,
   "at": "never"
  },
  {
   "shot": "calm",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "mid",
   "subj": [
    "teen1",
    "woman1",
    "man1"
   ],
   "size": "FS",
   "az": -40,
   "el": 8,
   "fov": 60
  },
  {
   "shot": "mid",
   "subj": [
    "teen1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 15,
   "fov": 50,
   "at": "empty"
  },
  {
   "shot": "turn",
   "subj": [
    "teen1"
   ],
   "size": "MS",
   "az": -90,
   "el": 26,
   "fov": 66
  },
  {
   "shot": "turn",
   "subj": [
    "woman1"
   ],
   "size": "MS",
   "az": -90,
   "el": 36,
   "fov": 66,
   "at": "nurse#2",
   "dur": 0.9
  },
  {
   "shot": "turn",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": -100,
   "el": 44,
   "fov": 70,
   "at": "grumbling",
   "dur": 0.9
  },
  {
   "shot": "payoff",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "payoff",
   "subj": [
    "pops"
   ],
   "size": "MS",
   "az": -10,
   "el": 5,
   "fov": 52,
   "at": "wallet"
  },
  {
   "shot": "payoff",
   "subj": [
    "pops",
    "man1"
   ],
   "size": "MS",
   "az": 25,
   "el": 8,
   "fov": 56,
   "at": "turns"
  }
 ],
 "emph": [
  "seven",
  "behind",
  "never",
  "stops",
  "empty",
  "grumbling",
  "spring",
  "got"
 ]
};
