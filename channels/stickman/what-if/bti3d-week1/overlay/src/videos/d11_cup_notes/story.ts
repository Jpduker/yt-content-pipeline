// GENERATED from d11_cup_notes.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d11_cup_notes",
 "world": "bti2:cafe,street",
 "shots": [
  {
   "name": "hook",
   "place": "cafe",
   "people": [
    {
     "who": "barista",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "sentence",
       "present",
       "happy"
      ]
     ],
     "at": [
      297.5,
      -4.2
     ],
     "gaze": "strangerA"
    },
    {
     "who": "strangerA",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      299.4,
      -1.9
     ],
     "gaze": "barista"
    },
    {
     "who": "ladyA",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "at": [
      300.8,
      -1.6
     ],
     "gaze": "barista"
    }
   ],
   "props": [
    {
     "kind": "cup",
     "at": [
      297.9,
      0.95,
      -3.0
     ]
    },
    {
     "kind": "msg:have a lovely day",
     "from": "cup",
     "at": [
      297.6,
      1.8,
      -3.4
     ]
    }
   ]
  },
  {
   "name": "setup",
   "place": "cafe",
   "people": [
    {
     "who": "barista",
     "seq": [
      [
       0,
       "present",
       "happy"
      ]
     ],
     "at": [
      297.5,
      -4.2
     ],
     "gaze": "strangerA"
    },
    {
     "who": "strangerA",
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "mum",
       "idle",
       "surprised"
      ]
     ],
     "at": [
      299.4,
      -1.9
     ],
     "gaze": "barista"
    },
    {
     "who": "ladyA",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "shoes",
       "idle",
       "happy"
      ],
      [
       "never",
       "shrug",
       "neutral"
      ]
     ],
     "at": [
      300.8,
      -1.6
     ],
     "gaze": "barista"
    }
   ],
   "props": [
    {
     "kind": "msg:You've got this.",
     "at": [
      298.3,
      1.55,
      -2.7
     ]
    },
    {
     "kind": "msg:Call your mum.",
     "from": "mum-0.2",
     "at": [
      299.7,
      1.9,
      -2.5
     ]
    },
    {
     "kind": "msg:Nice shoes.",
     "from": "shoes-0.2",
     "at": [
      300.4,
      1.6,
      -2.3
     ]
    }
   ]
  },
  {
   "name": "mid",
   "place": "cafe2",
   "people": [
    {
     "who": "barista",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "cup",
       "present",
       "happy"
      ]
     ],
     "at": [
      297.5,
      -4.2
     ],
     "gaze": "manG"
    },
    {
     "who": "manG",
     "seq": [
      [
       0,
       "tiredWalk",
       "tired"
      ],
      [
       "gets",
       "idle",
       "tired"
      ],
      [
       "okay",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "barista",
     "path": [
      [
       0,
       303.5,
       1.8
      ],
      [
       "tired",
       299.5,
       1.3
      ],
      [
       "coat",
       297.7,
       -1.9
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "cup",
     "path": [
      [
       0,
       297.6,
       0.95,
       -3.1
      ],
      [
       "gets",
       297.6,
       0.95,
       -3.1
      ],
      [
       "cup",
       297.7,
       1.0,
       -2.6
      ]
     ]
    },
    {
     "kind": "msg:It's okay to go home early.",
     "from": "says",
     "at": [
      298.25,
      1.5,
      -1.6
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "street",
   "people": [
    {
     "who": "manG",
     "seq": [
      [
       0,
       "tiredWalk",
       "tired"
      ],
      [
       "stops",
       "think",
       "neutral"
      ],
      [
       "twice",
       "idle",
       "sad"
      ],
      [
       "turns",
       "walk",
       "happy"
      ]
     ],
     "gaze": [
      -14.5,
      1.2,
      8
     ],
     "path": [
      [
       0,
       -21.0,
       2.4
      ],
      [
       "stops",
       -14.5,
       2.4
      ],
      [
       "turns+0.3",
       -14.5,
       2.4
      ],
      [
       "Home+0.6",
       -23.0,
       2.4
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "msg:It's okay to go home early.",
     "from": "stops",
     "to": "turns",
     "at": [
      -14.2,
      1.95,
      2.75
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "cafespring",
   "people": [
    {
     "who": "barista",
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "back",
       "idle",
       "surprised"
      ],
      [
       "Thank",
       "hug",
       "happy"
      ]
     ],
     "at": [
      297.5,
      -4.2
     ],
     "gaze": "manGS"
    },
    {
     "who": "manGS",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "orders",
       "talk",
       "happy"
      ],
      [
       "hands",
       "present",
       "happy"
      ]
     ],
     "gaze": "barista",
     "path": [
      [
       0,
       303.8,
       1.9
      ],
      [
       "back",
       299.8,
       1.4
      ],
      [
       "hand",
       298.0,
       -1.9
      ]
     ]
    },
    {
     "who": "girlG",
     "seq": [
      [
       0,
       "walk",
       "happy"
      ],
      [
       "chocolates",
       "bounce",
       "grin"
      ]
     ],
     "gaze": "barista",
     "path": [
      [
       0,
       302.8,
       2.2
      ],
      [
       "back+0.3",
       300.4,
       1.7
      ],
      [
       "hand+0.3",
       298.75,
       -1.75
      ]
     ]
    }
   ],
   "props": [
    {
     "kind": "msg:Thank you.",
     "from": "says",
     "at": [
      298.25,
      1.5,
      -3.3
     ]
    },
    {
     "kind": "cup",
     "from": "hands",
     "at": [
      297.85,
      0.95,
      -2.9
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "barista",
    "strangerA",
    "ladyA"
   ],
   "size": "MS",
   "az": 20,
   "el": 24,
   "fov": 72,
   "push": 1.06
  },
  {
   "shot": "hook",
   "subj": [
    "barista",
    "strangerA"
   ],
   "size": "MS",
   "az": -25,
   "el": 20,
   "fov": 68,
   "at": "sentence",
   "dur": 2.0
  },
  {
   "shot": "setup",
   "subj": [
    "strangerA",
    "ladyA"
   ],
   "size": "MS",
   "az": 30,
   "el": 8,
   "fov": 66
  },
  {
   "shot": "setup",
   "subj": [
    "ladyA"
   ],
   "size": "MS",
   "az": -65,
   "el": 6,
   "fov": 58,
   "at": "shoes",
   "dur": 1.6
  },
  {
   "shot": "mid",
   "subj": [
    "manG"
   ],
   "size": "MS",
   "az": 90,
   "el": 16,
   "fov": 66,
   "push": 1.05
  },
  {
   "shot": "mid",
   "subj": [
    "barista",
    "manG"
   ],
   "size": "MS",
   "az": 30,
   "el": 8,
   "fov": 58,
   "at": "gets",
   "dur": 1.6
  },
  {
   "shot": "mid",
   "subj": [
    "manG"
   ],
   "size": "MCU",
   "az": 15,
   "el": 5,
   "fov": 46,
   "at": "says",
   "dur": 1.8
  },
  {
   "shot": "turn",
   "subj": [
    "manG"
   ],
   "size": "WS",
   "az": -35,
   "el": 10,
   "fov": 64
  },
  {
   "shot": "turn",
   "subj": [
    "manG"
   ],
   "size": "MCU",
   "az": 15,
   "el": 4,
   "fov": 46,
   "at": "stops",
   "dur": 1.8
  },
  {
   "shot": "turn",
   "subj": [
    "manG"
   ],
   "size": "WS",
   "az": 40,
   "el": 12,
   "fov": 66,
   "at": "turns",
   "dur": 3.0
  },
  {
   "shot": "payoff",
   "subj": [
    "barista"
   ],
   "size": "MS",
   "az": 5,
   "el": 18,
   "fov": 62,
   "push": 1.04
  },
  {
   "shot": "payoff",
   "subj": [
    "manGS",
    "girlG"
   ],
   "size": "MS",
   "az": 30,
   "el": 20,
   "fov": 64,
   "at": "holding",
   "dur": 1.6
  },
  {
   "shot": "payoff",
   "subj": [
    "barista",
    "manGS"
   ],
   "size": "MS",
   "az": -15,
   "el": 12,
   "fov": 64,
   "at": "orders",
   "dur": 2.4
  },
  {
   "shot": "payoff",
   "subj": [
    "barista"
   ],
   "size": "MCU",
   "az": 78,
   "el": 13,
   "fov": 56,
   "at": "Thank"
  }
 ],
 "emph": [
  "sentence",
  "twice",
  "never",
  "home",
  "stops",
  "Home",
  "daughter",
  "Thank"
 ],
 "tod": {
  "hook": "winterIn",
  "setup": "winterIn",
  "mid": "winterIn",
  "turn": "winterNight",
  "payoff": "springIn"
 }
};
