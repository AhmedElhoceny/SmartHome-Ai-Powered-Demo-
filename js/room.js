/* =========================================================
   SmartHome 3D — Room Shell Builder (Phase 2)

   Builds the floor, the four perimeter walls (with a door
   opening on the east wall) and subtle partition-zone tints
   on the floor. Returns a THREE.Group added to the scene.
   ========================================================= */

import * as THREE from "three";
import { ROOM, DOOR, LIVING_DOOR, COLORS, KITCHEN, BALCONY, KITCHEN_WINDOW, WEST_BALCONY } from "./layout.js";

/* Helper: a box mesh positioned by its center, with shadows. */
function makeBox(w, h, d, color, { x = 0, y = 0, z = 0, roughness = 0.9 } = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

/* Wall segment defined by X/Y extents (for building walls around openings). */
function addSeg(group, x0, x1, y0, y1, z, depth, color) {
    const w = x1 - x0;
    const h = y1 - y0;
    if (w <= 0.001 || h <= 0.001) return;
    group.add(makeBox(w, h, depth, color, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z }));
}

/* Translucent glass pane (thin box). */
function glassPane(w, h, thickness, { x, y, z }) {
    const mat = new THREE.MeshStandardMaterial({
        color: COLORS.glass,
        transparent: true,
        opacity: 0.3,
        roughness: 0.08,
        metalness: 0.15,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, thickness), mat);
    mesh.position.set(x, y, z);
    return mesh;
}

/* Wall segment along the Z axis (for openings in the east/west walls). */
function addSegZ(group, z0, z1, y0, y1, x, depth, color) {
    const d = z1 - z0;
    const h = y1 - y0;
    if (d <= 0.001 || h <= 0.001) return;
    group.add(makeBox(depth, h, d, color, { x, y: (y0 + y1) / 2, z: (z0 + z1) / 2 }));
}

