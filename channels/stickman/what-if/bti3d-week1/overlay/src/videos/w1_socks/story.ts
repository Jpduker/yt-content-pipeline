// GENERATED from w1_socks.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_socks",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "laundry",
   "people": [
    {
     "who": "woman1",
     "at": [
      -20.4,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "lost",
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
   "place": "laundry",
   "people": [
    {
     "who": "woman1",
     "at": [
      -20.4,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "heart",
       "present",
       "happy"
      ],
      [
       "nobody",
       "shrug",
       "sad"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "teen1",
     "seq": [
      [
       0,
       "walk",
       "grin"
      ],
      [
       "laugh",
       "point",
       "grin"
      ],
      [
       "nobody",
       "walk",
       "smug"
      ]
     ],
     "gaze": "woman1",
     "path": [
      [
       0,
       -24.0,
       2.7
      ],
      [
       "laugh",
       -21.8,
       2.7
      ],
      [
       "laugh+1.2",
       -21.8,
       2.7
      ],
      [
       "nobody+1.5",
       -13.5,
       2.7
      ]
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "laundry",
   "people": [
    {
     "who": "woman1",
     "at": [
      -20.4,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "wife",
       "idle",
       "surprised"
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
       "sock",
       "present",
       "neutral"
      ],
      [
       "wife",
       "talk",
       "sad"
      ],
      [
       "lost",
       "idle",
       "sad"
      ]
     ],
     "gaze": "woman1",
     "path": [
      [
       0,
       -13.4,
       2.3
      ],
      [
       "door",
       -18.9,
       2.3
      ]
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "laundry",
   "people": [
    {
     "who": "woman1",
     "at": [
      -20.4,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "reaches",
       "point",
       "happy"
      ]
     ],
     "gaze": [
      -21.0,
      2.4,
      0.2
     ]
    },
    {
     "who": "pops",
     "at": [
      -18.9,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "sad"
      ],
      [
       "reaches",
       "idle",
       "surprised"
      ]
     ],
     "gaze": [
      -21.0,
      2.0,
      0.2
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "laundry",
   "people": [
    {
     "who": "woman1",
     "at": [
      -20.4,
      1.9
     ],
     "seq": [
      [
       0,
       "present",
       "happy"
      ],
      [
       "says",
       "talk",
       "happy"
      ],
      [
       "miss",
       "idle",
       "happy"
      ]
     ],
     "gaze": "pops"
    },
    {
     "who": "pops",
     "at": [
      -18.9,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "surprised"
      ],
      [
       "highest",
       "idle",
       "happy"
      ],
      [
       "miss",
       "idle",
       "happy"
      ]
     ],
     "gaze": "woman1"
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "woman1"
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
    "woman1"
   ],
   "size": "MS",
   "az": 10,
   "el": 5,
   "fov": 52,
   "at": "wall"
  },
  {
   "shot": "setup",
   "subj": [
    "woman1"
   ],
   "size": "MS",
   "az": 0,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "setup",
   "subj": [
    "teen1"
   ],
   "size": "MS",
   "az": 30,
   "el": 6,
   "fov": 52,
   "at": "laugh",
   "dur": 0.9
  },
  {
   "shot": "setup",
   "subj": [
    "woman1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 5,
   "fov": 46,
   "at": "nobody",
   "dur": 1.0
  },
  {
   "shot": "mid",
   "subj": [
    "woman1"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "mid",
   "subj": [
    "pops",
    "woman1"
   ],
   "size": "FS",
   "az": 0,
   "el": 8,
   "fov": 60,
   "at": "door"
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
   "at": "wife"
  },
  {
   "shot": "turn",
   "subj": [
    "woman1"
   ],
   "size": "MS",
   "az": 0,
   "el": 8,
   "fov": 54
  },
  {
   "shot": "turn",
   "subj": [
    "pops"
   ],
   "size": "MCU",
   "az": 0,
   "el": 4,
   "fov": 50,
   "at": "top"
  },
  {
   "shot": "payoff",
   "subj": [
    "woman1"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "payoff",
   "subj": [
    "woman1",
    "pops"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 56,
   "at": "because",
   "dur": 2.0
  }
 ],
 "emph": [
  "every",
  "thousands",
  "heart",
  "nobody",
  "striped",
  "wife",
  "top",
  "highest",
  "miss"
 ]
};
