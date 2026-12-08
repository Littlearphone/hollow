/**
 * 速通路线的房间级路径点。
 * 由 Pharloom 地图的房间连通数据生成：场景中心换算到当前裁剪地图坐标。
 * 路径排除钟道、商队等非步行连接；车站跳转与迷瘴内部另行虚线表示。
 */
export const SPEEDRUN_VIA = {
  "start>boneBottom": [],
  "boneBottom>dash": [
    [
      700.1,
      1323
    ],
    [
      731.7,
      1323
    ],
    [
      887.2,
      1345.8
    ],
    [
      1004.2,
      1338.1
    ],
    [
      1125.3,
      1345.3
    ],
    [
      1234.5,
      1347.9
    ],
    [
      1291.1,
      1327.3
    ]
  ],
  "dash>fourthChorus": [
    [
      1477.8,
      1307.1
    ],
    [
      1493.2,
      1307
    ],
    [
      1591.7,
      1305
    ],
    [
      1705.2,
      1307
    ],
    [
      1767.4,
      1345
    ]
  ],
  "fourthChorus>farFieldsStation": [
    [
      1767.4,
      1345
    ]
  ],
  "bellhartStation>bellhart": [],
  "bellhart>cling": [
    [
      1040.5,
      1122
    ],
    [
      960.8,
      1093.9
    ],
    [
      927.2,
      1040
    ],
    [
      872.2,
      1011.9
    ]
  ],
  "cling>widow": [
    [
      872.2,
      1011.9
    ],
    [
      927.2,
      1040
    ],
    [
      960.8,
      1093.9
    ],
    [
      1040.5,
      1122
    ]
  ],
  "widow>sinner": [
    [
      1176.3,
      1095.4
    ],
    [
      1266.9,
      1116.8
    ],
    [
      1289.8,
      1061.4
    ],
    [
      1336.1,
      1029.8
    ],
    [
      1396.6,
      1054.7
    ],
    [
      1457.3,
      990.7
    ],
    [
      1519.7,
      1009.5
    ],
    [
      1610.3,
      971.1
    ],
    [
      1688.4,
      931.5
    ],
    [
      1700.8,
      868.8
    ],
    [
      1854,
      869.3
    ]
  ],
  "sinner>mist": [
    [
      1854,
      869.3
    ],
    [
      1564.4,
      864.8
    ]
  ],
  "mist>phantom": [],
  "phantom>cogwork": [
    [
      1610.2,
      705.4
    ],
    [
      1540.3,
      685.2
    ],
    [
      1478.5,
      613.7
    ],
    [
      1415.7,
      557.5
    ],
    [
      1415.7,
      526.9
    ],
    [
      1430.8,
      418.4
    ]
  ],
  "cogwork>trobbio": [
    [
      1430.8,
      418.4
    ],
    [
      1415.7,
      526.9
    ],
    [
      1415.7,
      557.5
    ]
  ],
  "trobbio>clawline": [
    [
      1540.3,
      685.2
    ],
    [
      1478.3,
      773.3
    ],
    [
      1368,
      745.4
    ],
    [
      1364.8,
      785.5
    ],
    [
      1420.2,
      798.9
    ]
  ],
  "clawline>upgrade": [
    [
      1420.2,
      798.9
    ],
    [
      1364.8,
      785.5
    ],
    [
      1281,
      792.2
    ],
    [
      1229.7,
      815
    ],
    [
      1184.9,
      808.3
    ],
    [
      1108.9,
      846.3
    ],
    [
      1180.5,
      874
    ],
    [
      1240.7,
      885.1
    ],
    [
      1227.3,
      924.4
    ],
    [
      1350.4,
      934.7
    ],
    [
      1336.1,
      1029.8
    ],
    [
      1289.8,
      1061.4
    ],
    [
      1266.9,
      1116.8
    ],
    [
      1176.3,
      1095.4
    ]
  ],
  "upgrade>bellhartStationReturn": [],
  "cityStation>highHalls": [
    [
      1415.7,
      557.5
    ],
    [
      1415.7,
      526.9
    ],
    [
      1430.8,
      418.4
    ],
    [
      1295.1,
      413.7
    ],
    [
      1204.4,
      419.9
    ]
  ],
  "highHalls>cradle": [
    [
      1204.4,
      419.9
    ],
    [
      1295.1,
      413.7
    ],
    [
      1302.3,
      220.1
    ],
    [
      1367,
      155.7
    ],
    [
      1292.3,
      162.8
    ]
  ],
  "cradle>end": [],
  "widow>lastJudge": [
    [
      1040.5,
      1122
    ],
    [
      960.8,
      1093.9
    ],
    [
      877.5,
      1089.9
    ],
    [
      812.6,
      1114.3
    ],
    [
      762.4,
      1072.1
    ],
    [
      646.8,
      1111.3
    ],
    [
      585.1,
      1067.9
    ],
    [
      593.9,
      1027.3
    ],
    [
      394.2,
      1021.9
    ],
    [
      519.5,
      916.2
    ],
    [
      609.5,
      805.2
    ]
  ],
  "lastJudge>cogwork": [
    [
      765,
      772.8
    ],
    [
      839.1,
      741
    ],
    [
      886.6,
      722.8
    ],
    [
      933.7,
      676.3
    ],
    [
      947.8,
      609.1
    ],
    [
      1075.5,
      610.8
    ],
    [
      1167.1,
      566.4
    ],
    [
      1123.5,
      490.8
    ],
    [
      1204.4,
      419.9
    ]
  ],
  "widow>shellwoodStation": [
    [
      1040.5,
      1122
    ],
    [
      960.8,
      1093.9
    ],
    [
      877.5,
      1089.9
    ],
    [
      812.6,
      1114.3
    ],
    [
      762.4,
      1072.1
    ]
  ],
  "blastedStepsStation>lastJudge": [
    [
      519.5,
      916.2
    ],
    [
      609.5,
      805.2
    ]
  ],
  "farFieldsStation>bellhartStation": [],
  "bellhartStationReturn>cityStation": [],
  "shellwoodStation>blastedStepsStation": []
}

