// GENERATED from p1_bus_amber.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "p1_bus_amber",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "bus",
   "people": [
    {
     "who": "elder",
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
     "who": "teenA",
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
     "gaze": "elder"
    },
    {
     "who": "nurseA",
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
     "who": "bizA",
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
    },
    {
     "who": "ladyA",
     "at": [
      -4.5,
      3.75
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "kidA"
    },
    {
     "who": "kidA",
     "at": [
      -5.1,
      4.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": [
      9.0,
      1.2,
      6.0
     ]
    }
   ],
   "props": [
    {
     "kind": "bus",
     "path": [
      [
       "seven",
       30.0,
       0,
       7.4
      ],
      [
       "behind",
       9.0,
       0,
       5.95
      ]
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "bus",
   "people": [
    {
     "who": "elder",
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
     "who": "teenA",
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
     "gaze": "elder"
    },
    {
     "who": "nurseA",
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
     "gaze": "elder"
    },
    {
     "who": "bizA",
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
     "who": "elder",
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
     "gaze": "bizA"
    },
    {
     "who": "teenA",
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
     "gaze": "bizA"
    },
    {
     "who": "nurseA",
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
     "gaze": "bizA"
    },
    {
     "who": "bizA",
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
     "gaze": "elder"
    }
   ]
  },
  {
   "name": "calm",
   "place": "bus",
   "people": [
    {
     "who": "elder",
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
     "gaze": "bizA"
    },
    {
     "who": "teenA",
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
     "gaze": "elder"
    },
    {
     "who": "nurseA",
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
     "gaze": "elder"
    },
    {
     "who": "bizA",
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
     "gaze": "elder"
    }
   ]
  },
  {
   "name": "mid",
   "place": "winter",
   "people": [
    {
     "who": "teenAW",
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
     "who": "nurseAW",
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
     "who": "bizAW",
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
     "who": "teenAW",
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
     "who": "nurseAW",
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
     "who": "bizAW",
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
     "who": "strangerA",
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
     "gaze": "bizAW"
    }
   ],
   "props": [
    {
     "kind": "bus",
     "path": [
      [
       0,
       24.0,
       0,
       7.4
      ],
      [
       "nurse",
       8.5,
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
     "who": "teenA",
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
     "who": "nurseA",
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
     "who": "bizA",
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
     "who": "elder",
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
    },
    {
     "who": "ladyA",
     "at": [
      -4.5,
      3.75
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      -2.3,
      1.2,
      4.8
     ]
    },
    {
     "who": "kidA",
     "at": [
      -5.1,
      4.2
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
    }
   ],
   "props": [
    {
     "kind": "bus",
     "at": [
      10.0,
      0,
      5.95
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "elder",
    "teenA",
    "nurseA",
    "bizA"
   ],
   "size": "WS",
   "az": -30,
   "el": 10,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "elder",
    "teenA"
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
    "teenA"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "setup",
   "subj": [
    "nurseA"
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
    "bizA"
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
    "elder"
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
    "bizA"
   ],
   "size": "MS",
   "az": 15,
   "el": 5,
   "fov": 52
  },
  {
   "shot": "mock",
   "subj": [
    "bizA"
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
    "elder"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "mid",
   "subj": [
    "teenAW",
    "nurseAW",
    "bizAW"
   ],
   "size": "WS",
   "az": -40,
   "el": 10,
   "fov": 66
  },
  {
   "shot": "mid",
   "subj": [
    "teenAW"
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
    "teenAW"
   ],
   "size": "MS",
   "az": -35,
   "el": 10,
   "fov": 60
  },
  {
   "shot": "turn",
   "subj": [
    "nurseAW"
   ],
   "size": "MS",
   "az": -35,
   "el": 10,
   "fov": 60,
   "at": "nurse#2",
   "dur": 0.9
  },
  {
   "shot": "turn",
   "subj": [
    "bizAW"
   ],
   "size": "MS",
   "az": 30,
   "el": 10,
   "fov": 60,
   "at": "grumbling",
   "dur": 0.9
  },
  {
   "shot": "payoff",
   "subj": [
    "teenA",
    "nurseA",
    "bizA"
   ],
   "size": "WS",
   "az": -30,
   "el": 10,
   "fov": 66,
   "dur": 1.6
  },
  {
   "shot": "payoff",
   "subj": [
    "bizA"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "payoff",
   "subj": [
    "elder"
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
    "elder",
    "bizA"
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
 ],
 "tod": {
  "hook": "dawn",
  "setup": "dawn",
  "mock": "dawn",
  "calm": "dawn",
  "mid": "winter",
  "turn": "winter",
  "payoff": "spring"
 }
};
