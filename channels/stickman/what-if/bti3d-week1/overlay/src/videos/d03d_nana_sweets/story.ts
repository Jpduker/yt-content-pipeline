// GENERATED from d03d_nana_sweets.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d03d_nana_sweets",
 "world": "city",
 "shots": [
  {
   "name": "hook",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.6,
      5.2
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "gaze": "cam",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "sweet",
     "at": [
      2.88,
      0.62,
      5.5
     ],
     "from": "sweet"
    }
   ]
  },
  {
   "name": "years",
   "place": "overlook",
   "people": [
    {
     "who": "nana",
     "at": [
      2.6,
      5.2
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "gaze": "man1",
     "sit": true
    },
    {
     "who": "kid1",
     "at": [
      1.7,
      6.1
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "Kids",
       "bounce",
       "grin"
      ]
     ],
     "gaze": "nana"
    },
    {
     "who": "man1",
     "at": [
      3.6,
      6.2
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "cried",
       "idle",
       "happy"
      ]
     ],
     "gaze": "nana"
    }
   ],
   "props": [
    {
     "kind": "sweet",
     "at": [
      3.4,
      0.62,
      6.3
     ],
     "from": "suit"
    },
    {
     "kind": "sweet",
     "at": [
      1.9,
      0.5,
      6.25
     ],
     "from": "Kids"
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
      6.4
     ],
     "seq": [
      [
       0,
       "cross",
       "smirk"
      ]
     ],
     "gaze": "nana"
    },
    {
     "who": "nana",
     "at": [
      2.6,
      5.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "you",
     "sit": true
    }
   ]
  },
  {
   "name": "bad",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      1.6,
      5.2
     ],
     "seq": [
      [
       0,
       "slump",
       "sad"
      ]
     ],
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "bus",
     "path": [
      [
       0,
       -2.0,
       0,
       11.6
      ],
      [
       "bench",
       30,
       0,
       11.6
      ]
     ]
    }
   ]
  },
  {
   "name": "stranger",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      1.6,
      5.2
     ],
     "seq": [
      [
       0,
       "slump",
       "sad"
      ]
     ],
     "sit": true
    },
    {
     "who": "woman1",
     "at": [
      2.7,
      5.2
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "hands",
       "present",
       "happy"
      ]
     ],
     "gaze": "you",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "sweet",
     "at": [
      2.2,
      0.55,
      5.5
     ],
     "from": "hands"
    }
   ]
  },
  {
   "name": "reveal",
   "place": "overlook",
   "people": [
    {
     "who": "woman1",
     "at": [
      2.7,
      5.2
     ],
     "seq": [
      [
       0,
       "talk",
       "happy"
      ]
     ],
     "gaze": "you",
     "sit": true,
     "talk": [
      0,
      "end"
     ]
    },
    {
     "who": "you",
     "at": [
      1.6,
      5.2
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ]
     ],
     "gaze": "woman1",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "sweet",
     "at": [
      1.85,
      0.5,
      5.5
     ]
    }
   ]
  },
  {
   "name": "end",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      1.6,
      5.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "cam",
     "sit": true
    },
    {
     "who": "woman1",
     "at": [
      2.7,
      5.2
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "gaze": "you",
     "sit": true
    }
   ],
   "props": [
    {
     "kind": "sweet",
     "at": [
      1.85,
      0.5,
      5.5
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
   "size": "MS",
   "az": 6,
   "el": 4,
   "fov": 44,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "nana",
    "prop:sweet"
   ],
   "size": "MCU",
   "az": 4,
   "el": 4,
   "fov": 40,
   "at": "sweet",
   "move": "dolly"
  },
  {
   "shot": "years",
   "subj": [
    "nana",
    "kid1",
    "man1"
   ],
   "size": "FS",
   "az": 4,
   "el": 6,
   "fov": 54,
   "move": "pullpush"
  },
  {
   "shot": "years",
   "subj": [
    "nana",
    "man1"
   ],
   "size": "MS",
   "az": 14,
   "el": 4,
   "fov": 44,
   "at": "suit",
   "move": "arc"
  },
  {
   "shot": "you",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": -12,
   "el": 3,
   "fov": 42,
   "move": "arc"
  },
  {
   "shot": "bad",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 6,
   "el": 4,
   "fov": 46,
   "move": "pullpush"
  },
  {
   "shot": "bad",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 0,
   "el": 2,
   "fov": 40,
   "at": "cry",
   "move": "dolly"
  },
  {
   "shot": "stranger",
   "subj": [
    "you",
    "woman1"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 46,
   "move": "pullpush"
  },
  {
   "shot": "stranger",
   "subj": [
    "you",
    "woman1"
   ],
   "size": "MCU",
   "az": 6,
   "el": 3,
   "fov": 42,
   "at": "hands",
   "move": "dolly"
  },
  {
   "shot": "reveal",
   "subj": [
    "woman1"
   ],
   "size": "MCU",
   "az": 12,
   "el": 3,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "reveal",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": -10,
   "el": 3,
   "fov": 40,
   "at": "Twenty",
   "move": "arc"
  },
  {
   "shot": "end",
   "subj": [
    "you",
    "woman1"
   ],
   "size": "MS",
   "az": -4,
   "el": 4,
   "fov": 44,
   "move": "pullpush"
  }
 ],
 "camProps": {
  "sweet": [
   [
    2.88,
    0.62,
    5.5
   ],
   0.2
  ],
  "lane": [
   [
    -1.0,
    1.6,
    11.6
   ],
   [
    2.5,
    1.5,
    1.3
   ]
  ]
 },
 "emph": [
  "sweet",
  "thirty",
  "worst",
  "twenty",
  "rule"
 ]
};
