// GENERATED from d09_three_am_wish.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d09_three_am_wish",
 "world": "bti2:hosp,roof",
 "shots": [
  {
   "name": "hook",
   "place": "ward",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "wish",
       "think",
       "happy"
      ]
     ],
     "at": [
      1199.2,
      -1.5
     ],
     "gaze": "cam"
    },
    {
     "who": "bell",
     "seq": [
      [
       0,
       "idle",
       "tired"
      ]
     ],
     "at": [
      1203.2,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    },
    {
     "who": "kidP",
     "seq": [
      [
       0,
       "idle",
       "worried"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    }
   ]
  },
  {
   "name": "setup",
   "place": "ward",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "think",
       "closed"
      ],
      [
       "breaks",
       "idle",
       "happy"
      ],
      [
       "sleeps",
       "present",
       "happy"
      ]
     ],
     "at": [
      1199.2,
      -1.5
     ],
     "gaze": "kidP"
    },
    {
     "who": "bell",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      1203.2,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    },
    {
     "who": "kidP",
     "seq": [
      [
       0,
       "idle",
       "worried"
      ],
      [
       "sleeps",
       "idle",
       "closed"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    }
   ]
  },
  {
   "name": "mock",
   "place": "ward",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "laughs",
       "shrug",
       "happy"
      ]
     ],
     "at": [
      1199.2,
      -1.5
     ],
     "gaze": "bell"
    },
    {
     "who": "bell",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "yourself",
       "point",
       "worried"
      ]
     ],
     "at": [
      1203.2,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    },
    {
     "who": "kidP",
     "seq": [
      [
       0,
       "idle",
       "closed"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    }
   ]
  },
  {
   "name": "mid",
   "place": "ward2",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "tired",
       "tired"
      ],
      [
       "asleep",
       "slump",
       "closed"
      ]
     ],
     "at": [
      1200,
      -0.9
     ],
     "gaze": [
      1200,
      1.0,
      1.0
     ],
     "sit": true
    },
    {
     "who": "bell",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Exhausted",
       "idle",
       "sad"
      ]
     ],
     "at": [
      1203.2,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    },
    {
     "who": "kidP",
     "seq": [
      [
       0,
       "idle",
       "closed"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    }
   ]
  },
  {
   "name": "turn",
   "place": "ward2",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "slump",
       "closed"
      ]
     ],
     "at": [
      1200,
      -0.9
     ],
     "gaze": [
      1200,
      1.0,
      1.0
     ],
     "sit": true
    },
    {
     "who": "bell",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "awake",
       "idle",
       "surprised"
      ],
      [
       "wish",
       "think",
       "happy"
      ]
     ],
     "at": [
      1203.2,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    },
    {
     "who": "kidP",
     "seq": [
      [
       0,
       "idle",
       "closed"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "ada",
     "sit": true
    }
   ]
  },
  {
   "name": "payoff",
   "place": "roof",
   "people": [
    {
     "who": "ada",
     "seq": [
      [
       0,
       "idle",
       "closed"
      ],
      [
       "wakes",
       "idle",
       "surprised"
      ],
      [
       "sunrise",
       "idle",
       "happy"
      ]
     ],
     "at": [
      1797.8,
      -2.15
     ],
     "gaze": [
      1797.8,
      4,
      -40
     ],
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "cup",
     "at": [
      1798.05,
      0.72,
      -1.95
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "ada",
    "bell",
    "kidP"
   ],
   "size": "WS",
   "az": -35,
   "el": 14,
   "fov": 66,
   "push": 1.06
  },
  {
   "shot": "hook",
   "subj": [
    "ada"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 52,
   "at": "wish",
   "dur": 2.2
  },
  {
   "shot": "setup",
   "subj": [
    "ada",
    "kidP"
   ],
   "size": "MS",
   "az": -30,
   "el": 8,
   "fov": 56
  },
  {
   "shot": "setup",
   "subj": [
    "kidP"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "sleeps"
  },
  {
   "shot": "mock",
   "subj": [
    "bell"
   ],
   "size": "MS",
   "az": 45,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "mock",
   "subj": [
    "bell",
    "ada"
   ],
   "size": "MS",
   "az": 45,
   "el": 8,
   "fov": 58,
   "at": "yourself",
   "dur": 2.0
  },
  {
   "shot": "mock",
   "subj": [
    "ada"
   ],
   "size": "MCU",
   "az": -15,
   "el": 4,
   "fov": 46,
   "at": "laughs"
  },
  {
   "shot": "mid",
   "subj": [
    "ada"
   ],
   "size": "WS",
   "az": -20,
   "el": 16,
   "fov": 62,
   "push": 1.08
  },
  {
   "shot": "mid",
   "subj": [
    "ada"
   ],
   "size": "MCU",
   "az": 10,
   "el": 6,
   "fov": 46,
   "at": "asleep",
   "move": "dolly",
   "dur": 2.6
  },
  {
   "shot": "turn",
   "subj": [
    "bell"
   ],
   "size": "MS",
   "az": 35,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "turn",
   "subj": [
    "bell"
   ],
   "size": "MCU",
   "az": 15,
   "el": 4,
   "fov": 44,
   "at": "awake",
   "dur": 1.4
  },
  {
   "shot": "payoff",
   "subj": [
    "ada"
   ],
   "size": "WS",
   "az": -40,
   "el": 18,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "payoff",
   "subj": [
    "ada"
   ],
   "size": "MS",
   "az": 35,
   "el": 6,
   "fov": 54,
   "at": "coffee",
   "dur": 3.2
  },
  {
   "shot": "payoff",
   "subj": [
    "ada"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 44,
   "at": "first",
   "dur": 2.0
  }
 ],
 "emph": [
  "wish",
  "three",
  "patients",
  "sleeps",
  "yourself",
  "asleep",
  "instead",
  "sunrise"
 ],
 "tod": {
  "hook": "nightIn",
  "setup": "nightIn",
  "mock": "nightIn",
  "mid": "nightIn",
  "turn": "nightIn",
  "payoff": "dawn"
 }
};
