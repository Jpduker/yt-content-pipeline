// GENERATED from w1_coffee_paid.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_coffee_paid",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "counter",
   "people": [
    {
     "who": "you",
     "at": [
      300.0,
      -1.95
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "paid",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "mira",
     "at": [
      301.3,
      -3.2
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "nana",
     "at": [
      301.26,
      0.14
     ],
     "seq": [
      [
       0,
       "talk",
       "neutral"
      ]
     ],
     "gaze": "teen2",
     "sit": true
    },
    {
     "who": "teen2",
     "at": [
      299.94,
      0.14
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "nana",
     "sit": true
    }
   ]
  },
  {
   "name": "setup",
   "place": "counter",
   "people": [
    {
     "who": "you",
     "at": [
      300.0,
      -1.95
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "name",
       "shrug",
       "neutral"
      ]
     ],
     "gaze": "mira"
    },
    {
     "who": "mira",
     "at": [
      301.3,
      -3.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "says",
       "present",
       "grin"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "nana",
     "at": [
      301.26,
      0.14
     ],
     "seq": [
      [
       0,
       "talk",
       "neutral"
      ]
     ],
     "gaze": "teen2",
     "sit": true
    },
    {
     "who": "teen2",
     "at": [
      299.94,
      0.14
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "nana",
     "sit": true
    }
   ]
  },
  {
   "name": "mid",
   "place": "corner",
   "people": [
    {
     "who": "you",
     "at": [
      305.26,
      -2.46
     ],
     "seq": [
      [
       0,
       "idle",
       "smug"
      ]
     ],
     "gaze": [
      304.85,
      1.2,
      3.0
     ],
     "sit": true
    },
    {
     "who": "mira",
     "at": [
      301.3,
      -3.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      300.0,
      1.2,
      0.0
     ]
    },
    {
     "who": "nana",
     "at": [
      301.26,
      0.14
     ],
     "seq": [
      [
       0,
       "talk",
       "neutral"
      ]
     ],
     "gaze": "teen2",
     "sit": true
    },
    {
     "who": "teen2",
     "at": [
      299.94,
      0.14
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "nana",
     "sit": true
    }
   ]
  },
  {
   "name": "turn",
   "place": "corner",
   "people": [
    {
     "who": "you",
     "at": [
      305.26,
      -2.46
     ],
     "seq": [
      [
       0,
       "idle",
       "smug"
      ],
      [
       "quiet",
       "idle",
       "shock"
      ],
      [
       "counter",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "pops",
     "sit": true
    },
    {
     "who": "mira",
     "at": [
      301.3,
      -3.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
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
     "who": "pops",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "pays",
       "present",
       "neutral"
      ],
      [
       "leaves",
       "point",
       "happy"
      ]
     ],
     "gaze": "mira",
     "path": [
      [
       0,
       304.85,
       2.55
      ],
      [
       "sharp",
       304.85,
       2.4
      ],
      [
       "walks+0.6",
       301.0,
       -2.2
      ]
     ]
    },
    {
     "who": "nana",
     "at": [
      301.26,
      0.14
     ],
     "seq": [
      [
       0,
       "talk",
       "neutral"
      ]
     ],
     "gaze": "teen2",
     "sit": true
    },
    {
     "who": "teen2",
     "at": [
      299.94,
      0.14
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "nana",
     "sit": true
    }
   ]
  },
  {
   "name": "payoff",
   "place": "door",
   "people": [
    {
     "who": "you",
     "at": [
      302.5,
      1.75
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "ago",
       "idle",
       "shock"
      ],
      [
       "years",
       "idle",
       "sad"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "pops",
     "at": [
      303.85,
      1.85
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "shrugs",
       "shrug",
       "smug"
      ],
      [
       "ago",
       "talk",
       "happy"
      ],
      [
       "nobody",
       "idle",
       "happy"
      ]
     ],
     "gaze": "you"
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 15,
   "el": 18,
   "fov": 58,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "mira",
    "you"
   ],
   "size": "MS",
   "az": -20,
   "el": 20,
   "fov": 62,
   "at": "counter"
  },
  {
   "shot": "setup",
   "subj": [
    "mira"
   ],
   "size": "MCU",
   "az": 45,
   "el": 10,
   "fov": 48
  },
  {
   "shot": "setup",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 30,
   "el": 6,
   "fov": 48,
   "at": "name"
  },
  {
   "shot": "setup",
   "subj": [
    "mira"
   ],
   "size": "MCU",
   "az": 30,
   "el": 10,
   "fov": 48,
   "at": "says"
  },
  {
   "shot": "mid",
   "subj": [
    "you"
   ],
   "size": "FS",
   "az": 0,
   "el": 12,
   "fov": 60,
   "push": 1.05
  },
  {
   "shot": "turn",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 0,
   "el": 6,
   "fov": 48
  },
  {
   "shot": "turn",
   "subj": [
    "pops"
   ],
   "size": "FS",
   "az": 160,
   "el": 20,
   "fov": 64,
   "at": "quiet"
  },
  {
   "shot": "turn",
   "subj": [
    "pops"
   ],
   "size": "MS",
   "az": 5,
   "el": 18,
   "fov": 60,
   "at": "pays",
   "dur": 1.2
  },
  {
   "shot": "payoff",
   "subj": [
    "you",
    "pops"
   ],
   "size": "MS",
   "az": -135,
   "el": 16,
   "fov": 68
  },
  {
   "shot": "payoff",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 30,
   "el": 16,
   "fov": 54,
   "at": "ago"
  },
  {
   "shot": "payoff",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": -110,
   "el": 16,
   "fov": 60,
   "at": "nobody"
  }
 ],
 "emph": [
  "year",
  "paid",
  "name",
  "early",
  "seven",
  "two",
  "door",
  "bus",
  "years"
 ]
};