export function buildRoom() {
    const group = new THREE.Group();
    group.name = "RoomShell";

    const { width, depth, wallHeight, wallThickness } = ROOM;
    const t = wallThickness;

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

    /* ---------- Walls ----------
       Perimeter walls straddle the room boundary lines. The kitchen block
       uses thicker walls (north segment + right partition + left liner) to
       read as a separated room, matching the design drawing. */
    const hy = wallHeight / 2; // wall vertical center
    const thick = t; // uniform wall thickness across the whole project

    // --- North wall: THICK over the kitchen (with a window), THIN to the right ---
    const kwX0 = ROOM.minX;
    const kwX1 = KITCHEN.rightX;
    const win = KITCHEN_WINDOW;
    // Wall built as segments around the window opening.
    addSeg(group, kwX0, kwX1, 0, win.sillY, ROOM.minZ, thick, COLORS.wall); // below sill
    addSeg(group, kwX0, kwX1, win.headerY, wallHeight, ROOM.minZ, thick, COLORS.wall); // above header
    addSeg(group, kwX0, win.xStart, win.sillY, win.headerY, ROOM.minZ, thick, COLORS.wall); // left
    addSeg(group, win.xEnd, kwX1, win.sillY, win.headerY, ROOM.minZ, thick, COLORS.wall); // right
    // Glass + frame in the opening.
    const winCx = (win.xStart + win.xEnd) / 2;
    const winCy = (win.sillY + win.headerY) / 2;
    const winW = win.xEnd - win.xStart;
    const winH = win.headerY - win.sillY;
    group.add(glassPane(winW - 0.08, winH - 0.08, 0.05, { x: winCx, y: winCy, z: ROOM.minZ }));
    // Frame border + center mullion.
    const fb = 0.06;
    group.add(makeBox(winW, fb, thick * 0.6, COLORS.frame, { x: winCx, y: win.headerY, z: ROOM.minZ }));
    group.add(makeBox(winW, fb, thick * 0.6, COLORS.frame, { x: winCx, y: win.sillY, z: ROOM.minZ }));
    group.add(makeBox(fb, winH, thick * 0.6, COLORS.frame, { x: win.xStart, y: winCy, z: ROOM.minZ }));
    group.add(makeBox(fb, winH, thick * 0.6, COLORS.frame, { x: win.xEnd, y: winCy, z: ROOM.minZ }));
    group.add(makeBox(fb * 0.8, winH, thick * 0.6, COLORS.frame, { x: winCx, y: winCy, z: ROOM.minZ }));

    // North wall right of the kitchen (living area) — split around a room door.
    const nwX0 = KITCHEN.rightX - t / 2;
    const nwX1 = ROOM.maxX + t / 2;
    const ldStart = LIVING_DOOR.center - LIVING_DOOR.width / 2;
    const ldEnd = LIVING_DOOR.center + LIVING_DOOR.width / 2;
    addSeg(group, nwX0, ldStart, 0, wallHeight, ROOM.minZ, t, COLORS.wall); // west of door
    addSeg(group, ldEnd, nwX1, 0, wallHeight, ROOM.minZ, t, COLORS.wall);   // east of door
    _buildNorthDoor(group, t, LIVING_DOOR, wallHeight);

    // --- South wall — solid, except a sliding glass door onto the balcony ---
    const sX0 = ROOM.minX - t / 2;
    const sX1 = ROOM.maxX + t / 2;
    const bx0 = BALCONY.xStart;
    const bx1 = BALCONY.xEnd;
    const bH = BALCONY.headerY;
    addSeg(group, sX0, sX1, bH, wallHeight, ROOM.maxZ, t, COLORS.wall); // above the door
    addSeg(group, sX0, bx0, 0, bH, ROOM.maxZ, t, COLORS.wall); // left of the door
    addSeg(group, bx1, sX1, 0, bH, ROOM.maxZ, t, COLORS.wall); // right of the door
    _buildBalconyDoor(group, t);
    _buildBalcony(group);

    // --- West wall — solid, except a sliding glass door onto the west balcony ---
    const wZ0 = ROOM.minZ - t / 2;
    const wZ1 = ROOM.maxZ + t / 2;
    const wbz0 = WEST_BALCONY.zStart;
    const wbz1 = WEST_BALCONY.zEnd;
    const wbH = WEST_BALCONY.headerY;
    addSegZ(group, wZ0, wbz0, 0, wallHeight, ROOM.minX, t, COLORS.wall); // north of door
    addSegZ(group, wbz1, wZ1, 0, wallHeight, ROOM.minX, t, COLORS.wall); // south of door
    addSegZ(group, wbz0, wbz1, wbH, wallHeight, ROOM.minX, t, COLORS.wall); // above the door
    _buildWestBalconyDoor(group, t);
    _buildWestBalcony(group);

    // --- Kitchen right partition (THICK interior wall, the separating block) ---
    const kPartD = KITCHEN.frontZ - ROOM.minZ;
    group.add(
        makeBox(thick, wallHeight, kPartD, COLORS.wall, {
            x: KITCHEN.rightX,
            y: hy,
            z: ROOM.minZ + kPartD / 2,
        })
    );
    // Rounded end cap on the partition's open (south) end.
    const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(thick / 2, thick / 2, wallHeight, 20),
        new THREE.MeshStandardMaterial({ color: COLORS.wall, roughness: 0.9 })
    );
    cap.position.set(KITCHEN.rightX, hy, KITCHEN.frontZ);
    cap.castShadow = true;
    cap.receiveShadow = true;
    group.add(cap);

    // --- East wall — split into segments leaving the room-door opening(s) ---
    // Openings sorted north -> south along Z.
    const eastDoors = [DOOR].sort((a, b) => a.center - b.center);
    let zCursor = ROOM.minZ;
    eastDoors.forEach((door) => {
        const oStart = door.center - door.width / 2;
        const oEnd = door.center + door.width / 2;
        const segD = oStart - zCursor;
        if (segD > 0.01) {
            group.add(
                makeBox(t, wallHeight, segD, COLORS.wall, {
                    x: ROOM.maxX,
                    y: hy,
                    z: zCursor + segD / 2,
                })
            );
        }
        zCursor = oEnd;
    });
    // Final segment from the last opening to the south end.
    const lastSegD = ROOM.maxZ - zCursor;
    if (lastSegD > 0.01) {
        group.add(
            makeBox(t, wallHeight, lastSegD, COLORS.wall, {
                x: ROOM.maxX,
                y: hy,
                z: zCursor + lastSegD / 2,
            })
        );
    }

    // Closed room-door leaf (lintel, jambs, panels, handle) for each opening.
    eastDoors.forEach((door) => _buildEastDoor(group, t, door, wallHeight));

    return group;
}

/* ---------- Closed paneled room door in an east-wall opening ---------- */
function _buildEastDoor(group, t, door, wallHeight) {
    const oStart = door.center - door.width / 2;
    const oEnd = door.center + door.width / 2;
    const doorH = wallHeight - wallHeight * 0.18; // up to the lintel

    // Lintel above the opening.
    group.add(
        makeBox(t, wallHeight * 0.18, door.width, COLORS.wallTrim, {
            x: ROOM.maxX,
            y: wallHeight - (wallHeight * 0.18) / 2,
            z: door.center,
        })
    );
    // Frame jambs.
    group.add(makeBox(t * 0.9, doorH, 0.08, COLORS.wallTrim, { x: ROOM.maxX, y: doorH / 2, z: oStart }));
    group.add(makeBox(t * 0.9, doorH, 0.08, COLORS.wallTrim, { x: ROOM.maxX, y: doorH / 2, z: oEnd }));
    // Solid door leaf.
    const leafD = door.width - 0.12;
    group.add(makeBox(0.06, doorH - 0.06, leafD, COLORS.wood, { x: ROOM.maxX, y: (doorH - 0.06) / 2, z: door.center }));
    // Two recessed panels for a paneled-door look.
    const panelD = leafD - 0.22;
    group.add(makeBox(0.08, doorH * 0.42, panelD, COLORS.woodDark, { x: ROOM.maxX, y: doorH * 0.3, z: door.center }));
    group.add(makeBox(0.08, doorH * 0.3, panelD, COLORS.woodDark, { x: ROOM.maxX, y: doorH * 0.72, z: door.center }));
    // Handle on the room-inner face, near the south edge.
    group.add(makeBox(0.1, 0.05, 0.05, COLORS.metal, { x: ROOM.maxX - 0.09, y: 1.05, z: door.center + leafD / 2 - 0.15 }));
}

