import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  // =========================================================================
  // LEVEL 1: OPPO CITY (Brick rooftops, moving platforms, secret brick alcove)
  // =========================================================================
  {
    id: 'oppo-city',
    index: 1,
    name: 'OPPO City',
    subtitle: 'Brick rooftops, billboards & moving sky-lifts',
    theme: 'city',
    timeLimit: 140,
    width: 3400,
    height: 540,
    spawn: { x: 80, y: 400 },
    goal: { x: 3240, y: 340, w: 56, h: 120 },
    platforms: [
      // Starting plaza
      { id: 'c-g1', x: 0, y: 460, w: 620, h: 80, kind: 'brick' },
      { id: 'c-p1', x: 260, y: 380, w: 120, h: 20, kind: 'oneway' },
      { id: 'c-p2', x: 420, y: 310, w: 120, h: 20, kind: 'oneway' },

      // Gap 1 (110px) -> Second rooftop block
      { id: 'c-g2', x: 730, y: 460, w: 560, h: 80, kind: 'brick' },
      { id: 'c-p3', x: 860, y: 375, w: 140, h: 24, kind: 'brick' },
      { id: 'c-p4', x: 1050, y: 295, w: 130, h: 20, kind: 'oneway' },
      // High rooftop secret step
      { id: 'c-p5', x: 1210, y: 225, w: 150, h: 20, kind: 'oneway' },

      // Mid-city pit with moving platform
      {
        id: 'c-m1',
        x: 1370,
        y: 390,
        w: 110,
        h: 22,
        kind: 'moving',
        moveAxis: 'x',
        moveRange: 130,
        moveSpeed: 1.5,
      },

      // Central brick plaza with secret sub-alcove!
      { id: 'c-g3', x: 1620, y: 460, w: 660, h: 80, kind: 'brick' },
      { id: 'c-wall-top', x: 1760, y: 330, w: 340, h: 28, kind: 'brick' },
      // False brick wall hiding secret room on the right of the plaza
      { id: 'c-secret-cover', x: 2060, y: 358, w: 40, h: 102, kind: 'secret_cover' },
      { id: 'c-secret-back', x: 2240, y: 330, w: 40, h: 130, kind: 'brick' },
      { id: 'c-secret-roof', x: 2100, y: 330, w: 180, h: 28, kind: 'brick' },

      // Upper overpass above central plaza
      { id: 'c-p6', x: 1640, y: 365, w: 90, h: 20, kind: 'oneway' },
      { id: 'c-p7', x: 1860, y: 245, w: 140, h: 20, kind: 'oneway' },

      // Vertical elevator platform
      {
        id: 'c-m2',
        x: 2360,
        y: 350,
        w: 110,
        h: 22,
        kind: 'moving',
        moveAxis: 'y',
        moveRange: 90,
        moveSpeed: 1.8,
      },

      // Rooftop stretch to finish
      { id: 'c-g4', x: 2540, y: 380, w: 320, h: 160, kind: 'brick' },
      { id: 'c-p8', x: 2660, y: 295, w: 120, h: 20, kind: 'oneway' },

      // Moving bridge before final tower
      {
        id: 'c-m3',
        x: 2930,
        y: 380,
        w: 110,
        h: 22,
        kind: 'moving',
        moveAxis: 'x',
        moveRange: 80,
        moveSpeed: 2.0,
      },

      // Final Signal Tower terrace
      { id: 'c-g5', x: 3110, y: 460, w: 290, h: 80, kind: 'brick' },
    ],
    spikes: [
      { id: 'c-s1', x: 960, y: 444, w: 48, h: 16 },
      { id: 'c-s2', x: 1920, y: 444, w: 48, h: 16 },
      { id: 'c-s3', x: 2740, y: 364, w: 48, h: 16 },
    ],
    enemies: [
      {
        id: 'c-e1',
        x: 470,
        y: 428,
        w: 30,
        h: 32,
        minX: 350,
        maxX: 580,
        speed: 85,
        kind: 'bugbot',
        stompable: true,
      },
      {
        id: 'c-e2',
        x: 1100,
        y: 428,
        w: 30,
        h: 32,
        minX: 1020,
        maxX: 1250,
        speed: 95,
        kind: 'bugbot',
        stompable: true,
      },
      {
        id: 'c-e3',
        x: 1910,
        y: 298,
        w: 30,
        h: 32,
        minX: 1775,
        maxX: 2050,
        speed: 100,
        kind: 'bugbot',
        stompable: true,
      },
      {
        id: 'c-e4',
        x: 2610,
        y: 348,
        w: 30,
        h: 32,
        minX: 2550,
        maxX: 2710,
        speed: 90,
        kind: 'bugbot',
        stompable: true,
      },
    ],
    pickups: [
      // Intro arc phones
      { id: 'c-k1', x: 280, y: 342, kind: 'phone' },
      { id: 'c-k2', x: 325, y: 342, kind: 'phone' },
      { id: 'c-k3', x: 465, y: 272, kind: 'phone' },
      { id: 'c-k4', x: 665, y: 385, kind: 'phone' },
      // Second rooftop
      { id: 'c-k5', x: 910, y: 335, kind: 'phone' },
      { id: 'c-k6', x: 1100, y: 255, kind: 'phone' },
      // Flagship #1 (high rooftop)
      { id: 'c-f1', x: 1275, y: 175, kind: 'flagship' },
      // Moving platform coins
      { id: 'c-k7', x: 1465, y: 340, kind: 'phone' },
      { id: 'c-k8', x: 1515, y: 340, kind: 'phone' },
      // Overpass
      { id: 'c-k9', x: 1890, y: 205, kind: 'phone' },
      { id: 'c-k10', x: 1940, y: 205, kind: 'phone' },
      { id: 'c-h1', x: 1680, y: 328, kind: 'heart' },
      // Secret alcove Flagship #2 & bonus phones
      { id: 'c-k11', x: 2125, y: 418, kind: 'phone', inSecret: true },
      { id: 'c-k12', x: 2165, y: 418, kind: 'phone', inSecret: true },
      { id: 'c-f2', x: 2205, y: 408, kind: 'flagship', inSecret: true },
      // Rooftop stretch
      { id: 'c-k13', x: 2410, y: 270, kind: 'phone' },
      { id: 'c-f3', x: 2715, y: 245, kind: 'flagship' },
      { id: 'c-k14', x: 2990, y: 330, kind: 'phone' },
      { id: 'c-k15', x: 3150, y: 418, kind: 'phone' },
    ],
    secrets: [
      {
        id: 'c-sec-1',
        x: 2100,
        y: 358,
        w: 140,
        h: 102,
        label: 'Metro Brick Vault',
      },
    ],
    decorations: [
      { x: 140, y: 460, kind: 'sign', label: 'OPPO CITY' },
      { x: 780, y: 460, kind: 'billboard', label: 'FIND X10 PRO' },
      { x: 1660, y: 460, kind: 'bush' },
      { x: 2560, y: 380, kind: 'antenna' },
    ],
  },

  // =========================================================================
  // LEVEL 2: CLOUD CIRCUIT (Floating platforms, Wind Gusts, high Nimbus secret)
  // =========================================================================
  {
    id: 'cloud-circuit',
    index: 2,
    name: 'Cloud Circuit',
    subtitle: 'Floating sky-decks & rising wind gusts',
    theme: 'cloud',
    timeLimit: 150,
    width: 3600,
    height: 540,
    spawn: { x: 80, y: 390 },
    goal: { x: 3440, y: 270, w: 56, h: 120 },
    platforms: [
      { id: 'cl-g1', x: 0, y: 450, w: 360, h: 90, kind: 'solid' },
      { id: 'cl-p1', x: 430, y: 410, w: 140, h: 24, kind: 'solid' },
      { id: 'cl-p2', x: 640, y: 350, w: 140, h: 24, kind: 'solid' },

      // First wind gust landing zone
      { id: 'cl-p3', x: 850, y: 440, w: 140, h: 24, kind: 'solid' },
      { id: 'cl-p4', x: 1020, y: 230, w: 180, h: 24, kind: 'solid' },
      { id: 'cl-p5', x: 1270, y: 280, w: 150, h: 24, kind: 'solid' },

      // Mid-level cloud bridge with moving glider
      {
        id: 'cl-m1',
        x: 1480,
        y: 340,
        w: 120,
        h: 22,
        kind: 'moving',
        moveAxis: 'x',
        moveRange: 120,
        moveSpeed: 1.6,
      },

      // Central Wind Spire -> leads to Secret High Nimbus Island!
      { id: 'cl-p6', x: 1740, y: 420, w: 220, h: 26, kind: 'solid' },
      // Secret high cloud island
      { id: 'cl-sec-1', x: 1820, y: 125, w: 260, h: 24, kind: 'oneway' },
      // Normal lower path
      { id: 'cl-p7', x: 2040, y: 370, w: 200, h: 24, kind: 'solid' },
      { id: 'cl-p8', x: 2320, y: 310, w: 180, h: 24, kind: 'solid' },

      // Third wind updraft canyon
      { id: 'cl-p9', x: 2580, y: 430, w: 150, h: 24, kind: 'solid' },
      { id: 'cl-p10', x: 2770, y: 200, w: 180, h: 24, kind: 'solid' },
      {
        id: 'cl-m2',
        x: 3020,
        y: 260,
        w: 120,
        h: 22,
        kind: 'moving',
        moveAxis: 'y',
        moveRange: 80,
        moveSpeed: 1.9,
      },

      // Goal terrace
      { id: 'cl-g2', x: 3250, y: 390, w: 350, h: 150, kind: 'solid' },
    ],
    windZones: [
      { id: 'cl-w1', x: 870, y: 160, w: 96, h: 280, forceY: -1950 },
      { id: 'cl-w2', x: 1850, y: 90, w: 100, h: 330, forceY: -2050 },
      { id: 'cl-w3', x: 2605, y: 140, w: 96, h: 290, forceY: -1980 },
    ],
    spikes: [
      { id: 'cl-s1', x: 1110, y: 214, w: 40, h: 16 },
      { id: 'cl-s2', x: 2120, y: 354, w: 44, h: 16 },
      { id: 'cl-s3', x: 3320, y: 374, w: 40, h: 16 },
    ],
    enemies: [
      {
        id: 'cl-e1',
        x: 680,
        y: 318,
        w: 32,
        h: 32,
        minX: 645,
        maxX: 748,
        speed: 75,
        kind: 'skydrone',
        stompable: true,
      },
      {
        id: 'cl-e2',
        x: 1310,
        y: 248,
        w: 32,
        h: 32,
        minX: 1275,
        maxX: 1388,
        speed: 85,
        kind: 'skydrone',
        stompable: true,
      },
      {
        id: 'cl-e3',
        x: 1800,
        y: 388,
        w: 32,
        h: 32,
        minX: 1750,
        maxX: 1925,
        speed: 95,
        kind: 'skydrone',
        stompable: true,
      },
      {
        id: 'cl-e4',
        x: 2380,
        y: 278,
        w: 32,
        h: 32,
        minX: 2325,
        maxX: 2465,
        speed: 90,
        kind: 'skydrone',
        stompable: true,
      },
      {
        id: 'cl-e5',
        x: 2820,
        y: 168,
        w: 32,
        h: 32,
        minX: 2775,
        maxX: 2915,
        speed: 95,
        kind: 'skydrone',
        stompable: true,
      },
    ],
    pickups: [
      { id: 'cl-k1', x: 470, y: 370, kind: 'phone' },
      { id: 'cl-k2', x: 520, y: 370, kind: 'phone' },
      { id: 'cl-k3', x: 700, y: 310, kind: 'phone' },
      { id: 'cl-k4', x: 915, y: 310, kind: 'phone' },
      { id: 'cl-k5', x: 915, y: 240, kind: 'phone' },
      { id: 'cl-f1', x: 1055, y: 180, kind: 'flagship' },
      { id: 'cl-k6', x: 1560, y: 290, kind: 'phone' },
      { id: 'cl-h1', x: 1775, y: 382, kind: 'heart' },
      // Secret high Nimbus Island
      { id: 'cl-k7', x: 1955, y: 85, kind: 'phone', inSecret: true },
      { id: 'cl-k8', x: 2000, y: 85, kind: 'phone', inSecret: true },
      { id: 'cl-f2', x: 2045, y: 75, kind: 'flagship', inSecret: true },
      // Lower route
      { id: 'cl-k9', x: 2075, y: 330, kind: 'phone' },
      { id: 'cl-k10', x: 2400, y: 270, kind: 'phone' },
      { id: 'cl-k11', x: 2650, y: 290, kind: 'phone' },
      { id: 'cl-f3', x: 2880, y: 150, kind: 'flagship' },
      { id: 'cl-k12', x: 3080, y: 195, kind: 'phone' },
      { id: 'cl-k13', x: 3290, y: 350, kind: 'phone' },
    ],
    secrets: [
      {
        id: 'cl-sec-zone',
        x: 1820,
        y: 60,
        w: 260,
        h: 90,
        label: 'Nimbus Sky Sanctuary',
      },
    ],
    decorations: [
      { x: 130, y: 450, kind: 'sign', label: 'CLOUD CIRCUIT' },
      { x: 480, y: 410, kind: 'cloud_prop' },
      { x: 2380, y: 310, kind: 'cloud_prop' },
      { x: 3270, y: 390, kind: 'antenna' },
    ],
  },

  // =========================================================================
  // LEVEL 3: JUNGLE SIGNAL (Springy mushrooms, vines, hidden root tunnel)
  // =========================================================================
  {
    id: 'jungle-signal',
    index: 3,
    name: 'Jungle Signal',
    subtitle: 'Springy mushrooms, vines & hidden root paths',
    theme: 'jungle',
    timeLimit: 150,
    width: 3600,
    height: 540,
    spawn: { x: 80, y: 400 },
    goal: { x: 3430, y: 340, w: 56, h: 120 },
    platforms: [
      { id: 'j-g1', x: 0, y: 460, w: 580, h: 80, kind: 'solid' },
      // Spring mushroom 1
      { id: 'j-mush1', x: 430, y: 440, w: 56, h: 20, kind: 'mushroom', bounceVy: -850 },
      // Treetop canopy reachable via mushroom
      { id: 'j-p1', x: 540, y: 240, w: 220, h: 22, kind: 'oneway' },
      // Lower jungle floor
      { id: 'j-g2', x: 680, y: 460, w: 540, h: 80, kind: 'solid' },
      // Vine crossing platforms
      { id: 'j-p2', x: 1320, y: 360, w: 150, h: 24, kind: 'solid' },
      { id: 'j-p3', x: 1640, y: 330, w: 180, h: 24, kind: 'solid' },

      // Mid-jungle plateau with secret subterranean root tunnel!
      { id: 'j-g3', x: 1890, y: 460, w: 720, h: 80, kind: 'solid' },
      { id: 'j-roof', x: 2040, y: 330, w: 380, h: 28, kind: 'solid' },
      { id: 'j-sec-cover', x: 2040, y: 358, w: 36, h: 102, kind: 'secret_cover' },
      { id: 'j-sec-end', x: 2384, y: 358, w: 36, h: 102, kind: 'secret_cover' },
      // Mushroom to reach upper canopy above the secret tunnel
      { id: 'j-mush2', x: 1940, y: 440, w: 56, h: 20, kind: 'mushroom', bounceVy: -820 },
      { id: 'j-p4', x: 2150, y: 220, w: 180, h: 22, kind: 'oneway' },

      // Final vine & mushroom run
      { id: 'j-p5', x: 2680, y: 420, w: 160, h: 24, kind: 'solid' },
      { id: 'j-mush3', x: 2770, y: 400, w: 56, h: 20, kind: 'mushroom', bounceVy: -840 },
      { id: 'j-p6', x: 2940, y: 240, w: 200, h: 22, kind: 'oneway' },
      { id: 'j-g4', x: 3220, y: 460, w: 380, h: 80, kind: 'solid' },
    ],
    vines: [
      { id: 'j-v1', x: 1275, y: 140, h: 240 },
      { id: 'j-v2', x: 1555, y: 120, h: 240 },
      { id: 'j-v3', x: 3175, y: 130, h: 250 },
    ],
    spikes: [
      { id: 'j-s1', x: 860, y: 444, w: 48, h: 16 },
      { id: 'j-s2', x: 1070, y: 444, w: 48, h: 16 },
      { id: 'j-s3', x: 2490, y: 444, w: 48, h: 16 },
    ],
    enemies: [
      {
        id: 'j-e1',
        x: 260,
        y: 428,
        w: 32,
        h: 32,
        minX: 190,
        maxX: 390,
        speed: 85,
        kind: 'beetle',
        stompable: true,
      },
      {
        id: 'j-e2',
        x: 740,
        y: 428,
        w: 32,
        h: 32,
        minX: 690,
        maxX: 840,
        speed: 95,
        kind: 'beetle',
        stompable: true,
      },
      {
        id: 'j-e3',
        x: 2150,
        y: 298,
        w: 32,
        h: 32,
        minX: 2050,
        maxX: 2380,
        speed: 105,
        kind: 'beetle',
        stompable: true,
      },
      {
        id: 'j-e4',
        x: 3000,
        y: 208,
        w: 32,
        h: 32,
        minX: 2945,
        maxX: 3105,
        speed: 95,
        kind: 'beetle',
        stompable: true,
      },
    ],
    pickups: [
      { id: 'j-k1', x: 220, y: 420, kind: 'phone' },
      { id: 'j-k2', x: 455, y: 310, kind: 'phone' },
      { id: 'j-k3', x: 590, y: 200, kind: 'phone' },
      { id: 'j-f1', x: 695, y: 190, kind: 'flagship' },
      { id: 'j-k4', x: 960, y: 420, kind: 'phone' },
      { id: 'j-k5', x: 1275, y: 240, kind: 'phone' },
      { id: 'j-k6', x: 1555, y: 220, kind: 'phone' },
      { id: 'j-h1', x: 1730, y: 292, kind: 'heart' },
      // Secret root tunnel Flagship #2
      { id: 'j-k7', x: 2130, y: 420, kind: 'phone', inSecret: true },
      { id: 'j-k8', x: 2180, y: 420, kind: 'phone', inSecret: true },
      { id: 'j-f2', x: 2245, y: 410, kind: 'flagship', inSecret: true },
      // Upper canopy above tunnel
      { id: 'j-k9', x: 2200, y: 180, kind: 'phone' },
      { id: 'j-k10', x: 2260, y: 180, kind: 'phone' },
      // Final section Flagship #3
      { id: 'j-k11', x: 2795, y: 280, kind: 'phone' },
      { id: 'j-f3', x: 3020, y: 190, kind: 'flagship' },
      { id: 'j-k12', x: 3290, y: 420, kind: 'phone' },
    ],
    secrets: [
      {
        id: 'j-sec-1',
        x: 2080,
        y: 358,
        w: 300,
        h: 102,
        label: 'Overgrown Root Hollow',
      },
    ],
    decorations: [
      { x: 135, y: 460, kind: 'sign', label: 'JUNGLE SIGNAL' },
      { x: 710, y: 460, kind: 'bush' },
      { x: 1910, y: 460, kind: 'bush' },
      { x: 3260, y: 460, kind: 'antenna' },
    ],
  },

  // =========================================================================
  // LEVEL 4: NEON LAB (Conveyors, blinking light bridges, timed laser doors)
  // =========================================================================
  {
    id: 'neon-lab',
    index: 4,
    name: 'Neon Lab',
    subtitle: 'Conveyor belts, light bridges & timed laser gates',
    theme: 'lab',
    timeLimit: 160,
    width: 3800,
    height: 540,
    spawn: { x: 80, y: 400 },
    goal: { x: 3620, y: 340, w: 56, h: 120 },
    platforms: [
      // Entrance bay
      { id: 'l-g1', x: 0, y: 460, w: 480, h: 80, kind: 'solid' },
      // Forward conveyor belt
      {
        id: 'l-cv1',
        x: 540,
        y: 440,
        w: 280,
        h: 24,
        kind: 'conveyor',
        conveyorSpeed: 120,
      },
      // Blinking light bridges over hazard trench
      {
        id: 'l-bl1',
        x: 890,
        y: 410,
        w: 130,
        h: 18,
        kind: 'blink',
        blinkPeriod: 2.6,
        blinkOffset: 0,
      },
      {
        id: 'l-bl2',
        x: 1080,
        y: 365,
        w: 130,
        h: 18,
        kind: 'blink',
        blinkPeriod: 2.6,
        blinkOffset: 0.9,
      },
      // Switch & Timed Laser Gate Chamber 1
      { id: 'l-g2', x: 1270, y: 460, w: 620, h: 80, kind: 'solid' },
      { id: 'l-p1', x: 1330, y: 370, w: 130, h: 20, kind: 'oneway' },
      { id: 'l-p2', x: 1510, y: 290, w: 140, h: 20, kind: 'oneway' },
      { id: 'l-wall1', x: 1710, y: 190, w: 40, h: 140, kind: 'solid' },

      // Reverse conveyor challenge + Flagship #2 high route
      {
        id: 'l-cv2',
        x: 1970,
        y: 420,
        w: 300,
        h: 24,
        kind: 'conveyor',
        conveyorSpeed: -115,
      },
      { id: 'l-p3', x: 2060, y: 295, w: 160, h: 20, kind: 'oneway' },

      // Secret Server Vent chamber behind false panel
      { id: 'l-g3', x: 2350, y: 460, w: 560, h: 80, kind: 'solid' },
      { id: 'l-sec-roof', x: 2540, y: 325, w: 280, h: 26, kind: 'solid' },
      { id: 'l-sec-cover', x: 2540, y: 351, w: 36, h: 109, kind: 'secret_cover' },
      { id: 'l-sec-back', x: 2790, y: 325, w: 36, h: 135, kind: 'solid' },
      { id: 'l-p4', x: 2400, y: 365, w: 100, h: 20, kind: 'oneway' },

      // Final Light-Bridge & Timed Gate Sprint
      {
        id: 'l-bl3',
        x: 2980,
        y: 410,
        w: 130,
        h: 18,
        kind: 'blink',
        blinkPeriod: 2.4,
        blinkOffset: 0.4,
      },
      { id: 'l-g4', x: 3170, y: 460, w: 630, h: 80, kind: 'solid' },
      { id: 'l-wall2', x: 3440, y: 190, w: 40, h: 140, kind: 'solid' },
    ],
    switches: [
      { id: 'l-sw1', x: 1565, y: 290, duration: 7.0 },
      { id: 'l-sw2', x: 3250, y: 460, duration: 5.5 },
    ],
    laserDoors: [
      { id: 'l-door1', x: 1716, y: 330, w: 28, h: 130, switchId: 'l-sw1' },
      { id: 'l-door2', x: 3446, y: 330, w: 28, h: 130, switchId: 'l-sw2' },
    ],
    spikes: [
      { id: 'l-s1', x: 1460, y: 444, w: 48, h: 16 },
      { id: 'l-s2', x: 2440, y: 444, w: 48, h: 16 },
      { id: 'l-s3', x: 3350, y: 444, w: 40, h: 16 },
    ],
    enemies: [
      {
        id: 'l-e1',
        x: 310,
        y: 428,
        w: 32,
        h: 32,
        minX: 220,
        maxX: 430,
        speed: 95,
        kind: 'labbot',
        stompable: true,
      },
      {
        id: 'l-e2',
        x: 1800,
        y: 428,
        w: 32,
        h: 32,
        minX: 1760,
        maxX: 1855,
        speed: 85,
        kind: 'labbot',
        stompable: true,
      },
      {
        id: 'l-e3',
        x: 2640,
        y: 293,
        w: 32,
        h: 32,
        minX: 2550,
        maxX: 2775,
        speed: 110,
        kind: 'labbot',
        stompable: true,
      },
    ],
    pickups: [
      { id: 'l-k1', x: 280, y: 420, kind: 'phone' },
      { id: 'l-k2', x: 640, y: 400, kind: 'phone' },
      { id: 'l-k3', x: 700, y: 400, kind: 'phone' },
      { id: 'l-k4', x: 955, y: 370, kind: 'phone' },
      { id: 'l-k5', x: 1145, y: 325, kind: 'phone' },
      { id: 'l-f1', x: 1390, y: 320, kind: 'flagship' },
      { id: 'l-k6', x: 1815, y: 420, kind: 'phone' },
      { id: 'l-k7', x: 2110, y: 380, kind: 'phone' },
      { id: 'l-f2', x: 2140, y: 245, kind: 'flagship' },
      { id: 'l-h1', x: 2445, y: 325, kind: 'heart' },
      // Secret Server Vent Flagship #3
      { id: 'l-k8', x: 2610, y: 420, kind: 'phone', inSecret: true },
      { id: 'l-k9', x: 2660, y: 420, kind: 'phone', inSecret: true },
      { id: 'l-f3', x: 2730, y: 410, kind: 'flagship', inSecret: true },
      // Final sprint
      { id: 'l-k10', x: 3045, y: 370, kind: 'phone' },
      { id: 'l-k11', x: 3520, y: 420, kind: 'phone' },
    ],
    secrets: [
      {
        id: 'l-sec-1',
        x: 2580,
        y: 351,
        w: 210,
        h: 109,
        label: 'Hidden Prototype Vault',
      },
    ],
    decorations: [
      { x: 130, y: 460, kind: 'sign', label: 'NEON LAB' },
      { x: 1320, y: 460, kind: 'monitor', label: 'GATE CTRL' },
      { x: 3210, y: 460, kind: 'monitor', label: 'TIMED GATE' },
      { x: 3560, y: 460, kind: 'antenna' },
    ],
  },
];
