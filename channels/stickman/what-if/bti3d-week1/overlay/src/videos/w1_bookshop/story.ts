// GENERATED from w1_bookshop.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_bookshop",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "books",
   "people": [
    {
     "who": "nana",
     "at": [
      28.0,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "story",
       "present",
       "smug"
      ]
     ],
     "gaze": "cam"
    }
   ]
  },
  {
   "name": "setup",
   "place": "books",
   "people": [
    {
     "who": "nana",
     "at": [
      28.0,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "listens",
       "idle",
       "happy"
      ],
      [
       "nods",
       "idle",
       "happy"
      ],
      [
       "hands",
       "present",
       "happy"
      ]
     ],
     "gaze": "teen1"
    },
    {
     "who": "teen1",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "loud",
       "talk",
       "grin"
      ],
      [
       "sad",
       "talk",
       "sad"
      ],
      [
       "embarrassing",
       "shrug",
       "shock"
      ],
      [
       "hands",
       "idle",
       "happy"
      ]
     ],
     "gaze": "nana",
     "path": [
      [
       0,
       33.0,
       2.3
      ],
      [
       "true",
       29.4,
       2.3
      ]
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "books",
   "people": [
    {
     "who": "nana",
     "at": [
      28.0,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "nothing",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "kid1"
    },
    {
     "who": "kid1",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "have",
       "slump",
       "sad"
      ],
      [
       "nothing#2",
       "shrug",
       "sad"
      ]
     ],
     "gaze": "nana",
     "path": [
      [
       0,
       33.0,
       2.3
      ],
      [
       "boy",
       29.3,
       2.3
      ]
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "books",
   "people": [
    {
     "who": "nana",
     "at": [
      28.0,
      1.9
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
       "later",
       "idle",
       "smug"
      ]
     ],
     "gaze": "kid1"
    },
    {
     "who": "kid1",
     "at": [
      29.3,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "hands",
       "idle",
       "surprised"
      ],
      [
       "later",
       "bounce",
       "happy"
      ]
     ],
     "gaze": "nana"
    }
   ]
  },
  {
   "name": "payoff",
   "place": "later",
   "people": [
    {
     "who": "nana",
     "at": [
      28.0,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "holding",
       "idle",
       "surprised"
      ],
      [
       "page",
       "idle",
       "happy"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "seq": [
      [
       0,
       "walk",
       "neutral"
      ],
      [
       "holding",
       "present",
       "happy"
      ],
      [
       "later",
       "idle",
       "happy"
      ]
     ],
     "gaze": "nana",
     "path": [
      [
       0,
       33.0,
       2.3
      ],
      [
       "back",
       29.4,
       2.3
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
    "nana"
   ],
   "size": "WS",
   "az": 0,
   "el": -6,
   "fov": 66,
   "push": 1.04
  },
  {
   "shot": "hook",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 10,
   "el": 5,
   "fov": 52,
   "at": "pay"
  },
  {
   "shot": "setup",
   "subj": [
    "teen1",
    "nana"
   ],
   "size": "FS",
   "az": 0,
   "el": 8,
   "fov": 60
  },
  {
   "shot": "setup",
   "subj": [
    "teen1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50,
   "at": "funny"
  },
  {
   "shot": "setup",
   "subj": [
    "nana"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "listens"
  },
  {
   "shot": "mid",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "mid",
   "subj": [
    "kid1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 52,
   "at": "have"
  },
  {
   "shot": "turn",
   "subj": [
    "nana"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "turn",
   "subj": [
    "kid1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 52,
   "at": "later"
  },
  {
   "shot": "payoff",
   "subj": [
    "nana"
   ],
   "size": "MS",
   "az": 10,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "payoff",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50,
   "at": "holding"
  },
  {
   "shot": "payoff",
   "subj": [
    "nana",
    "you"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 56,
   "at": "first",
   "dur": 2.0
  }
 ],
 "emph": [
  "money",
  "story",
  "true",
  "nothing",
  "anyway",
  "later",
  "twenty",
  "own",
  "later"
 ]
};
