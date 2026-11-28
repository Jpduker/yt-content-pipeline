// GENERATED from d01d_nana_hugs.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d01d_nana_hugs",
 "world": "city",
 "shots": [
  {
   "name": "hook",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "you",
     "at": [
      0.6,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "nana"
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ],
     "from": "count"
    }
   ]
  },
  {
   "name": "book",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "think",
       "happy"
      ]
     ],
     "gaze": [
      2.95,
      0.42,
      5.62
     ]
    },
    {
     "who": "you",
     "at": [
      0.6,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ]
    }
   ]
  },
  {
   "name": "you",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      0.6,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "stopped",
       "slump",
       "sad"
      ]
     ],
     "gaze": "nana"
    },
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ]
    }
   ]
  },
  {
   "name": "bus",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "sad"
      ]
     ],
     "gaze": [
      2.95,
      0.42,
      5.62
     ]
    },
    {
     "who": "you",
     "at": [
      0.6,
      6.5
     ],
     "seq": [
      [
       0,
       "idle",
       "worried"
      ]
     ],
     "gaze": "nana"
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ]
    }
   ]
  },
  {
   "name": "walk",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "path": [
      [
       0,
       0.6,
       6.5
      ],
      [
       "hug",
       2.35,
       5.6
      ]
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "hug",
       "hug",
       "closed"
      ]
     ],
     "gaze": "nana",
     "pace": 1.3,
     "dir": 1
    },
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "hug+0.3",
       "hug",
       "closed"
      ]
     ],
     "gaze": "you",
     "dir": -1
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ]
    }
   ]
  },
  {
   "name": "count",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "cheer",
       "grin"
      ],
      [
       "laughs",
       "think",
       "happy"
      ]
     ],
     "gaze": [
      2.95,
      0.42,
      5.62
     ]
    },
    {
     "who": "you",
     "at": [
      2.35,
      5.6
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "nana"
    }
   ],
   "props": [
    {
     "kind": "letter",
     "at": [
      2.95,
      0.42,
      5.62
     ]
    }
   ]
  },
  {
   "name": "end",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "hug",
       "closed"
      ]
     ],
     "gaze": "you",
     "dir": -1
    },
    {
     "who": "you",
     "at": [
      2.35,
      5.6
     ],
     "seq": [
      [
       0,
       "hug",
       "closed"
      ],
      [
       "Who",
       "idle",
       "happy"
      ]
     ],
     "gaze": "cam",
     "dir": 1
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
   "size": "MS",
   "az": 6,
   "el": 5,
   "fov": 44,
   "push": 1.05
  },
  {
   "shot": "hook",
   "at": "count",
   "subj": [
    "nana"
   ],
   "size": "MCU",
   "az": 4,
   "el": 4,
   "fov": 40,
   "move": "dolly"
  },
  {
   "shot": "book",
   "subj": [
    "nana",
    "prop:book"
   ],
   "size": "MS",
   "az": 20,
   "el": 14,
   "fov": 42,
   "move": "arc"
  },
  {
   "shot": "you",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": -10,
   "el": 3,
   "fov": 42,
   "move": "arc"
  },
  {
   "shot": "you",
   "at": "stopped",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": -6,
   "el": 2,
   "fov": 40,
   "move": "dolly"
  },
  {
   "shot": "bus",
   "subj": [
    "nana",
    "you"
   ],
   "size": "FS",
   "az": 2,
   "el": 8,
   "fov": 52,
   "move": "pullpush"
  },
  {
   "shot": "walk",
   "subj": [
    "you",
    "nana"
   ],
   "size": "FS",
   "az": -8,
   "el": 6,
   "fov": 50,
   "move": "arc",
   "track": 6
  },
  {
   "shot": "walk",
   "at": "hug",
   "subj": [
    "you",
    "nana"
   ],
   "size": "MS",
   "az": 10,
   "el": 4,
   "fov": 44,
   "move": "dolly"
  },
  {
   "shot": "count",
   "subj": [
    "nana"
   ],
   "size": "MCU",
   "az": 12,
   "el": 4,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "end",
   "subj": [
    "you",
    "nana"
   ],
   "size": "MS",
   "az": 11,
   "el": 4,
   "fov": 44,
   "move": "pullpush"
  },
  {
   "shot": "end",
   "at": "yours",
   "subj": [
    "you",
    "nana"
   ],
   "size": "MCU",
   "az": 15,
   "el": 3,
   "fov": 40,
   "move": "dolly",
   "push": 1.05
  }
 ],
 "camProps": {
  "book": [
   [
    2.95,
    0.42,
    5.62
   ],
   0.2
  ]
 },
 "emph": [
  "minute",
  "notebook",
  "fifteen",
  "march",
  "hug",
  "seven"
 ],
 "waivers": [
  {
   "key": "walk",
   "kind": "LOGIC",
   "why": "the hug: bodies touch on purpose"
  },
  {
   "key": "count",
   "kind": "LOGIC",
   "why": "standing in the hug"
  },
  {
   "key": "end",
   "kind": "LOGIC",
   "why": "the hug"
  }
 ]
};
