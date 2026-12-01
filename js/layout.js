/* =========================================================
   SmartHome 3D — Layout Definition (Phase 2)

   Single source of truth for the floor-plan geometry:
   room dimensions, partition zones and furniture placement.
   All units are meters. Floor sits on the XZ plane (y = 0),
   Y is up. The room is centered on the origin.

   Orientation (matching the design drawing):
        -Z = North (Bathroom & Shower stall at the top)
        +Z = South (Living room & Balcony at the bottom)
        -X = West  (Left exterior wall with 4 windows)
        +X = East  (Right wall with Entrance door & TV unit)
   ========================================================= */

export const ROOM = {
    width: 6.8, // X span (East - West)
    depth: 14.6, // Z span (North - South)
    wallHeight: 3.0,
    wallThickness: 0.20,
    // Convenience bounds derived from width/depth (centered on origin).
    get minX() {
        return -this.width / 2;
    },
    get maxX() {
        return this.width / 2;
    },
    get minZ() {
        return -this.depth / 2;
    },
    get maxZ() {
        return this.depth / 2;
    },
};

// Main entrance door on the east wall (swinging inward, between dining and living)
export const DOOR = {
    wall: "east",
    center: 0.8, // Z position of opening center
    width: 1.1,  // opening width along Z
    height: 2.2,
};

/* ---------- Kitchen block & open hallway definition ----------
   The kitchen is enclosed by the West perimeter, a back divider
   wall (behind which sits the bathroom), and an interior partition
   wall on the East side (rightX = 1.6) with an island peninsula.
   To the right of rightX is the open hallway extending North to
   the bathroom door. */
export const KITCHEN = {
    rightX: 1.6,  // X of interior partition wall separating kitchen from hallway
    frontZ: -0.6, // Z of island peninsula line
    backZ: -4.2,  // Z of dividing wall separating kitchen from bathroom/shower
};

/* ---------- Bathroom definition (behind the kitchen) ----------
   The bathroom is an enclosed room at the North end, accessed via
   its door from the open hallway.
   - It is split along depth (Z) at dividerZ (-5.75):
     * North half (Z: ROOM.minZ -> dividerZ, -7.3 to -5.75):
       Holds the toilet (West wall under window), the vanity sink &
       mirror (North wall), and the hallway entrance door.
     * South half (Z: dividerZ -> southWallZ, -5.75 to -4.2):
       Split along X into 30% (West) and 70% (East) by a dividing wall:
       - 30% West (X: ROOM.minX -> manwarWallX, -3.4 to -1.9):
         Ventilation / service shaft (مَنور تهوية معماري).
       - 70% East (X: manwarWallX -> eastWallX, -1.9 to 1.6):
         Walk-in shower stall (شاور الحمام).
   - The dividing wall runs along Z at manwarWallX (-1.90m). */
export const BATHROOM = {
    eastWallX: 1.6,         // East wall separating bathroom from hallway
    southWallZ: -4.2,       // South wall shared with kitchen back wall
    dividerZ: -5.75,        // Dividing line between north half (toilet/sink) and south half (shower/manwar)
    manwarWallX: -1.90,     // 30% / 70% dividing wall: West (-3.4 -> -1.9) is 30% Manwar, East (-1.9 -> 1.6) is 70% Shower
    dividerMidX: -1.90,     // Dividing line for shower stall
};

// Interior door from hallway into the bathroom
export const BATHROOM_DOOR = {
    wall: "east_partition",
    x: 1.6,         // Along the East bathroom partition wall
    centerZ: -6.50, // Positioned in the North/left half of the bathroom
    width: 0.90,
    height: 2.2,
};

/* ---------- Partition zones (used for sensor data & heatmaps) ---------- */
export const ZONES = [
    {
        id: "bathroom",
        name: "Bathroom",
        color: 0x10b981,
        // North end behind kitchen: toilet room, sink, and green shower stall
        rect: { x: -0.9, z: -5.8, w: 5.0, d: 3.0 },
    },
    {
        id: "kitchen",
        name: "Kitchen",
        color: 0x2dd4bf,
        // Open kitchen block bounded by West wall, back wall, and right partition
        rect: { x: -0.9, z: -2.4, w: 5.0, d: 3.6 },
    },
    {
        id: "dining",
        name: "Dining",
        color: 0xf59e0b,
        // Centered dining area + entrance hallway
        rect: { x: 0, z: 0.9, w: 6.8, d: 3.0 },
    },
    {
        id: "living",
        name: "Living",
        color: 0x6366f1,
        // Living room: corner sofa (SW), coffee table, TV unit (East), Balcony (South)
        rect: { x: 0, z: 4.4, w: 6.8, d: 5.4 },
    },
];

