/* =========================================================
   SmartHome 3D — Layout Definition (Phase 2)

   Single source of truth for the floor-plan geometry:
   room dimensions, partition zones and furniture placement.
   All units are meters. Floor sits on the XZ plane (y = 0),
   Y is up. The room is centered on the origin.

   Orientation (top-down, matching the design drawing):
        -Z = North (kitchen wall, top of the drawing)
        +Z = South (bottom)
        -X = West  (left)
        +X = East  (right, has the door opening)
   ========================================================= */

export const ROOM = {
    width: 11, // X span
    depth: 12, // Z span
    wallHeight: 3,
    wallThickness: 0.22,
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

// Door opening on the east wall (matches the curved entry in the drawing,
// positioned in the upper-right, to the right of the kitchen block).
export const DOOR = {
    wall: "east",
    center: -2.6, // Z position of the opening's center
    width: 1.1, // size of the gap along Z (room-door proportion)
};

// Room door on the north wall of the living area (right of the kitchen block).
export const LIVING_DOOR = {
    wall: "north",
    center: 3.9, // X position of the opening's center
    width: 1.1, // size of the gap along X (room-door proportion)
};

/* ---------- Kitchen block (separated room in the top-left) ----------
   The kitchen is enclosed by the room's north + west perimeter and a
   thick interior partition wall on its right (east) side, descending
   from the north wall to the island line. It is open at the bottom-left. */
export const KITCHEN = {
    rightX: 1.5, // X of the interior partition wall (east edge of the block)
    frontZ: -0.4, // Z of the block's south edge (island line)
};

/* ---------- Partition zones (used later for sensor data) ---------- */
export const ZONES = [
    {
        id: "kitchen",
        name: "Kitchen",
        color: 0x2dd4bf,
        // The enclosed kitchen block (top-left).
        rect: { x: -2.0, z: -3.2, w: 7, d: 5.6 },
    },
    {
        id: "dining",
        name: "Dining",
        color: 0xf59e0b,
        // Open area bottom-left, below the kitchen block.
        rect: { x: -2.0, z: 2.8, w: 7, d: 6.4 },
    },
    {
        id: "living",
        name: "Living",
        color: 0x6366f1,
        // Entire right strip (entry + living), right of the kitchen partition.
        rect: { x: 3.5, z: 0, w: 4, d: 12 },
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
    sofa: 0x4b5563,
    sofaTrim: 0x374151,
    chair: 0x5b6470,
    burner: 0x1a1f26,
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

/* ---------- Living-room balcony (south wall, behind the seating) ----------
   A sliding glass door opens onto a balcony slab that projects outward
   (+Z) beyond the south wall, with a railing. */
export const BALCONY = {
    xStart: -4.5, // door opening start along X (dining side, toward the west/right end)
    xEnd: -2.9, // door opening end along X
    headerY: 2.3, // top of the glass door
    depth: 1.1, // how far the balcony projects south (+Z)
};

/* ---------- Kitchen window (north wall, above the counter) ---------- */
export const KITCHEN_WINDOW = {
    xStart: -0.7, // shifted right, next to the kitchen partition wall
    xEnd: 1.3,
    sillY: 1.15,
    headerY: 2.35,
};

/* ---------- West-wall balcony (between kitchen & dining zones) ----------
   A sliding glass door in the west wall opens onto a balcony slab that
   projects outward (-X), centered on the kitchen/dining boundary. */
export const WEST_BALCONY = {
    zStart: -2.1,  // door opening north edge (inside kitchen zone)
    zEnd:    1.5,  // door opening south edge (inside dining zone)
    headerY: 2.5,  // top of the glass door
    depth:   2.4,  // how far the balcony projects west (-X)
};

/* ---------- Air-conditioning units ----------
   A single AC unit lives in the Living room. Its sensors, however,
   are collected from every block (see SENSOR_DEFAULTS below).
   `facing` is the Y rotation (radians). A unit's vent faces +Z at 0. */
export const AC_UNITS = [
    {
        zoneId: "living",
        // East wall in the living area, blowing west into the room.
        pos: { x: ROOM.maxX - 0.16, y: 2.55, z: 2.5 },
        facing: -Math.PI / 2,
    },
];

/* ---------- Sensor starting values (one set per block) ---------- */
export const SENSOR_DEFAULTS = {
    kitchen: { temperature: 27.0, humidity: 50, people: 1 },
    dining: { temperature: 26.0, humidity: 48, people: 2 },
    living: { temperature: 25.0, humidity: 45, people: 3 },
};

/* ---------- Ceiling lights (one per zone) ---------- */
export const LIGHTS = [
    { zoneId: "kitchen", pos: { x: -2.0, y: 2.92, z: -3.2 } },
    { zoneId: "dining", pos: { x: -2.0, y: 2.92, z: 2.8 } },
    { zoneId: "living", pos: { x: 3.5, y: 2.92, z: 0.0 } },
];

/* ---------- Building lighting design (conduit wiring diagram) ----------
   Mirrors the reference layout: a ceiling power/control panel bus with
   dark-red conduit branches routed at right angles to each square light
   fixture, plus a few lighting sensors. The three zone fixtures remain
   controllable (see LIGHTS above); the rest are decorative wiring. */
export const LIGHTING_DESIGN = {
    ceilingY: 2.9, // fixtures + conduit run just below the ceiling
    panelY: 2.7, // bus-bar height
    // Power/control bus running along Z near the room center.
    panel: { x: 0.2, z0: -4.2, z1: 3.4 },
    // Square light fixtures; every fixture is individually switchable.
    fixtures: [
        // Positions mirror the reference floor-plan (circles = lights).
        { id: "kitchen", label: "Kitchen", x: -2.75, z: -3.4, zoneId: "kitchen" }, // top-left
        { id: "top-center", label: "Top Center", x: 0.75, z: -3.4 },
        { id: "top-right", label: "Top Right", x: 3.4, z: -3.4 },
        { id: "mid-left", label: "Mid Left", x: -2.8, z: 0.0 },
        { id: "dining", label: "Dining", x: -2.8, z: 3.1, zoneId: "dining" }, // bottom-left
        { id: "bottom-center", label: "Bottom Center", x: 0.75, z: 3.1 },
        { id: "living", label: "Living", x: 3.4, z: 3.1, zoneId: "living" }, // bottom-right
    ],
    // Lighting sensor (the square marker on the reference).
    sensors: [
        { x: 2.0, z: -0.2 },
    ],
    colors: {
        conduit: 0x8a1c2b, // dark-red conduit
        panelPower: 0x3f51e0, // blue power bus
        panelControl: 0x7b86e8, // lighter control bus
        fixture: 0xff2d7e, // magenta fixture
        sensor: 0xff2d7e, // pink sensor
    },
};