/* ---------- Closed paneled room door in a north-wall opening ---------- */
function _buildNorthDoor(group, t, door, wallHeight) {
    const oStart = door.center - door.width / 2;
    const oEnd = door.center + door.width / 2;
    const doorH = wallHeight - wallHeight * 0.18; // up to the lintel
    const z = ROOM.minZ;

    // Lintel above the opening.
    group.add(
        makeBox(door.width, wallHeight * 0.18, t, COLORS.wallTrim, {
            x: door.center,
            y: wallHeight - (wallHeight * 0.18) / 2,
            z,
        })
    );
    // Frame jambs.
    group.add(makeBox(0.08, doorH, t * 0.9, COLORS.wallTrim, { x: oStart, y: doorH / 2, z }));
    group.add(makeBox(0.08, doorH, t * 0.9, COLORS.wallTrim, { x: oEnd, y: doorH / 2, z }));
    // Solid door leaf.
    const leafW = door.width - 0.12;
    group.add(makeBox(leafW, doorH - 0.06, 0.06, COLORS.wood, { x: door.center, y: (doorH - 0.06) / 2, z }));
    // Two recessed panels for a paneled-door look.
    const panelW = leafW - 0.22;
    group.add(makeBox(panelW, doorH * 0.42, 0.08, COLORS.woodDark, { x: door.center, y: doorH * 0.3, z }));
    group.add(makeBox(panelW, doorH * 0.3, 0.08, COLORS.woodDark, { x: door.center, y: doorH * 0.72, z }));
    // Handle on the room-inner face (+Z side), near the east edge.
    group.add(makeBox(0.05, 0.05, 0.1, COLORS.metal, { x: door.center + leafW / 2 - 0.15, y: 1.05, z: z + 0.09 }));
}

/* ---------- Sliding glass door on the south wall (living balcony) ---------- */
function _buildBalconyDoor(group, t) {
    const bx0 = BALCONY.xStart;
    const bx1 = BALCONY.xEnd;
    const bH = BALCONY.headerY;
    const bW = bx1 - bx0;
    const cx = (bx0 + bx1) / 2;
    const z = ROOM.maxZ;
    const d = t * 1.2;

    // Frame: threshold, header and jambs (single sliding door, no center mullion).
    group.add(makeBox(bW, 0.08, d, COLORS.frame, { x: cx, y: 0.04, z }));
    group.add(makeBox(bW, 0.1, d, COLORS.frame, { x: cx, y: bH - 0.05, z }));
    group.add(makeBox(0.08, bH, d, COLORS.frame, { x: bx0, y: bH / 2, z }));
    group.add(makeBox(0.08, bH, d, COLORS.frame, { x: bx1, y: bH / 2, z }));

    // Single glass pane.
    const paneW = bW - 0.16;
    const paneH = bH - 0.18;
    group.add(glassPane(paneW, paneH, 0.05, { x: cx, y: bH / 2, z }));
}