export const SPEEDRUN_VIA_META = {
  "start>boneBottom": {
    "path": [
      "Tut_01",
      "Bonetown"
    ]
  },
  "boneBottom>dash": {
    "path": [
      "Bonetown",
      "Bone_01",
      "Bone_01c",
      "Bone_02",
      "Bone_16",
      "Bone_09",
      "Dock_08",
      "Dock_01",
      "Bone_East_05"
    ]
  },
  "dash>fourthChorus": {
    "path": [
      "Bone_East_05",
      "Bone_East_04b",
      "Bone_East_04",
      "Bone_East_15",
      "Bone_East_17",
      "Bone_East_07",
      "Bone_East_08"
    ]
  },
  "fourthChorus>farFieldsStation": {
    "path": [
      "Bone_East_08",
      "Bone_East_07",
      "Bellway_03"
    ]
  },
  "bellhartStation>bellhart": {
    "path": [
      "Belltown"
    ]
  },
  "bellhart>cling": {
    "path": [
      "Belltown",
      "Belltown_07",
      "Shellwood_01",
      "Shellwood_01b",
      "Shellwood_20",
      "Shellwood_10"
    ]
  },
  "cling>widow": {
    "path": [
      "Shellwood_10",
      "Shellwood_20",
      "Shellwood_01b",
      "Shellwood_01",
      "Belltown_07",
      "Belltown"
    ]
  },
  "widow>sinner": {
    "path": [
      "Belltown",
      "Belltown_06",
      "Greymoor_08",
      "Greymoor_07",
      "Greymoor_06",
      "Greymoor_05",
      "Greymoor_04",
      "Greymoor_03",
      "Dust_01",
      "Dust_02",
      "Dust_05",
      "Dust_06",
      "Dust_11"
    ]
  },
  "sinner>mist": {
    "path": [
      "Dust_11",
      "Dust_06",
      "Dust_05"
    ]
  },
  "mist>phantom": {
    "special": true
  },
  "phantom>cogwork": {
    "path": [
      "Organ_01",
      "Library_12",
      "Library_11",
      "Bellway_City",
      "Song_20",
      "Song_20b",
      "Song_25",
      "Cog_Dancers"
    ]
  },
  "cogwork>trobbio": {
    "path": [
      "Cog_Dancers",
      "Song_25",
      "Song_20b",
      "Song_20",
      "Library_13"
    ]
  },
  "trobbio>clawline": {
    "path": [
      "Library_13",
      "Library_11",
      "Library_11b",
      "Under_17",
      "Under_18",
      "Under_19c",
      "Under_19b"
    ]
  },
  "clawline>upgrade": {
    "path": [
      "Under_19b",
      "Under_19c",
      "Under_18",
      "Under_13",
      "Under_10",
      "Under_05",
      "Under_23",
      "Wisp_09",
      "Wisp_05",
      "Wisp_02",
      "Wisp_04",
      "Greymoor_06",
      "Greymoor_07",
      "Greymoor_08",
      "Belltown_06",
      "Belltown"
    ]
  },
  "upgrade>bellhartStationReturn": {
    "path": [
      "Belltown"
    ]
  },
  "cityStation>highHalls": {
    "path": [
      "Bellway_City",
      "Song_20",
      "Song_20b",
      "Song_25",
      "Cog_Dancers",
      "Hang_07",
      "Hang_06"
    ]
  },
  "highHalls>cradle": {
    "path": [
      "Hang_06",
      "Hang_07",
      "Cog_Dancers",
      "Song_Tower_01",
      "Tube_Hub",
      "Cradle_01",
      "Cradle_02"
    ]
  },
  "cradle>end": {
    "path": [
      "Cradle_02",
      "Cradle_03"
    ]
  },
  "widow>lastJudge": {
    "path": [
      "Belltown",
      "Belltown_07",
      "Shellwood_01",
      "Shellwood_02",
      "Shellwood_16",
      "Shellwood_03",
      "Shellwood_04b",
      "Shellwood_04c",
      "Shellwood_08",
      "Coral_19",
      "Coral_03",
      "Coral_32",
      "Coral_Judge_Arena"
    ]
  },
  "lastJudge>cogwork": {
    "path": [
      "Coral_Judge_Arena",
      "Coral_10",
      "Song_19_entrance",
      "Song_01c",
      "Song_01",
      "Song_01b",
      "Song_02",
      "Song_05",
      "Song_11",
      "Hang_07",
      "Cog_Dancers"
    ]
  },
  "widow>shellwoodStation": {
    "path": [
      "Belltown",
      "Belltown_07",
      "Shellwood_01",
      "Shellwood_02",
      "Shellwood_16",
      "Shellwood_03",
      "Shellwood_19"
    ]
  },
  "blastedStepsStation>lastJudge": {
    "path": [
      "Bellway_08",
      "Coral_03",
      "Coral_32",
      "Coral_Judge_Arena"
    ]
  },
  "farFieldsStation>bellhartStation": {
    "special": true
  },
  "bellhartStationReturn>cityStation": {
    "special": true
  },
  "shellwoodStation>blastedStepsStation": {
    "special": true
  }
}
