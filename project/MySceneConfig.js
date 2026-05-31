export const DEG_TO_RAD = Math.PI / 180;

export const SKY_TEXTURE_PATH = 'textures/sky.jpg';
export const CLOUD_TEXTURE_PATH = 'textures/clouds.png';
export const TOP_TERRAIN_TEXTURE_PATH = 'textures/terrain_color.png';
export const TOP_TERRAIN_HEIGHT_MAP_PATH = 'textures/terrain_height.png';

export const ROCK_TEXTURE_SETS = [
    {
        diffuse: 'textures/rock_elem/mossy_rock_diff_4k.jpg',
        height: 'textures/rock_elem/mossy_rock_disp_4k.png'
    },
    {
        diffuse: 'textures/rock_elem2/rocks_ground_06_diff_4k.jpg',
        height: 'textures/rock_elem2/rocks_ground_06_disp_4k.png'
    }
];

export const AUDIO_PATHS = {
    pickHay: 'audio/pick-hay.mp3',
    rockCollision: 'audio/rock-collision.mp3',
    healed: 'audio/healed.mp3',
    gameOver: 'audio/game-over.mp3',
    ambiance: 'audio/ambiance.mp3'
};

export const GAMEPLAY_SOUND_VOLUME = 0.25;
export const AMBIANCE_MUSIC_VOLUME = 0.08;
export const AUDIO_VOLUMES = {
    pickHay: GAMEPLAY_SOUND_VOLUME,
    rockCollision: GAMEPLAY_SOUND_VOLUME,
    healed: GAMEPLAY_SOUND_VOLUME,
    gameOver: GAMEPLAY_SOUND_VOLUME,
    ambiance: AMBIANCE_MUSIC_VOLUME
};

export const BRANCH_CONTROL_POINTS = [
    { x: -56, z: 55 },
    { x: -30, z: 40 },
    { x: -20, z: -10 },
    { x: 22, z: 10 },
    { x: 48, z: -5 }
];

export const BRANCH_AX_CONTROL_POINTS = [
    { x: 8, z: 82 },
    { x: -5, z: 68 },
    { x: -30, z: 40 },
    { x: -43, z: 26 }
];

export const BRANCH_XY_CONTROL_POINTS = [
    { x: -56, z: 55 },
    { x: -30, z: 40 },
    { x: 22, z: 10 },
    { x: 48, z: -5 }
];

export const BRANCH_Z_CONTROL_POINTS = [
    { x: -25, z: 20 },
    { x: -20, z: -10 },
    { x: -10, z: -70 },
    { x: -5, z: -100 }
];

