// GENERATED from w1_paper.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_paper",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "deli",
   "people": [
    {
     "who": "dad",
     "at": [
      3.1,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "newspaper",
       "present",
       "neutral"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "nana",
     "at": [
      -1.0,
      2.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      8,
      1.2,
      6
     ],
     "sit": true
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
       "shop",
       "idle",
       "neutral"
      ],
      [
       "newspaper",
       "present",
       "neutral"
      ]
     ],
     "gaze": "dad",
     "path": [
      [
       0,
       9.0,
       2.2
      ],
      [
       "same#2",
       4.6,
       2.3
      ]
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "deli",
   "people": [
    {
     "who": "dad",
     "at": [
      3.1,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "paper",
       "present",
       "neutral"
      ],
      [
       "nod",
       "idle",
       "neutral"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "pops",
     "at": [
      4.6,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "coin",
       "present",
       "neutral"
      ],
      [
       "nod",
       "idle",
       "neutral"
      ],
      [
       "conversation",
       "idle",
       "sad"
      ]
     ],
     "gaze": "dad"
    },
    {
     "who": "nana",
     "at": [
      -1.0,
      2.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      8,
      1.2,
      6
     ],
     "sit": true
    }
   ]
  },
  {
   "name": "mid",
   "place": "deli",
   "people": [
    {
     "who": "dad",
     "at": [
      3.1,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "says",
       "talk",
       "sad"
      ],
      [
       "last",
       "shrug",
       "sad"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "pops",
     "at": [
      4.6,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "shutting",
       "idle",
       "shock"
      ],
      [
       "last",
       "idle",
       "sad"
      ]
     ],
     "gaze": "dad"
    },
    {
     "who": "nana",
     "at": [
      -1.0,
      2.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      8,
      1.2,
      6
     ],
     "sit": true
    }
   ]
  },
  {
   "name": "turn",
   "place": "deli",
   "people": [
    {
     "who": "dad",
     "at": [
      3.1,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ]
     ],
     "gaze": [
      8,
      1.2,
      2.2
     ]
    },
    {
     "who": "nana",
     "at": [
      -1.0,
      2.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      8,
      1.2,
      6
     ],
     "sit": true
    },
    {
     "who": "pops",
     "seq": [
      [
       0,
       "present",
       "sad"
      ],
      [
       "walks",
       "walk",
       "sad"
      ]
     ],
     "gaze": "dad",
     "path": [
      [
       0,
       4.6,
       2.3
      ],
      [
       "walks",
       4.6,
       2.3
      ],
      [
       "word+1.2",
       9.5,
       2.2
      ]
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "monday",
   "people": [
    {
     "who": "dad",
     "at": [
      3.1,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "hands",
       "present",
       "happy"
      ],
      [
       "tomorrow",
       "idle",
       "happy"
      ],
      [
       "talk",
       "talk",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "pops",
     "at": [
      4.6,
      2.3
     ],
     "seq": [
      [
       0,
       "slump",
       "sad"
      ],
      [
       "hands",
       "idle",
       "surprised"
      ],
      [
       "tomorrow",
       "idle",
       "happy"
      ],
      [
       "talk",
       "talk",
       "happy"
      ]
     ],
     "gaze": "dad"
    },
    {
     "who": "nana",
     "at": [
      -1.0,
      2.1
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": [
      8,
      1.2,
      6
     ],
     "sit": true
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "dad"
   ],
   "size": "FS",
   "az": -30,
   "el": 16,
   "fov": 62,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "pops",
    "dad"
   ],
   "size": "FS",
   "az": 15,
   "el": 8,
   "fov": 60,
   "at": "same#2"
  },
  {
   "shot": "setup",
   "subj": [
    "pops",
    "dad"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 56
  },
  {
   "shot": "setup",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50,
   "at": "never"
  },
  {
   "shot": "mid",
   "subj": [
    "dad"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "mid",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50,
   "at": "last"
  },
  {
   "shot": "turn",
   "subj": [
    "dad"
   ],
   "size": "MS",
   "az": 10,
   "el": 5,
   "fov": 52
  },
  {
   "shot": "payoff",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50
  },
  {
   "shot": "payoff",
   "subj": [
    "dad"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "hands"
  },
  {
   "shot": "payoff",
   "subj": [
    "dad",
    "pops"
   ],
   "size": "MS",
   "az": 30,
   "el": 6,
   "fov": 56,
   "at": "first",
   "dur": 2.0
  }
 ],
 "emph": [
  "forty",
  "every",
  "nod",
  "never",
  "last",
  "Monday",
  "nothing",
  "coffee",
  "talk"
 ]
};