/* ---------- Balcony slab + railing projecting south of the living room ---------- */
function _buildBalcony(group) {
    const cx = (BALCONY.xStart + BALCONY.xEnd) / 2;
    const balW = BALCONY.xEnd - BALCONY.xStart + 0.6;
    const depth = BALCONY.depth;
    const z0 = ROOM.maxZ; // at the wall
    const z1 = ROOM.maxZ + depth; // outer edge
    const railH = 1.0;

    // Floor slab.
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

    // Metal top rails (south + two sides).
    group.add(makeBox(balW, 0.06, 0.06, COLORS.railing, { x: cx, y: railH, z: z1 }));
    group.add(makeBox(0.06, 0.06, depth, COLORS.railing, { x: xW, y: railH, z: (z0 + z1) / 2 }));
    group.add(makeBox(0.06, 0.06, depth, COLORS.railing, { x: xE, y: railH, z: (z0 + z1) / 2 }));

    // Corner posts.
    [
        [xW, z1],
        [xE, z1],
        [xW, z0],
        [xE, z0],
    ].forEach(([px, pz]) => {
        group.add(makeBox(0.08, railH, 0.08, COLORS.railing, { x: px, y: railH / 2, z: pz }));
    });

    // Glass railing panels.
    group.add(glassPane(balW - 0.1, 0.82, 0.03, { x: cx, y: 0.5, z: z1 }));
    const sideGlassW = depth - 0.1;
    const sideZ = (z0 + z1) / 2;
    const westPanel = glassPane(sideGlassW, 0.82, 0.03, { x: xW, y: 0.5, z: sideZ });
    westPanel.rotation.y = Math.PI / 2;
    group.add(westPanel);
    const eastPanel = glassPane(sideGlassW, 0.82, 0.03, { x: xE, y: 0.5, z: sideZ });
    eastPanel.rotation.y = Math.PI / 2;
    group.add(eastPanel);
}

/* ---------- Sliding glass door on the west wall (kitchen/dining balcony) ---------- */
function _buildWestBalconyDoor(group, t) {
    const bz0 = WEST_BALCONY.zStart;
    const bz1 = WEST_BALCONY.zEnd;
    const bH = WEST_BALCONY.headerY;
    const bD = bz1 - bz0;
    const cz = (bz0 + bz1) / 2;
    const x = ROOM.minX;
    const d = t * 1.2;

    // Frame: threshold, header and jambs + center mullion (oriented along Z).
    group.add(makeBox(d, 0.08, bD, COLORS.frame, { x, y: 0.04, z: cz }));
    group.add(makeBox(d, 0.1, bD, COLORS.frame, { x, y: bH - 0.05, z: cz }));
    group.add(makeBox(d, bH, 0.08, COLORS.frame, { x, y: bH / 2, z: bz0 }));
    group.add(makeBox(d, bH, 0.08, COLORS.frame, { x, y: bH / 2, z: bz1 }));
    group.add(makeBox(d, bH, 0.08, COLORS.frame, { x, y: bH / 2, z: cz }));

    // Two glass panes (rotated to lie in the west wall plane).
    const paneD = bD / 2 - 0.14;
    const paneH = bH - 0.18;
    const northPane = glassPane(paneD, paneH, 0.05, { x, y: bH / 2, z: bz0 + bD / 4 });
    northPane.rotation.y = Math.PI / 2;
    group.add(northPane);
    const southPane = glassPane(paneD, paneH, 0.05, { x, y: bH / 2, z: bz1 - bD / 4 });
    southPane.rotation.y = Math.PI / 2;
    group.add(southPane);
}

/* ---------- Balcony slab + railing projecting west of the room ---------- */
function _buildWestBalcony(group) {
    const cz = (WEST_BALCONY.zStart + WEST_BALCONY.zEnd) / 2;
    const balD = WEST_BALCONY.zEnd - WEST_BALCONY.zStart + 0.6;
    const depth = WEST_BALCONY.depth;
    const x0 = ROOM.minX; // at the wall
    const x1 = ROOM.minX - depth; // outer edge
    const railH = 1.0;

    // Floor slab.
    group.add(
        makeBox(depth, 0.12, balD, COLORS.balconyFloor, {
            x: (x0 + x1) / 2,
            y: -0.04,
            z: cz,
            roughness: 0.95,
        })
    );

    const zN = cz - balD / 2;
    const zS = cz + balD / 2;

    // Metal top rails (outer west + two sides).
    group.add(makeBox(0.06, 0.06, balD, COLORS.railing, { x: x1, y: railH, z: cz }));
    group.add(makeBox(depth, 0.06, 0.06, COLORS.railing, { x: (x0 + x1) / 2, y: railH, z: zN }));
    group.add(makeBox(depth, 0.06, 0.06, COLORS.railing, { x: (x0 + x1) / 2, y: railH, z: zS }));

    // Corner posts.
    [
        [x1, zN],
        [x1, zS],
        [x0, zN],
        [x0, zS],
    ].forEach(([px, pz]) => {
        group.add(makeBox(0.08, railH, 0.08, COLORS.railing, { x: px, y: railH / 2, z: pz }));
    });

    // Glass railing panels.
    const outerPanel = glassPane(balD - 0.1, 0.82, 0.03, { x: x1, y: 0.5, z: cz });
    outerPanel.rotation.y = Math.PI / 2;
    group.add(outerPanel);
    const sideGlassW = depth - 0.1;
    const sideX = (x0 + x1) / 2;
    group.add(glassPane(sideGlassW, 0.82, 0.03, { x: sideX, y: 0.5, z: zN }));
    group.add(glassPane(sideGlassW, 0.82, 0.03, { x: sideX, y: 0.5, z: zS }));
}