/* ---------- Shared material colors ---------- */
export const COLORS = {
    floor: 0x11161d,
    wall: 0xdfe4ea,
    wallTrim: 0xc4ccd6,
    counter: 0xe9edf2,
    counterDark: 0x39424d,
    wood: 0x8a5a3b,
    woodDark: 0x6b4429,
    metal: 0x9aa4b0,
    appliance: 0x2b333d,
    sofa: 0xdd6b20,     // Orange corner sofa matching design drawing
    sofaTrim: 0xc05621,
    chair: 0x4a5568,
    burner: 0x1a1f26,
    // Accent colors from design drawing
    showerGreen: 0x48bb78, // Green shower stall
    diningRed: 0xef4444,   // Red dining table
    tvPurple: 0x7c3aed,    // Purple TV unit console
    tvScreen: 0x111827,    // Dark TV screen
    tableYellow: 0xf6ad55, // Coffee table
    toiletWhite: 0xf8fafc, // Porcelain fixtures
    mirror: 0x94a3b8,
    curtain: 0xf8fafc,     // Translucent waterproof shower curtain
    curtainRod: 0x94a3b8,  // Metal shower curtain rod
    // Air-conditioning
    acBody: 0xf5f7fa,
    acVent: 0x2b333d,
    ledOn: 0x2dd4bf,
    ledOff: 0x5b6470,
    airflow: 0x8be9dd,
    // Lighting
    lightWarm: 0xffe6b0,
    lightFixture: 0xf5f7fa,
    lightOff: 0x3a424c,
    // Glazing / balcony
    glass: 0x9fd2e0,
    frame: 0x2b333d,
    railing: 0x9aa4b0,
    balconyFloor: 0x6b7280,
};

/* ---------- Living-room balcony (south wall, sliding door) ---------- */
export const BALCONY = {
    xStart: 0.1,  // opening start along X
    xEnd: 2.3,    // opening end along X
    headerY: 2.3, // top of the sliding glass door
    depth: 1.8,   // how far the balcony projects south (+Z)
};

/* ---------- Windows along the West exterior wall (X = ROOM.minX) ---------- */
export const WEST_WINDOWS = [
    { id: "toilet",  label: "Toilet Window",  zStart: -6.8, zEnd: -5.8, sillY: 1.45, headerY: 2.35 },
    { id: "kitchen", label: "Kitchen Window", zStart: -3.6, zEnd: -2.3, sillY: 1.10, headerY: 2.35 },
    { id: "dining",  label: "Dining Window",  zStart:  0.2, zEnd:  1.4, sillY: 0.90, headerY: 2.35 },
    { id: "living",  label: "Living Window",  zStart:  3.9, zEnd:  5.2, sillY: 0.90, headerY: 2.35 },
];

/* ---------- Air-conditioning units ----------
   Single AC unit mounted high on the East wall in the Living area,
   blowing West into the corner seating area. */
export const AC_UNITS = [
    {
        zoneId: "living",
        pos: { x: ROOM.maxX - 0.16, y: 2.55, z: 4.6 },
        facing: -Math.PI / 2,
    },
];

/* ---------- Sensor starting values (one set per block) ---------- */
export const SENSOR_DEFAULTS = {
    bathroom: { temperature: 24.0, humidity: 60, people: 0, co2: 420 },
    kitchen:  { temperature: 26.5, humidity: 52, people: 1, co2: 450 },
    dining:   { temperature: 25.5, humidity: 48, people: 0, co2: 430 },
    living:   { temperature: 24.5, humidity: 45, people: 2, co2: 560 }, // Baseline 2 people
};

/* ---------- BIM & IoT Device Metadata (Revit / BMS Model) ---------- */
export const BIM_ELEMENTS = {
    ac: { code: "AC-01", name: "Studio Split AC Unit", zone: "living" },
    tempSensors: {
        living:   { code: "T-01", name: "Living Temperature Sensor" },
        kitchen:  { code: "T-02", name: "Kitchen Temperature Sensor" },
        dining:   { code: "T-03", name: "Dining Temperature Sensor" },
        bathroom: { code: "T-04", name: "Bathroom Temperature Sensor" },
    },
    occupancySensors: {
        living:   { code: "OCC-01", name: "Studio Main Occupancy Sensor" },
        kitchen:  { code: "OCC-02", name: "Kitchen Occupancy Sensor" },
        dining:   { code: "OCC-03", name: "Dining Occupancy Sensor" },
        bathroom: { code: "OCC-04", name: "Bathroom Occupancy Sensor" },
    },
    co2Sensor: { code: "CO2-01", name: "Indoor Air Quality CO2 Sensor", zone: "living" },
    moistureSensors: {
        zone01: { code: "MST-01", name: "Sink Wall Moisture Sensor", zone: "Zone 01" },
        zone02: { code: "MST-02", name: "Toilet Wall Moisture Sensor", zone: "Zone 02" },
        zone03: { code: "MST-03", name: "Kitchen Wall Moisture Sensor", zone: "Zone 03" },
    },
    mainValve: { code: "VLV-01", name: "BMS Automated Main Water Shutoff Valve", location: "Manwar Shaft" },
};

