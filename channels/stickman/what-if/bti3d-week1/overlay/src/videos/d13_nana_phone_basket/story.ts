// GENERATED from d13_nana_phone_basket.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d13_nana_phone_basket",
 "world": "bti2:home,hosp",
 "shots": [
  {
   "name": "hook",
   "place": "dinner",
   "people": [
    {
     "who": "nana",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "basket",
       "present",
       "smug"
      ],
      [
       "even",
       "point",
       "smug"
      ]
     ],
     "at": [
      898.4,
      -0.45
     ],
     "gaze": "dad"
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "even",
       "shrug",
       "sad"
      ]
     ],
     "at": [
      895.45,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "mia",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      896.4,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "sam",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      897.35,
      -0.72
     ],
     "gaze": "cam",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "basket",
     "at": [
      897.5,
      0.79,
      -1.5
     ]
    },
    {
     "kind": "phone",
     "path": [
      [
       0,
       895.7,
       0.95,
       -0.4
      ],
      [
       "even",
       895.7,
       0.95,
       -0.4
      ],
      [
       "even+0.7",
       897.5,
       1.0,
       -1.5
      ]
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "dinner",
   "people": [
    {
     "who": "nana",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "at": [
      898.4,
      -0.45
     ],
     "gaze": "dad"
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "cross",
       "neutral"
      ],
      [
       "grumbled",
       "cross",
       "angry"
      ]
     ],
     "at": [
      895.45,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "mia",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "sighed",
       "slump",
       "tired"
      ]
     ],
     "at": [
      896.4,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "sam",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "counted",
       "think",
       "tired"
      ]
     ],
     "at": [
      897.35,
      -0.72
     ],
     "gaze": "cam",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "basket",
     "at": [
      897.5,
      0.79,
      -1.5
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "dinner2",
   "people": [
    {
     "who": "nana",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "nose",
       "cheer",
       "grin"
      ]
     ],
     "at": [
      898.4,
      -0.45
     ],
     "gaze": "mia"
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "talk",
       "happy"
      ],
      [
       "stories",
       "present",
       "grin"
      ]
     ],
     "at": [
      895.45,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "mia",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "laughed",
       "cheer",
       "grin"
      ],
      [
       "nose",
       "idle",
       "shock"
      ]
     ],
     "at": [
      896.4,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "sam",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "nose",
       "cheer",
       "grin"
      ]
     ],
     "at": [
      897.35,
      -0.72
     ],
     "gaze": "mia",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "basket",
     "at": [
      897.5,
      0.79,
      -1.5
     ]
    },
    {
     "kind": "cup",
     "at": [
      896.6,
      0.8,
      -1.2
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "hospital",
   "people": [
    {
     "who": "nana",
     "seq": [
      [
       0,
       "idle",
       "tired"
      ],
      [
       "word",
       "idle",
       "happy"
      ],
      [
       "basket",
       "proud",
       "happy"
      ]
     ],
     "at": [
      1196.8,
      -2.25
     ],
     "gaze": "sam",
     "sit": true
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "dinner",
       "present",
       "happy"
      ]
     ],
     "at": [
      1198.9,
      -1.3
     ],
     "gaze": "nana"
    },
    {
     "who": "mia",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "word",
       "present",
       "happy"
      ]
     ],
     "at": [
      1200.1,
      -1.75
     ],
     "gaze": "nana"
    },
    {
     "who": "sam",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "went",
       "present",
       "happy"
      ]
     ],
     "at": [
      1201.2,
      -1.2
     ],
     "gaze": "nana"
    }
   ],
   "props": [
    {
     "kind": "basket",
     "at": [
      1197.4,
      0.68,
      -2.95
     ]
    },
    {
     "kind": "phone",
     "from": "word",
     "path": [
      [
       0,
       1199.7,
       1.0,
       -1.1
      ],
      [
       "word",
       1199.7,
       1.0,
       -1.1
      ],
      [
       "went",
       1197.4,
       0.92,
       -2.95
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
     "who": "nana",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "buzzes",
       "idle",
       "surprised"
      ],
      [
       "hers",
       "shrug",
       "grin"
      ],
      [
       "smartphone",
       "proud",
       "happy"
      ]
     ],
     "at": [
      898.3,
      -0.5
     ],
     "gaze": "dad"
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "hers",
       "point",
       "grin"
      ]
     ],
     "at": [
      895.45,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "mia",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "hers",
       "cheer",
       "grin"
      ]
     ],
     "at": [
      896.4,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    },
    {
     "who": "sam",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "rule",
       "idle",
       "happy"
      ]
     ],
     "at": [
      897.35,
      -0.72
     ],
     "gaze": "nana",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "basket",
     "at": [
      897.5,
      0.79,
      -1.5
     ]
    },
    {
     "kind": "phone",
     "from": "buzzes",
     "at": [
      898.65,
      0.95,
      -0.25
     ]
    },
    {
     "kind": "msg:bzz bzz!",
     "from": "buzzes",
     "to": "smartphone",
     "at": [
      898.7,
      1.85,
      -0.2
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "nana",
    "dad",
    "mia",
    "sam"
   ],
   "size": "WS",
   "az": -30,
   "el": 14,
   "fov": 74,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 5,
   "el": 6,
   "fov": 52,
   "at": "basket",
   "dur": 1.6
  },
  {
   "shot": "hook",
   "subj": [
    "dad"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "even",
   "dur": 0.8
  },
  {
   "shot": "setup",
   "subj": [
    "mia"
   ],
   "size": "MCU",
   "az": 15,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "setup",
   "subj": [
    "dad"
   ],
   "size": "MCU",
   "az": -15,
   "el": 5,
   "fov": 46,
   "at": "grumbled",
   "move": "pan",
   "dur": 0.6
  },
  {
   "shot": "setup",
   "subj": [
    "sam"
   ],
   "size": "MCU",
   "az": 10,
   "el": 5,
   "fov": 46,
   "at": "counted",
   "move": "pan",
   "dur": 0.6
  },
  {
   "shot": "mid",
   "subj": [
    "dad",
    "mia",
    "sam"
   ],
   "size": "WS",
   "az": 35,
   "el": 12,
   "fov": 64,
   "push": 1.05
  },
  {
   "shot": "mid",
   "subj": [
    "mia"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "laughed",
   "dur": 1.4
  },
  {
   "shot": "turn",
   "subj": [
    "nana",
    "dad",
    "mia",
    "sam"
   ],
   "size": "WS",
   "az": -15,
   "el": 12,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "turn",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 25,
   "el": 6,
   "fov": 52,
   "at": "word",
   "dur": 2.4
  },
  {
   "shot": "payoff",
   "subj": [
    "nana",
    "dad",
    "mia",
    "sam"
   ],
   "size": "WS",
   "az": 30,
   "el": 12,
   "fov": 64
  },
  {
   "shot": "payoff",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 0,
   "el": 6,
   "fov": 52,
   "at": "buzzes",
   "dur": 1.6
  },
  {
   "shot": "payoff",
   "subj": [
    "nana",
    "mia"
   ],
   "size": "MS",
   "az": 25,
   "el": 6,
   "fov": 56,
   "at": "smartphone",
   "dur": 2.4
  }
 ],
 "emph": [
  "basket",
  "even",
  "hated",
  "talked",
  "nose",
  "hospital",
  "basket#2",
  "hers",
  "rule"
 ],
 "tod": {
  "hook": "nightIn",
  "setup": "nightIn",
  "mid": "nightIn",
  "turn": "winterIn",
  "payoff": "springIn"
 }
};
