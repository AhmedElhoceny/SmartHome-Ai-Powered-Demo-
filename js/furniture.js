/* =========================================================
   SmartHome 3D — Furniture Builder (Phase 2)

   Factory helpers that assemble simple primitive-based
   furniture matching the design drawing, grouped by zone.
   Returns a THREE.Group added to the scene.
   ========================================================= */

import * as THREE from "three";
import { ROOM, COLORS, KITCHEN } from "./layout.js";

/* ---------- Low-level box helper ---------- */
function box(w, h, d, color, { x = 0, y = 0, z = 0, rough = 0.8, metal = 0.05 } = {}) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function cylinder(r, h, color, { x = 0, y = 0, z = 0, seg = 24, rough = 0.6, metal = 0.3 } = {}) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, h, seg),
        new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

/* =========================================================
   Kitchen (north wall + central island)
   ========================================================= */
function buildKitchen() {
    const g = new THREE.Group();
    g.name = "Kitchen";

    const counterH = 0.9;
    const counterD = 1.35; // widened — bar below the kitchen window
    const zWall = ROOM.minZ + counterD / 2 + 0.05; // hug the north wall

    // Main countertop run along the north wall (kept inside the block).
    const runW = 6.8;
    const runX = ROOM.minX + runW / 2 + 0.15;
    g.add(box(runW, counterH, counterD, COLORS.counter, {
        x: runX, y: counterH / 2, z: zWall, rough: 0.5,
    }));

    // Left appliance block (the X-marked square, top-left) — a hob/washer.
    g.add(box(1.1, 0.05, 0.55, COLORS.counterDark, {
        x: ROOM.minX + 0.85, y: counterH + 0.03, z: zWall, metal: 0.4, rough: 0.4,
    }));

    // Central range/oven with four burners.
    const rangeX = runX - 0.3;
    g.add(box(0.95, 0.05, 0.55, COLORS.appliance, {
        x: rangeX, y: counterH + 0.03, z: zWall, metal: 0.5, rough: 0.35,
    }));
    const burnerOffsets = [
        [-0.22, -0.13], [0.22, -0.13], [-0.22, 0.13], [0.22, 0.13],
    ];
    burnerOffsets.forEach(([dx, dz]) => {
        g.add(cylinder(0.11, 0.02, COLORS.burner, {
            x: rangeX + dx, y: counterH + 0.06, z: zWall + dz, rough: 0.3, metal: 0.6,
        }));
    });

    // Sink (top-right of the block) — basin cut + faucet.
    const sinkX = KITCHEN.rightX - 0.6;
    g.add(box(0.9, 0.05, 0.55, COLORS.counter, {
        x: sinkX, y: counterH + 0.03, z: zWall, rough: 0.4, metal: 0.2,
    }));
    g.add(box(0.5, 0.12, 0.35, COLORS.metal, {
        x: sinkX, y: counterH - 0.02, z: zWall, rough: 0.3, metal: 0.7,
    }));
    g.add(cylinder(0.03, 0.28, COLORS.metal, {
        x: sinkX + 0.22, y: counterH + 0.16, z: zWall - 0.12, rough: 0.2, metal: 0.85,
    }));

    // Central island along the block's front edge, its end meeting the partition.
    const islandD = 1.1;  // widened to match the counter bar
    const islandZ = KITCHEN.frontZ - islandD / 2 - 0.05;
    // X-end square butts against the right partition.
    const endX = KITCHEN.rightX - islandD / 2;
    const islandW = 3.4;  // slightly wider than before
    const islandH = 1.05; // slightly taller than the standard counterH
    const islandX = endX - islandD / 2 - islandW / 2;
    g.add(box(islandW, islandH, islandD, COLORS.counter, {
        x: islandX, y: islandH / 2, z: islandZ, rough: 0.5,
    }));
    // Island top slab overhang.
    g.add(box(islandW + 0.1, 0.06, islandD + 0.15, COLORS.counterDark, {
        x: islandX, y: islandH + 0.03, z: islandZ, rough: 0.4, metal: 0.2,
    }));
    // Seating end marker (the X-marked square).
    g.add(box(islandD, islandH, islandD, COLORS.counterDark, {
        x: endX, y: islandH / 2, z: islandZ, rough: 0.6,
    }));

    return g;
}

/* =========================================================
   Dining (south-west): square table + 4 chairs
   ========================================================= */
