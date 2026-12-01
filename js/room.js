/* =========================================================
   SmartHome 3D — Room Shell Builder (Phase 2)

   Builds the floor, perimeter walls (with 4 West-wall windows,
   East-wall entrance door, and South-wall balcony sliding door),
   and interior bathroom/shower partitions.
   Returns a THREE.Group added to the scene.
   ========================================================= */

import * as THREE from "three";
import { ROOM, DOOR, KITCHEN, BATHROOM, BATHROOM_DOOR, COLORS, BALCONY, WEST_WINDOWS } from "./layout.js";

/* Helper: a box mesh positioned by its center, with shadows. */
function makeBox(w, h, d, color, { x = 0, y = 0, z = 0, roughness = 0.9, metalness = 0.05 } = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

/* Wall segment defined by X/Y extents (for walls parallel to X axis). */
function addSeg(group, x0, x1, y0, y1, z, depth, color) {
    const w = x1 - x0;
    const h = y1 - y0;
    if (w <= 0.001 || h <= 0.001) return;
    group.add(makeBox(w, h, depth, color, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z }));
}

/* Wall segment along the Z axis (for walls parallel to Z axis). */
function addSegZ(group, z0, z1, y0, y1, x, depth, color) {
    const d = z1 - z0;
    const h = y1 - y0;
    if (d <= 0.001 || h <= 0.001) return;
    group.add(makeBox(depth, h, d, color, { x, y: (y0 + y1) / 2, z: (z0 + z1) / 2 }));
}

/* Translucent glass pane (thin box). */
function glassPane(w, h, thickness, { x, y, z }) {
    const mat = new THREE.MeshStandardMaterial({
        color: COLORS.glass,
        transparent: true,
        opacity: 0.32,
        roughness: 0.08,
        metalness: 0.15,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, thickness), mat);
    mesh.position.set(x, y, z);
    return mesh;
}

