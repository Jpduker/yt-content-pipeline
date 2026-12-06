// GENERATED from d12_three_flashes.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d12_three_flashes",
 "world": "bti2:roof,street,home",
 "shots": [
  {
   "name": "hook",
   "place": "roof",
   "people": [
    {
     "who": "theo",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "flashes",
       "point",
       "happy"
      ]
     ],
     "at": [
      1801.2,
      0.6
     ],
     "gaze": [
      1803.0,
      1.4,
      -12.2
     ],
     "view": "back"
    },
    {
     "who": "okoro",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      1803.0,
      -12.2
     ],
     "gaze": [
      1801.2,
      1.0,
      0.6
     ]
    }
   ],
   "props": [
    {
     "kind": "torch",
     "from": "flashes",
     "at": [
      1801.0,
      0.72,
      0.35
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "balcony",
   "people": [
    {
     "who": "okoro",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "back",
       "point",
       "happy"
      ],
      [
       "Three",
       "idle",
       "happy"
      ]
     ],
     "at": [
      1803.0,
      -12.2
     ],
     "gaze": [
      1801.2,
      1.0,
      0.6
     ]
    }
   ],
   "props": [
    {
     "kind": "torch2",
     "from": "back",
     "at": [
      1803.25,
      1.0,
      -11.95
     ]
    }
   ]
  },
  {
   "name": "met",
   "place": "roof2",
   "people": [
    {
     "who": "theo",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "okay",
       "proud",
       "happy"
      ]
     ],
     "at": [
      1801.2,
      0.6
     ],
     "gaze": [
      1803.0,
      1.4,
      -12.2
     ]
    },
    {
     "who": "okoro",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ]
     ],
     "at": [
      1803.0,
      -12.2
     ],
     "gaze": [
      1801.2,
      1.0,
      0.6
     ]
    }
   ],
   "props": [
    {
     "kind": "torch",
     "at": [
      1801.0,
      0.72,
      0.35
     ]
    },
    {
     "kind": "torch2",
     "at": [
      1803.25,
      1.0,
      -11.95
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "roofsnow",
   "people": [
    {
     "who": "theoW",
     "seq": [
      [
       0,
       "point",
       "neutral"
      ],
      [
       "Nothing",
       "idle",
       "worried"
      ],
      [
       "again",
       "point",
       "worried"
      ],
      [
       "dark",
       "idle",
       "shock"
      ]
     ],
     "at": [
      1801.2,
      0.6
     ],
     "gaze": [
      1803.0,
      1.4,
      -12.2
     ]
    }
   ],
   "props": [
    {
     "kind": "torch",
     "at": [
      1801.0,
      0.72,
      0.35
     ]
    },
    {
     "kind": "shade",
     "at": [
      1803.0,
      1.3,
      -12.9
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "street",
   "people": [
    {
     "who": "theoW",
     "seq": [
      [
       0,
       "walk",
       "worried"
      ],
      [
       "bangs",
       "push",
       "angry"
      ],
      [
       "opens",
       "idle",
       "surprised"
      ]
     ],
     "gaze": [
      30.9,
      1.2,
      0
     ],
     "path": [
      [
       0,
       24.4,
       15.0
      ],
      [
       "street",
       24.3,
       8.0
      ],
      [
       "bangs-0.4",
       30.3,
       1.0
      ]
     ],
     "pace": 1.9
    },
    {
     "who": "ladyA",
     "seq": [
      [
       0,
       "walk",
       "worried"
      ],
      [
       "opens",
       "point",
       "surprised"
      ]
     ],
     "gaze": "theoW",
     "path": [
      [
       0,
       36.0,
       1.6
      ],
      [
       "door",
       36.0,
       1.6
      ],
      [
       "opens",
       31.8,
       1.3
      ]
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "dinner",
   "people": [
    {
     "who": "okoro",
     "seq": [
      [
       0,
       "idle",
       "tired"
      ],
      [
       "okay",
       "idle",
       "happy"
      ],
      [
       "dinner",
       "cheer",
       "happy"
      ]
     ],
     "at": [
      895.45,
      -0.72
     ],
     "gaze": "theo",
     "sit": true
    },
    {
     "who": "theo",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "watching",
       "proud",
       "happy"
      ]
     ],
     "at": [
      897.35,
      -0.72
     ],
     "gaze": "okoro",
     "sit": true
    },
    {
     "who": "momF",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "dinner",
       "present",
       "happy"
      ]
     ],
     "gaze": "okoro",
     "path": [
      [
       0,
       901.8,
       0.8
      ],
      [
       "Sunday",
       901.8,
       0.8
      ],
      [
       "dinner",
       898.4,
       -0.3
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "torch",
     "at": [
      897.1,
      0.84,
      -1.3
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "theo"
   ],
   "size": "WS",
   "az": -20,
   "el": 12,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "hook",
   "subj": [
    "theo"
   ],
   "size": "MS",
   "az": 8,
   "el": 2,
   "fov": 44,
   "at": "flashes",
   "dur": 2.6
  },
  {
   "shot": "setup",
   "subj": [
    "okoro"
   ],
   "size": "MS",
   "az": 0,
   "el": 4,
   "fov": 50,
   "push": 1.06
  },
  {
   "shot": "met",
   "subj": [
    "theo"
   ],
   "size": "MS",
   "az": -15,
   "el": 6,
   "fov": 52
  },
  {
   "shot": "met",
   "subj": [
    "theo"
   ],
   "size": "MCU",
   "az": 20,
   "el": 5,
   "fov": 46,
   "at": "flashes",
   "dur": 1.8
  },
  {
   "shot": "mid",
   "subj": [
    "theoW"
   ],
   "size": "WS",
   "az": -20,
   "el": 14,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "mid",
   "subj": [
    "theoW"
   ],
   "size": "MCU",
   "az": 10,
   "el": 5,
   "fov": 44,
   "at": "Nothing#2",
   "dur": 2.0
  },
  {
   "shot": "turn",
   "subj": [
    "theoW"
   ],
   "size": "WS",
   "az": 30,
   "el": 22,
   "fov": 76,
   "push": 1.03
  },
  {
   "shot": "turn",
   "subj": [
    "theoW"
   ],
   "size": "WS",
   "az": 45,
   "el": 10,
   "fov": 62,
   "at": "frozen",
   "dur": 2.2
  },
  {
   "shot": "turn",
   "subj": [
    "theoW",
    "ladyA"
   ],
   "size": "MS",
   "az": 30,
   "el": 6,
   "fov": 56,
   "at": "bangs",
   "dur": 1.4
  },
  {
   "shot": "payoff",
   "subj": [
    "okoro",
    "theo"
   ],
   "size": "MS",
   "az": -25,
   "el": 8,
   "fov": 56
  },
  {
   "shot": "payoff",
   "subj": [
    "okoro",
    "theo",
    "momF"
   ],
   "size": "WS",
   "az": 30,
   "el": 10,
   "fov": 64,
   "at": "Sunday",
   "dur": 3.0
  },
  {
   "shot": "payoff",
   "subj": [
    "theo"
   ],
   "size": "MCU",
   "az": 0,
   "el": 5,
   "fov": 46,
   "at": "checks"
  }
 ],
 "emph": [
  "nine",
  "three",
  "back",
  "okay",
  "Nothing",
  "dark",
  "runs",
  "watching",
  "dinner"
 ],
 "tod": {
  "hook": "night",
  "setup": "night",
  "met": "night",
  "mid": "winterNight",
  "turn": "winterNight",
  "payoff": "duskIn"
 }
};