export const TERRAIN_DIVISIONS = 160;
export const CAMERA_TERRAIN_CLEARANCE = 2.5;
export const PASSIVE_DRAIN_INTERVAL = 3.0;
export const SAFE_ZONE_HEAL_INTERVAL = 1.0;
export const SAFE_ZONE_HEAL_AMOUNT = 5;
export const ROCK_VARIANT_COUNT = 10;
export const ROCK_COUNT = 140;
export const ROCK_MIN_SCALE = 0.45;
export const ROCK_MAX_SCALE = 1.75;
export const ROCK_COLLISION_PADDING = 0.55;
export const ROCK_VISIBILITY_LIFT = 0.22;
export const PATH_HEIGHT_OFFSET = 0.18;
export const PATH_STEPS_PER_SEGMENT = 36;
export const PATH_WIDTH_SEGMENTS = 12;
export const PLANT_HEIGHT_OFFSET = 0.16;
export const CONTROL_POINT_HEIGHT_OFFSET = 0.12;
export const PANORAMA_SIZE = 100;
export const TERRAIN_HEIGHT_SCALE = 10;
export const FLOWER_COUNT = 500;
export const GRASS_PATCH_COUNT = 3000;
export const HALE_COUNT = 10;
export const WAGON_HEIGHT_OFFSET = 2.1;
export const WAGON_SLOPE_HALF_LENGTH = 2.6;
export const WAGON_SLOPE_HALF_WIDTH = 1.5;
export const WAGON_MAX_TILT = 0.38;
export const WAGON_CAMERA_FOCUS_HEIGHT = 2.4;
export const HALE_HEIGHT_OFFSET = 0.15;
export const FENCE_WIDTH = 14;
export const FENCE_SPACING = 2;
export const FENCE_GATE_WIDTH = 8.5;
export const FENCE_BARN_GAP = 2.0;
export const FENCE_ROAD_CLEARANCE = 0.0;
export const FENCE_FORWARD_OFFSET = -1.0;
export const FENCE_HEIGHT_OFFSET = 0.08;
export const FENCE_WAGON_COLLISION_RADIUS = 0.45;
export const FENCE_WALL_COLLISION_THICKNESS = 0.45;
export const BARN_FENCE_SAFE_ZONE_MARGIN = 1.25;
export const DROP_ZONE_HEIGHT_OFFSET = 0.16;
export const BARN_X = -36;
export const BARN_Z = 8;
export const SAFE_ZONE_ROTATION_Y = -10 * DEG_TO_RAD;
export const BARN_ROTATION_Y = Math.PI / 2 + SAFE_ZONE_ROTATION_Y;
export const BARN_SCALE = 1.8;
export const BARN_MODEL_WIDTH = 9.2;
export const BARN_MODEL_DEPTH = 6.6;
export const BARN_FOOTPRINT_WIDTH = BARN_MODEL_WIDTH * BARN_SCALE;
export const BARN_FOOTPRINT_DEPTH = BARN_MODEL_DEPTH * BARN_SCALE;
export const BARN_FOUNDATION_MARGIN = 0.0;
export const BARN_FOUNDATION_CLEARANCE = 0.08;
export const BARN_FOUNDATION_MIN_THICKNESS = 0.45;
export const BARN_DOOR_WIDTH = 3.6 * BARN_SCALE;
export const BARN_DOOR_COLLISION_CLEARANCE = 3.2;
export const BARN_WAGON_COLLISION_RADIUS = 0.45;
export const BARN_WALL_COLLISION_THICKNESS = 0.24;
export const BARN_COLLISION_WALL_INSET = 0;
export const BARN_OBSTACLE_BACKOFF_DISTANCE = 0.25;
export const WAGON_OBSTACLE_BACKOFF_DISTANCE = 1.35;
export const WAGON_BARN_RESET_LOCAL_Z = -1.0;
export const DROP_ZONE_LOCAL_X = FENCE_FORWARD_OFFSET;
export const DROP_ZONE_LOCAL_Z = -BARN_FOOTPRINT_WIDTH / 2 - FENCE_BARN_GAP - FENCE_ROAD_CLEARANCE - FENCE_WIDTH / 2;
export const DROP_ZONE_X = BARN_X + DROP_ZONE_LOCAL_X * Math.cos(SAFE_ZONE_ROTATION_Y) + DROP_ZONE_LOCAL_Z * Math.sin(SAFE_ZONE_ROTATION_Y);
export const DROP_ZONE_Z = BARN_Z - DROP_ZONE_LOCAL_X * Math.sin(SAFE_ZONE_ROTATION_Y) + DROP_ZONE_LOCAL_Z * Math.cos(SAFE_ZONE_ROTATION_Y);
export const DROP_ZONE_RADIUS = Math.max(BARN_FOOTPRINT_WIDTH, FENCE_WIDTH) / 2;
export const WAGON_START_X = DROP_ZONE_X;
export const WAGON_START_Z = DROP_ZONE_Z;
export const WAGON_START_ORIENTATION = Math.PI / 2 + SAFE_ZONE_ROTATION_Y;
export const WAGON_BARN_COLLISION_POINTS = [
    { x: -2.2, z: -3.2 },
    { x:  2.2, z: -3.2 },
    { x: -2.2, z:  0.5 },
    { x:  2.2, z:  0.5 },
    { x: -2.2, z:  3.4 },
    { x:  2.2, z:  3.4 },
    { x: -1.5, z:  6.4 },
    { x:  1.5, z:  6.4 },
    { x: -1.5, z:  8.5 },
    { x:  1.5, z:  8.5 },
    { x: -1.5, z: 10.5 },
    { x:  1.5, z: 10.5 }
];