export function buildRoom() {
    const group = new THREE.Group();
    group.name = "RoomShell";

    const { width, depth, wallHeight, wallThickness } = ROOM;
    const t = wallThickness;
    const hy = wallHeight / 2;

    /* ---------- Floor ---------- */
    const floorGeo = new THREE.PlaneGeometry(width, depth);
    const floorMat = new THREE.MeshStandardMaterial({
        color: COLORS.floor,
        roughness: 0.95,
        metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = "Floor";
    group.add(floor);

    /* ---------- North Wall (Solid perimeter wall) ---------- */
    group.add(
        makeBox(width + t, wallHeight, t, COLORS.wall, {
            x: 0,
            y: hy,
            z: ROOM.minZ,
        })
    );

    /* ---------- South Wall (Balcony sliding door opening) ---------- */
    const sX0 = ROOM.minX - t / 2;
    const sX1 = ROOM.maxX + t / 2;
    const bx0 = BALCONY.xStart;
    const bx1 = BALCONY.xEnd;
    const bH = BALCONY.headerY;
    addSeg(group, sX0, sX1, bH, wallHeight, ROOM.maxZ, t, COLORS.wall); // above door
    addSeg(group, sX0, bx0, 0, bH, ROOM.maxZ, t, COLORS.wall);          // west of door
    addSeg(group, bx1, sX1, 0, bH, ROOM.maxZ, t, COLORS.wall);          // east of door
    _buildBalconyDoor(group, t);
    _buildBalcony(group);

    /* ---------- West Wall (4 Windows along the exterior) ---------- */
    _buildWestWallWithWindows(group, t, wallHeight);

    /* ---------- East Wall (Solid + Main entrance door) ---------- */
    _buildEastWallWithDoor(group, t, wallHeight);

    /* ---------- Interior Bathroom & Shower Partitions ---------- */
    _buildBathroomPartitions(group, t, wallHeight);

    return group;
}

/* ---------- West wall with 4 windows ---------- */
function _buildWestWallWithWindows(group, t, wallHeight) {
    const x = ROOM.minX;
    const windows = [...WEST_WINDOWS].sort((a, b) => a.zStart - b.zStart);

    let zCursor = ROOM.minZ - t / 2;

    windows.forEach((win) => {
        // Solid wall segment before window
        if (win.zStart > zCursor) {
            addSegZ(group, zCursor, win.zStart, 0, wallHeight, x, t, COLORS.wall);
        }
        // Wall below sill
        addSegZ(group, win.zStart, win.zEnd, 0, win.sillY, x, t, COLORS.wall);
        // Wall above header
        addSegZ(group, win.zStart, win.zEnd, win.headerY, wallHeight, x, t, COLORS.wall);

        // Glass pane & frame inside the opening
        const winD = win.zEnd - win.zStart;
        const winH = win.headerY - win.sillY;
        const winCz = (win.zStart + win.zEnd) / 2;
        const winCy = (win.sillY + win.headerY) / 2;

        const gp = glassPane(0.04, winH - 0.06, winD - 0.06, { x, y: winCy, z: winCz });
        group.add(gp);

        // Window frame
        const fb = 0.05;
        group.add(makeBox(t * 0.7, fb, winD, COLORS.frame, { x, y: win.headerY, z: winCz }));
        group.add(makeBox(t * 0.7, fb, winD, COLORS.frame, { x, y: win.sillY, z: winCz }));
        group.add(makeBox(t * 0.7, winH, fb, COLORS.frame, { x, y: winCy, z: win.zStart }));
        group.add(makeBox(t * 0.7, winH, fb, COLORS.frame, { x, y: winCy, z: win.zEnd }));

        zCursor = win.zEnd;
    });

    // Final segment from last window to south wall
    const zEndRoom = ROOM.maxZ + t / 2;
    if (zEndRoom > zCursor) {
        addSegZ(group, zCursor, zEndRoom, 0, wallHeight, x, t, COLORS.wall);
    }
}

/* ---------- East wall with main entrance door ---------- */
function _buildEastWallWithDoor(group, t, wallHeight) {
    const x = ROOM.maxX;
    const dStart = DOOR.center - DOOR.width / 2;
    const dEnd = DOOR.center + DOOR.width / 2;
    const dH = DOOR.height || 2.2;

    // Segment north of door
    addSegZ(group, ROOM.minZ - t / 2, dStart, 0, wallHeight, x, t, COLORS.wall);
    // Lintel above door
    addSegZ(group, dStart, dEnd, dH, wallHeight, x, t, COLORS.wall);
    // Segment south of door
    addSegZ(group, dEnd, ROOM.maxZ + t / 2, 0, wallHeight, x, t, COLORS.wall);

    // Door frame jambs
    group.add(makeBox(t * 0.9, dH, 0.08, COLORS.wallTrim, { x, y: dH / 2, z: dStart }));
    group.add(makeBox(t * 0.9, dH, 0.08, COLORS.wallTrim, { x, y: dH / 2, z: dEnd }));

    // Door leaf (modeled slightly open / paneled wooden door)
    const leafD = DOOR.width - 0.1;
    group.add(makeBox(0.06, dH - 0.04, leafD, COLORS.wood, { x, y: (dH - 0.04) / 2, z: DOOR.center }));
    // Recessed panels
    group.add(makeBox(0.08, dH * 0.42, leafD - 0.18, COLORS.woodDark, { x, y: dH * 0.28, z: DOOR.center }));
    group.add(makeBox(0.08, dH * 0.30, leafD - 0.18, COLORS.woodDark, { x, y: dH * 0.72, z: DOOR.center }));
    // Door handle
    group.add(makeBox(0.1, 0.05, 0.05, COLORS.metal, { x: x - 0.08, y: 1.05, z: DOOR.center + leafD / 2 - 0.15 }));
}

/* ---------- Interior Partitions: Kitchen, Bathroom & Hallway ---------- */
function _buildBathroomPartitions(group, t, wallHeight) {
    const kBackZ = KITCHEN.backZ;   // -4.2
    const kRightX = KITCHEN.rightX; // 1.6
    const kFrontZ = KITCHEN.frontZ; // -0.6
    const hy = wallHeight / 2;

    // 1. Dividing wall behind the kitchen (Z = -4.2)
    // Separates the kitchen from the bathroom/shower area behind it.
    // NOTE: Stops at X = 1.6 so the hallway (1.6 -> ROOM.maxX) remains completely OPEN!
    addSeg(group, ROOM.minX, kRightX, 0, wallHeight, kBackZ, t, COLORS.wall);

    // 2. Kitchen right partition wall separating kitchen from the open hallway
    // Runs along X = 1.6 from Z = -4.2 down to Z = -0.6
    const kPartD = kFrontZ - kBackZ;
    group.add(
        makeBox(t, wallHeight, kPartD, COLORS.wall, {
            x: kRightX,
            y: hy,
            z: kBackZ + kPartD / 2,
        })
    );
    // Rounded end cap on the open front end of the partition wall
    const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(t / 2, t / 2, wallHeight, 20),
        new THREE.MeshStandardMaterial({ color: COLORS.wall, roughness: 0.9 })
    );
    cap.position.set(kRightX, hy, kFrontZ);
    cap.castShadow = true;
    cap.receiveShadow = true;
    group.add(cap);

    // 3. Bathroom East Wall (X = 1.6) separating bathroom from the hallway
    // Runs from kitchen back wall (Z = -4.2) up to North perimeter (ROOM.minZ)
    // Split around the Bathroom Door opening (centered at Z = -6.4)
    const bDoorZ = BATHROOM_DOOR.centerZ;
    const bDoorW = BATHROOM_DOOR.width;
    const bDoorH = BATHROOM_DOOR.height;
    const bdStart = bDoorZ - bDoorW / 2;
    const bdEnd = bDoorZ + bDoorW / 2;

    // Segment south of bathroom door (along shower stall and ante-space)
    addSegZ(group, bdEnd, kBackZ, 0, wallHeight, kRightX, t, COLORS.wall);
    // Lintel above bathroom door
    addSegZ(group, bdStart, bdEnd, bDoorH, wallHeight, kRightX, t, COLORS.wall);
    // Segment north of bathroom door
    addSegZ(group, ROOM.minZ, bdStart, 0, wallHeight, kRightX, t, COLORS.wall);

    // Bathroom door frame jambs
    group.add(makeBox(t * 0.9, bDoorH, 0.06, COLORS.wallTrim, { x: kRightX, y: bDoorH / 2, z: bdStart }));
    group.add(makeBox(t * 0.9, bDoorH, 0.06, COLORS.wallTrim, { x: kRightX, y: bDoorH / 2, z: bdEnd }));

    // Bathroom door leaf (hinged at bdEnd, swinging inward into the bathroom)
    const leafD = bDoorW - 0.08;
    const doorLeaf = makeBox(0.05, bDoorH - 0.04, leafD, COLORS.wood, {
        x: kRightX - 0.15,
        y: (bDoorH - 0.04) / 2,
        z: bDoorZ - 0.1,
    });
    doorLeaf.rotation.y = -Math.PI / 4; // swung open into bathroom
    group.add(doorLeaf);

    // 4. North wall of the Manwar (Z = -5.75)
    // Encloses the North side of the 30% shaft behind the toilet alcove
    const manwarX = BATHROOM.manwarWallX; // -1.90
    const manwarNorthW = manwarX - ROOM.minX; // 1.50m (30% of bathroom width)
    const manwarNorthX = (ROOM.minX + manwarX) / 2; // -2.65m
    group.add(
        makeBox(manwarNorthW, wallHeight, t * 0.9, COLORS.wall, {
            x: manwarNorthX,
            y: hy,
            z: BATHROOM.dividerZ,
        })
    );

    // 5. Dividing Wall separating 30% Manwar (West) and 70% Shower Stall (East)
    // Runs along Z at X = -1.90 from Z = -5.75 to Z = -4.20 (solid wall)
    const divWallD = Math.abs(kBackZ - BATHROOM.dividerZ); // 1.55m
    const divWallZ = (BATHROOM.dividerZ + kBackZ) / 2;    // -4.975m
    const divWallThick = t * 0.9;
    group.add(
        makeBox(divWallThick, wallHeight, divWallD, COLORS.wall, {
            x: manwarX,
            y: hy,
            z: divWallZ,
        })
    );
}

/* ---------- Sliding glass door on the south wall (living balcony) ---------- */
function _buildBalconyDoor(group, t) {
    const bx0 = BALCONY.xStart;
    const bx1 = BALCONY.xEnd;
    const bH = BALCONY.headerY;
    const bW = bx1 - bx0;
    const cx = (bx0 + bx1) / 2;
    const z = ROOM.maxZ;
    const d = t * 1.1;

    // Frame: threshold, header and jambs
    group.add(makeBox(bW, 0.08, d, COLORS.frame, { x: cx, y: 0.04, z }));
    group.add(makeBox(bW, 0.1, d, COLORS.frame, { x: cx, y: bH - 0.05, z }));
    group.add(makeBox(0.08, bH, d, COLORS.frame, { x: bx0, y: bH / 2, z }));
    group.add(makeBox(0.08, bH, d, COLORS.frame, { x: bx1, y: bH / 2, z }));

    // Single large sliding glass pane
    const paneW = bW - 0.14;
    const paneH = bH - 0.16;
    group.add(glassPane(paneW, paneH, 0.04, { x: cx, y: bH / 2, z }));
}

/* ---------- Balcony slab + railing projecting south of the living room ---------- */
function _buildBalcony(group) {
    const cx = (BALCONY.xStart + BALCONY.xEnd) / 2;
    const balW = BALCONY.xEnd - BALCONY.xStart + 0.6;
    const depth = BALCONY.depth;
    const z0 = ROOM.maxZ;
    const z1 = ROOM.maxZ + depth;
    const railH = 1.0;

    // Floor slab
    group.add(
        makeBox(balW, 0.12, depth, COLORS.balconyFloor, {
            x: cx,
            y: -0.04,
            z: (z0 + z1) / 2,
            roughness: 0.95,
        })
    );

    const xW = cx - balW / 2;
    const xE = cx + balW / 2;

    // Metal top rails (south + two sides)
    group.add(makeBox(balW, 0.06, 0.06, COLORS.railing, { x: cx, y: railH, z: z1 }));
    group.add(makeBox(0.06, 0.06, depth, COLORS.railing, { x: xW, y: railH, z: (z0 + z1) / 2 }));
    group.add(makeBox(0.06, 0.06, depth, COLORS.railing, { x: xE, y: railH, z: (z0 + z1) / 2 }));

    // Corner posts
    [
        [xW, z1],
        [xE, z1],
        [xW, z0],
        [xE, z0],
    ].forEach(([px, pz]) => {
        group.add(makeBox(0.08, railH, 0.08, COLORS.railing, { x: px, y: railH / 2, z: pz }));
    });

    // Glass railing panels
    group.add(glassPane(balW - 0.1, 0.82, 0.03, { x: cx, y: 0.5, z: z1 }));
    const sideGlassW = depth - 0.1;
    const sideZ = (z0 + z1) / 2;
    const westPanel = glassPane(0.03, 0.82, sideGlassW, { x: xW, y: 0.5, z: sideZ });
    group.add(westPanel);
    const eastPanel = glassPane(0.03, 0.82, sideGlassW, { x: xE, y: 0.5, z: sideZ });
    group.add(eastPanel);
}

