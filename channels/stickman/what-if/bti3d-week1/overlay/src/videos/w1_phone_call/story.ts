// GENERATED from w1_phone_call.json by ifv_build.py - edit the spec, not this file.
import type {StoryData} from '../../engine/kits/ifverse/auto';
export const STORY: StoryData = {
 "id": "w1_phone_call",
 "world": "town2",
 "shots": [
  {
   "name": "hook",
   "place": "repair",
   "people": [
    {
     "who": "teen2",
     "at": [
      12.2,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "money",
       "cross",
       "smug"
      ],
      [
       "call",
       "present",
       "grin"
      ]
     ],
     "gaze": "cam"
    }
   ]
  },
  {
   "name": "setup",
   "place": "repair",
   "people": [
    {
     "who": "teen2",
     "at": [
      12.2,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "fixes",
       "think",
       "neutral"
      ],
      [
       "speaker",
       "point",
       "smug"
      ]
     ],
     "gaze": "cam"
    }
   ]
  },
  {
   "name": "mid",
   "place": "repair",
   "people": [
    {
     "who": "teen2",
     "at": [
      12.2,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "neutral"
      ],
      [
       "double",
       "idle",
       "smug"
      ],
      [
       "shakes",
       "cross",
       "smug"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "man1",
     "seq": [
      [
       0,
       "walk",
       "smug"
      ],
      [
       "fix",
       "point",
       "smug"
      ],
      [
       "double",
       "present",
       "smug"
      ],
      [
       "shakes",
       "idle",
       "shock"
      ]
     ],
     "gaze": "teen2",
     "path": [
      [
       0,
       17.5,
       2.3
      ],
      [
       "suit+0.4",
       13.7,
       2.3
      ]
     ]
    }
   ]
  },
  {
   "name": "turn",
   "place": "repair",
   "people": [
    {
     "who": "teen2",
     "at": [
      12.2,
      1.9
     ],
     "seq": [
      [
       0,
       "cross",
       "smug"
      ],
      [
       "quiet",
       "idle",
       "surprised"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "man1",
     "at": [
      13.7,
      2.3
     ],
     "seq": [
      [
       0,
       "idle",
       "smug"
      ],
      [
       "dials",
       "think",
       "smug"
      ],
      [
       "Dad",
       "talk",
       "neutral"
      ],
      [
       "quiet",
       "idle",
       "sad"
      ]
     ],
     "gaze": [
      15.5,
      1.4,
      6.0
     ]
    }
   ]
  },
  {
   "name": "payoff",
   "place": "later",
   "people": [
    {
     "who": "teen2",
     "at": [
      12.2,
      1.9
     ],
     "seq": [
      [
       0,
       "idle",
       "happy"
      ],
      [
       "fixed",
       "present",
       "happy"
      ],
      [
       "still",
       "idle",
       "happy"
      ]
     ],
     "gaze": "man1"
    },
    {
     "who": "man1",
     "at": [
      14.4,
      2.6
     ],
     "seq": [
      [
       0,
       "talk",
       "happy"
      ],
      [
       "still",
       "think",
       "happy"
      ]
     ],
     "gaze": [
      11.0,
      1.4,
      1.2
     ]
    }
   ]
  }
 ],
 "cams": [
  {
   "shot": "hook",
   "subj": [
    "teen2"
   ],
   "size": "WS",
   "az": 0,
   "el": 4,
   "fov": 70,
   "push": 1.04
  },
  {
   "shot": "hook",
   "subj": [
    "teen2"
   ],
   "size": "MS",
   "az": 10,
   "el": 5,
   "fov": 52,
   "at": "charges#2"
  },
  {
   "shot": "setup",
   "subj": [
    "teen2"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46
  },
  {
   "shot": "setup",
   "subj": [
    "teen2"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 52,
   "at": "speaker"
  },
  {
   "shot": "mid",
   "subj": [
    "teen2"
   ],
   "size": "MS",
   "az": 15,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "mid",
   "subj": [
    "man1",
    "teen2"
   ],
   "size": "FS",
   "az": -60,
   "el": 16,
   "fov": 70,
   "at": "suit"
  },
  {
   "shot": "mid",
   "subj": [
    "man1"
   ],
   "size": "MCU",
   "az": 0,
   "el": 14,
   "fov": 54,
   "at": "fix"
  },
  {
   "shot": "mid",
   "subj": [
    "teen2"
   ],
   "size": "MCU",
   "az": -10,
   "el": 5,
   "fov": 46,
   "at": "shakes"
  },
  {
   "shot": "turn",
   "subj": [
    "man1"
   ],
   "size": "MS",
   "az": 20,
   "el": 6,
   "fov": 54
  },
  {
   "shot": "turn",
   "subj": [
    "man1"
   ],
   "size": "MCU",
   "az": 20,
   "el": 4,
   "fov": 46,
   "at": "quiet",
   "dur": 2.0
  },
  {
   "shot": "payoff",
   "subj": [
    "man1",
    "teen2"
   ],
   "size": "FS",
   "az": -70,
   "el": 12,
   "fov": 60,
   "push": 1.05
  }
 ],
 "emph": [
  "money",
  "call",
  "year",
  "speaker",
  "double",
  "Dad",
  "quiet",
  "forty",
  "still"
 ]
};
