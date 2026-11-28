// GENERATED from d03a_dad_minutes.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d03a_dad_minutes",
 "world": "city",
 "shots": [
  {
   "name": "hook",
   "place": "overlook",
   "people": [
    {
     "who": "dad",
     "at": [
      2.3,
      6.1
     ],
     "seq": [
      [
       0,
       "proud",
       "smug"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "dad"
    }
   ]
  },
  {
   "name": "save",
   "place": "overlook",
   "people": [
    {
     "who": "dad",
     "at": [
      2.3,
      6.1
     ],
     "seq": [
      [
       0,
       "cross",
       "smug"
      ],
      [
       "saves",
       "proud",
       "happy"
      ]
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "dad"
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
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "slump",
       "tired"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "dad",
     "at": [
      2.3,
      6.1
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ]
    }
   ]
  },
  {
   "name": "bus",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "goodbye-0.2",
       "wave",
       "happy"
      ]
     ],
     "gaze": "dad"
    },
    {
     "who": "dad",
     "at": [
      2.3,
      6.1
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ]
     ],
     "gaze": "you"
    }
   ],
   "props": [
    {
     "kind": "gift",
     "at": [
      0.45,
      0.13,
      6.7
     ]
    },
    {
     "kind": "bus",
     "path": [
      [
       0,
       -30,
       0,
       11.6
      ],
      [
       "pulls+0.8",
       -3.0,
       0,
       11.6
      ]
     ]
    }
   ]
  },
  {
   "name": "pause",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "wave",
       "happy"
      ]
     ],
     "gaze": "dad"
    },
    {
     "who": "dad",
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "Except",
       "idle",
       "happy"
      ]
     ],
     "gaze": "you",
     "path": [
      [
       0,
       2.3,
       6.1
      ],
      [
       "Except",
       2.3,
       6.1
      ],
      [
       "end",
       1.3,
       6.3
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "gift",
     "at": [
      0.45,
      0.13,
      6.7
     ]
    },
    {
     "kind": "bus",
     "at": [
      -3.0,
      0,
      11.6
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      -0.6,
      2.4,
      7.4
     ]
    }
   ]
  },
  {
   "name": "hug",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "wave",
       "happy"
      ]
     ]
    },
    {
     "who": "dad",
     "at": [
      1.3,
      6.3
     ],
     "seq": [
      [
       0,
       "hug",
       "closed"
      ]
     ],
     "dir": -1
    }
   ],
   "props": [
    {
     "kind": "gift",
     "at": [
      0.45,
      0.13,
      6.7
     ]
    },
    {
     "kind": "bus",
     "at": [
      -3.0,
      0,
      11.6
     ]
    },
    {
     "kind": "pigeon",
     "at": [
      -0.6,
      2.4,
      7.4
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
      0.9,
      6.35
     ],
     "seq": [
      [
       0,
       "hug",
       "closed"
      ],
      [
       "What",
       "hug",
       "happy"
      ]
     ],
     "gaze": "cam",
     "dir": 1
    },
    {
     "who": "dad",
     "at": [
      1.3,
      6.3
     ],
     "seq": [
      [
       0,
       "hug",
       "closed"
      ]
     ],
     "dir": -1
    }
   ],
   "props": [
    {
     "kind": "gift",
     "at": [
      0.45,
      0.13,
      6.7
     ]
    },
    {
     "kind": "bus",
     "at": [
      -3.0,
      0,
      11.6
     ]
    }
   ]
  }
 ],
 "freezes": [
  {
   "shot": "pause",
   "from": "stops-0.1",
   "shotTo": "hug",
   "to": "hug",
   "tail": 0.8,
   "movers": [
    "dad"
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "dad"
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
    "dad"
   ],
   "size": "MCU",
   "az": 4,
   "el": 3,
   "fov": 40,
   "at": "his",
   "move": "dolly"
  },
  {
   "shot": "save",
   "subj": [
    "dad",
    "you"
   ],
   "size": "FS",
   "az": 0,
   "el": 6,
   "fov": 48,
   "move": "pullpush"
  },
  {
   "shot": "save",
   "subj": [
    "dad"
   ],
   "size": "MCU",
   "az": 10,
   "el": 3,
   "fov": 40,
   "at": "saves",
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
   "shot": "bus",
   "subj": [
    "you",
    "dad"
   ],
   "size": "FS",
   "az": 30,
   "el": 6,
   "fov": 54,
   "move": "arc"
  },
  {
   "shot": "bus",
   "subj": [
    "you",
    "prop:lane"
   ],
   "size": "FS",
   "az": 105,
   "el": 14,
   "fov": 66,
   "at": "pulls",
   "move": "arc"
  },
  {
   "shot": "bus",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 29,
   "el": 4,
   "fov": 42,
   "at": "goodbye",
   "move": "dolly"
  },
  {
   "shot": "pause",
   "subj": [
    "you",
    "dad"
   ],
   "size": "FS",
   "az": 20,
   "el": 10,
   "fov": 58,
   "move": "pullpush",
   "track": 6
  },
  {
   "shot": "pause",
   "subj": [
    "dad"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 42,
   "at": "Except",
   "move": "dolly"
  },
  {
   "shot": "hug",
   "subj": [
    "you",
    "dad"
   ],
   "size": "MS",
   "az": 6,
   "el": 4,
   "fov": 44,
   "move": "arc"
  },
  {
   "shot": "hug",
   "subj": [
    "you",
    "dad"
   ],
   "size": "MCU",
   "az": 2,
   "el": 3,
   "fov": 40,
   "at": "hug",
   "move": "dolly",
   "push": 1.05
  },
  {
   "shot": "end",
   "subj": [
    "you",
    "dad"
   ],
   "size": "MS",
   "az": -4,
   "el": 4,
   "fov": 44,
   "move": "pullpush"
  }
 ],
 "camProps": {
  "lane": [
   [
    -3.0,
    1.6,
    11.6
   ],
   [
    3.0,
    1.5,
    1.3
   ]
  ]
 },
 "emph": [
  "one",
  "minute",
  "nine",
  "thousand",
  "hug",
  "stops"
 ],
 "waivers": [
  {
   "key": "hug",
   "kind": "LOGIC",
   "why": "the hug"
  },
  {
   "key": "end",
   "kind": "LOGIC",
   "why": "the hug"
  },
  {
   "key": "pause",
   "kind": "LOGIC",
   "why": "Dad walks into the hug"
  }
 ]
};