/* ---------- Plumbing Network & BIM Zones (Leak Detection Scenario) ---------- */
export const PLUMBING_ZONES = [
    {
        id: "zone01",
        code: "Zone 01",
        name: "منطقة الحوض (Sink Area)",
        sensorCode: "MST-01",
        pipeCode: "CW-SINK-01",
        pipeDesc: "PPR Ø25mm Cold Water Supply - North Bathroom Wall",
        coords: { x: 0.0, y: 0.50, z: -7.22 },
        wallRef: "North Bathroom Wall behind Vanity Sink",
    },
    {
        id: "zone02",
        code: "Zone 02",
        name: "منطقة القاعدة (Toilet Area)",
        sensorCode: "MST-02",
        pipeCode: "CW-WC-01",
        pipeDesc: "PPR Ø25mm Cold Water Supply - West Exterior Wall",
        coords: { x: -2.75, y: 0.40, z: -6.70 },
        wallRef: "West Wall behind Toilet",
    },
    {
        id: "zone03",
        code: "Zone 03",
        name: "منطقة المطبخ (Kitchen Area)",
        sensorCode: "MST-03",
        pipeCode: "CW-KIT-01",
        pipeDesc: "PPR Ø25mm Cold Water Supply - Kitchen Back Wall",
        coords: { x: -0.80, y: 0.50, z: -4.20 },
        wallRef: "Kitchen Back Wall behind Sink",
    },
];

export const MAIN_VALVE = {
    code: "VLV-01",
    name: "Main Automated Water Shutoff Valve",
    location: "Manwar Service Shaft (North-West)",
    coords: { x: -3.20, y: 0.60, z: -4.40 },
};

/* ---------- Thermal Load & Occupancy Parameters ---------- */
export const THERMAL_PARAMETERS = {
    wattsPerPerson: 120,        // Sensible heat per person in Watts (100-120 W)
    tempRisePerPerson: 0.65,    // Expected temperature contribution per person (°C)
    surgePeopleThreshold: 5,    // Threshold triggering predictive cooling (e.g. 6 people)
    baseAmbient: 26.5,          // Baseline studio temperature (°C)
    normalOccupancy: 2,         // Normal baseline occupancy (2 persons)
    surgeOccupancy: 6,          // Surge occupancy (2 base + 4 visitors = 6 persons)
};

/* ---------- Building lighting design & ceiling fixtures ---------- */
export const LIGHTING_DESIGN = {
    ceilingY: 2.9,
    panelY: 2.7,
    panel: { x: 0.0, z0: -6.0, z1: 6.0 },
    fixtures: [
        { id: "living",         code: "LT-01", label: "Living Sofa (طاولة الركنة)",  x: -1.2, z:  4.6, zoneId: "living" },
        { id: "dining",         code: "LT-02", label: "Dining Table (طاولة السفرة)", x: -0.6, z:  0.8, zoneId: "dining" },
        { id: "kitchen",        code: "LT-03", label: "Kitchen Center (وسط المطبخ)", x: -0.9, z: -2.4, zoneId: "kitchen" },
        { id: "hallway-1",      code: "LT-04", label: "Hallway North (الطرقة 1)",     x:  2.3, z: -3.6, zoneId: "dining" },
        { id: "hallway-2",      code: "LT-05", label: "Hallway South (الطرقة 2)",     x:  2.3, z: -1.2, zoneId: "dining" },
        { id: "bathroom",       code: "LT-06", label: "Bathroom (الحمام)",            x: -1.6, z: -6.50, zoneId: "bathroom" },
        { id: "shower",         code: "LT-07", label: "Shower Stall (الشاور)",        x: -0.15, z: -4.975, zoneId: "bathroom" },
        { id: "kitchen-island", code: "LT-08", label: "Kitchen Island (بار المطبخ)",  x:  0.2, z: -0.8, zoneId: "kitchen" },
        { id: "living-tv",      code: "LT-09", label: "TV Accent (إضاءة التلفزيون)", x:  2.2, z:  4.6, zoneId: "living" },
    ],
    sensors: [
        { x: 1.8, z: -1.0 },
    ],
    colors: {
        conduit: 0x8a1c2b,
        panelPower: 0x3f51e0,
        panelControl: 0x7b86e8,
        fixture: 0xff2d7e,
        sensor: 0xff2d7e,
    },
};
