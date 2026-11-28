// GENERATED from d01a_mum_bells.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "d01a_mum_bells",
 "world": "city",
 "shots": [
  {
   "name": "hook",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "fake"
      ]
     ],
     "gaze": "cam"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.3
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mum"
    }
   ],
   "props": [
    {
     "kind": "bell",
     "at": [
      2.7,
      1.62,
      5.25
     ],
     "from": "bell"
    }
   ]
  },
  {
   "name": "count",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "talk",
       "fake"
      ],
      [
       "Ding#3",
       "idle",
       "happy"
      ]
     ],
     "talk": [
      0,
      "Ding#3"
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      0.9,
      6.3
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mum"
    }
   ],
   "props": [
    {
     "kind": "bell",
     "at": [
      2.45,
      1.6,
      5.3
     ],
     "from": "Ding"
    },
    {
     "kind": "bell",
     "at": [
      2.95,
      1.7,
      5.3
     ],
     "from": "Ding#2"
    },
    {
     "kind": "bell",
     "at": [
      2.7,
      1.82,
      5.3
     ],
     "from": "Ding#3"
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
      6.3
     ],
     "seq": [
      [
       0,
       "think",
       "worried"
      ]
     ],
     "gaze": "mum"
    },
    {
     "who": "mum",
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
     ]
    }
   ]
  },
  {
   "name": "bench",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "path": [
      [
       0,
       0.9,
       6.3
      ],
      [
       "ask",
       1.75,
       6.0
      ]
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "Mum",
       "talk",
       "worried"
      ]
     ],
     "talk": [
      "Mum",
      "end"
     ],
     "gaze": "mum"
    },
    {
     "who": "mum",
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
     ],
     "gaze": "you"
    }
   ]
  },
  {
   "name": "answer",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "fake"
      ]
     ],
     "talk": [
      "fine-0.1",
      "fine+0.5"
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      1.8,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mum"
    }
   ],
   "props": [
    {
     "kind": "bell",
     "at": [
      2.7,
      1.62,
      5.3
     ],
     "from": "Ding"
    }
   ]
  },
  {
   "name": "sit",
   "place": "overlook",
   "people": [
    {
     "who": "you",
     "at": [
      1.8,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ]
     ],
     "gaze": "mum"
    },
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "tired"
      ]
     ]
    }
   ]
  },
  {
   "name": "truth",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "tired"
      ],
      [
       "tired",
       "slump",
       "sad"
      ]
     ],
     "talk": [
      "tired-0.2",
      "end"
     ],
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      1.8,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "worried"
      ]
     ],
     "gaze": "mum"
    }
   ]
  },
  {
   "name": "silence",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
     "at": [
      2.7,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "slump",
       "closed"
      ]
     ]
    },
    {
     "who": "you",
     "at": [
      1.8,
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
     "gaze": "mum"
    }
   ]
  },
  {
   "name": "end",
   "place": "overlook",
   "people": [
    {
     "who": "mum",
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
     "gaze": "you"
    },
    {
     "who": "you",
     "at": [
      1.8,
      5.2
     ],
     "sit": true,
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "Who",
       "idle",
       "neutral"
      ]
     ],
     "gaze": "cam"
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "mum"
   ],
   "size": "MS",
   "az": 8,
   "el": 4,
   "fov": 42,
   "push": 1.05
  },
  {
   "shot": "hook",
   "at": "mum",
   "subj": [
    "mum"
   ],
   "size": "MCU",
   "az": 6,
   "el": 3,
   "fov": 40,
   "move": "dolly"
  },
  {
   "shot": "count",
   "subj": [
    "mum"
   ],
   "size": "MCU",
   "az": 3,
   "el": 3,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "count",
   "at": "Ding#3",
   "subj": [
    "mum"
   ],
   "size": "CU",
   "az": -6,
   "el": 2,
   "fov": 38,
   "move": "dolly"
  },
  {
   "shot": "you",
   "subj": [
    "you"
   ],
   "size": "MS",
   "az": 14,
   "el": 4,
   "fov": 42,
   "move": "arc"
  },
  {
   "shot": "bench",
   "subj": [
    "you",
    "mum"
   ],
   "size": "FS",
   "az": 4,
   "el": 6,
   "fov": 48,
   "move": "pullpush"
  },
  {
   "shot": "bench",
   "at": "okay",
   "subj": [
    "you"
   ],
   "size": "MCU",
   "az": 18,
   "el": 3,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "answer",
   "subj": [
    "mum"
   ],
   "size": "MCU",
   "az": 0,
   "el": 3,
   "fov": 40,
   "move": "arc"
  },
  {
   "shot": "answer",
   "at": "fine",
   "subj": [
    "mum"
   ],
   "size": "CU",
   "az": 0,
   "el": 2,
   "fov": 36,
   "move": "dolly"
  },
  {
   "shot": "sit",
   "subj": [
    "you",
    "mum"
   ],
   "size": "FS",
   "az": 0,
   "el": 6,
   "fov": 48,
   "move": "pullpush"
  },
  {
   "shot": "truth",
   "subj": [
    "mum"
   ],
   "size": "MCU",
   "az": 14,
   "el": 2,
   "fov": 38,
   "move": "arc"
  },
  {
   "shot": "truth",
   "at": "dad",
   "subj": [
    "mum"
   ],
   "size": "CU",
   "az": 10,
   "el": 2,
   "fov": 36,
   "move": "dolly"
  },
  {
   "shot": "silence",
   "subj": [
    "you",
    "mum"
   ],
   "size": "FS",
   "az": 0,
   "el": 10,
   "fov": 60,
   "move": "pullpush"
  },
  {
   "shot": "end",
   "subj": [
    "you",
    "mum"
   ],
   "size": "MS",
   "az": -8,
   "el": 4,
   "fov": 44,
   "move": "arc"
  },
  {
   "shot": "end",
   "at": "stayed",
   "subj": [
    "you",
    "mum"
   ],
   "size": "MCU",
   "az": -4,
   "el": 3,
   "fov": 40,
   "move": "dolly",
   "push": 1.05
  }
 ],
 "emph": [
  "bell",
  "forty-one",
  "ding",
  "tired",
  "truth",
  "stayed"
 ]
};