function buildDining() {
    const g = new THREE.Group();
    g.name = "Dining";

    const cx = -2.6;
    const cz = 2.6;
    const tableW = 1.6;
    const tableH = 0.75;
    const topThk = 0.08;

    // Table top.
    g.add(box(tableW, topThk, tableW, COLORS.wood, {
        x: cx, y: tableH, z: cz, rough: 0.55,
    }));
    // Four legs.
    const legInset = tableW / 2 - 0.12;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        g.add(box(0.09, tableH, 0.09, COLORS.woodDark, {
            x: cx + sx * legInset, y: tableH / 2, z: cz + sz * legInset,
        }));
    });

    // Chair factory.
    const seatH = 0.45;
    function chair(px, pz, rotY) {
        const c = new THREE.Group();
        c.add(box(0.45, 0.06, 0.45, COLORS.chair, { x: 0, y: seatH, z: 0, rough: 0.7 }));
        c.add(box(0.45, 0.5, 0.06, COLORS.chair, { x: 0, y: seatH + 0.28, z: -0.2, rough: 0.7 }));
        const li = 0.18;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
            c.add(box(0.05, seatH, 0.05, COLORS.woodDark, {
                x: sx * li, y: seatH / 2, z: sz * li,
            }));
        });
        c.position.set(px, 0, pz);
        c.rotation.y = rotY;
        return c;
    }

    const off = tableW / 2 + 0.35;
    g.add(chair(cx, cz - off, 0));          // north side
    g.add(chair(cx, cz + off, Math.PI));    // south side
    g.add(chair(cx - off, cz, -Math.PI / 2)); // west side
    g.add(chair(cx + off, cz, Math.PI / 2));  // east side

    return g;
}

/* =========================================================
   Living (south-east): L-shaped sectional + coffee table
   ========================================================= */
function buildLiving() {
    const g = new THREE.Group();
    g.name = "Living";

    const seatH = 0.4;
    const backH = 0.5;
    const armH = 0.5;

    // Corner of the L sits in the SE corner of the room.
    const cornerX = ROOM.maxX - 0.9;
    const cornerZ = ROOM.maxZ - 0.9;

    // Segment A — along the south wall (runs west from the corner).
    const aLen = 3.4;
    const aX = cornerX - aLen / 2;
    g.add(box(aLen, seatH, 1.0, COLORS.sofa, { x: aX, y: seatH / 2, z: cornerZ, rough: 0.85 }));
    g.add(box(aLen, 0.18, 0.9, COLORS.sofaTrim, { x: aX, y: seatH + 0.09, z: cornerZ, rough: 0.85 }));
    g.add(box(aLen, backH, 0.18, COLORS.sofa, { x: aX, y: seatH + backH / 2, z: cornerZ + 0.41, rough: 0.85 }));

    // Segment B — along the east wall (runs north from the corner).
    const bLen = 3.0;
    const bZ = cornerZ - bLen / 2 - 0.5;
    g.add(box(1.0, seatH, bLen, COLORS.sofa, { x: cornerX, y: seatH / 2, z: bZ, rough: 0.85 }));
    g.add(box(0.9, 0.18, bLen, COLORS.sofaTrim, { x: cornerX, y: seatH + 0.09, z: bZ, rough: 0.85 }));
    g.add(box(0.18, backH, bLen, COLORS.sofa, { x: cornerX + 0.41, y: seatH + backH / 2, z: bZ, rough: 0.85 }));

    // Outer arm rest on segment A (west end).
    g.add(box(0.2, armH, 1.0, COLORS.sofaTrim, { x: aX - aLen / 2, y: armH / 2, z: cornerZ, rough: 0.85 }));

    // Coffee table in front of the sectional.
    const ctX = cornerX - 1.6;
    const ctZ = cornerZ - 1.5;
    g.add(box(1.1, 0.08, 0.8, COLORS.woodDark, { x: ctX, y: 0.4, z: ctZ, rough: 0.5 }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        g.add(box(0.07, 0.4, 0.07, COLORS.woodDark, {
            x: ctX + sx * 0.48, y: 0.2, z: ctZ + sz * 0.33,
        }));
    });

    return g;
}

/* ---------- Public API ---------- */
export function buildFurniture() {
    const group = new THREE.Group();
    group.name = "Furniture";
    group.add(buildKitchen());
    group.add(buildDining());
    group.add(buildLiving());
    return group;
}
