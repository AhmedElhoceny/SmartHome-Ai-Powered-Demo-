/* =========================================================
   SmartHome 3D — Furniture Builder (Phase 2)

   Factory helpers that assemble furniture matching the
   architectural floor-plan design:
     - Bathroom: Toilet, sink vanity & mirror, green shower stall
     - Open Kitchen: Back counter, 4 burners, sink, island bar
     - Dining: Centered red dining table with 4 chairs
     - Living: Orange corner sofa, coffee table, purple TV unit
   ========================================================= */

import * as THREE from "three";
import { ROOM, COLORS, KITCHEN, BATHROOM } from "./layout.js";

/* ---------- Low-level mesh helpers ---------- */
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
   Bathroom & Shower Stall (North end behind the kitchen)
   ========================================================= */
function buildBathroom() {
    const g = new THREE.Group();
    g.name = "Bathroom";

    // --- 1. Toilet fixture (in West area, directly beside the toilet window) ---
    const toiletZ = -6.30;
    const tankX = ROOM.minX + 0.22; // Against the West wall (-3.18)
    const bowlX = tankX + 0.48;     // Extending Eastward into the bathroom (-2.70)

    // Water tank against West wall
    g.add(box(0.24, 0.55, 0.46, COLORS.toiletWhite, {
        x: tankX, y: 0.58, z: toiletZ, rough: 0.2, metal: 0.1,
    }));
    // Flush button on top of tank
    g.add(cylinder(0.025, 0.02, COLORS.metal, {
        x: tankX, y: 0.86, z: toiletZ, metal: 0.85, rough: 0.2,
    }));
    // Base & bowl extending East
    g.add(box(0.56, 0.42, 0.42, COLORS.toiletWhite, {
        x: bowlX, y: 0.21, z: toiletZ, rough: 0.2, metal: 0.1,
    }));
    // Toilet seat
    g.add(box(0.52, 0.04, 0.42, COLORS.metal, {
        x: bowlX + 0.02, y: 0.44, z: toiletZ, rough: 0.3, metal: 0.2,
    }));

    // --- 2. Vanity & Washbasin (North wall of the bathroom) ---
    const sinkX = -1.60;
    const sinkZ = -7.02;
    const vanityH = 0.85;
    // Vanity cabinet
    g.add(box(1.10, vanityH, 0.52, COLORS.counterDark, {
        x: sinkX, y: vanityH / 2, z: sinkZ, rough: 0.5,
    }));
    // Ceramic washbasin
    g.add(box(0.70, 0.10, 0.44, COLORS.toiletWhite, {
        x: sinkX, y: vanityH + 0.05, z: sinkZ, rough: 0.2, metal: 0.1,
    }));
    // Chrome faucet with spout
    g.add(cylinder(0.02, 0.22, COLORS.metal, {
        x: sinkX, y: vanityH + 0.18, z: sinkZ - 0.14, metal: 0.85, rough: 0.2,
    }));
    // Hot & cold knobs
    g.add(cylinder(0.02, 0.04, COLORS.metal, {
        x: sinkX - 0.10, y: vanityH + 0.14, z: sinkZ - 0.14, metal: 0.85, rough: 0.2,
    }));
    g.add(cylinder(0.02, 0.04, COLORS.metal, {
        x: sinkX + 0.10, y: vanityH + 0.14, z: sinkZ - 0.14, metal: 0.85, rough: 0.2,
    }));
    // Large mirror on North wall above vanity
    g.add(box(0.95, 0.95, 0.03, COLORS.mirror, {
        x: sinkX, y: 1.72, z: -7.22, rough: 0.1, metal: 0.9,
    }));

    // --- BIM Plumbing Elements (Zone 01: Sink & Zone 02: Toilet) ---
    // Cold Water Supply Pipe CW-SINK-01 behind vanity sink in North wall
    const sinkPipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 1.10, 16),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.8 })
    );
    sinkPipe.rotation.z = Math.PI / 2;
    sinkPipe.position.set(sinkX, 0.45, -7.18);
    sinkPipe.name = "BIM_Pipe_CW_SINK_01";
    g.add(sinkPipe);

    // Wall Moisture Sensor MST-01 (Zone 01)
    const mst01 = box(0.08, 0.08, 0.03, 0x1e293b, {
        x: sinkX + 0.45, y: 0.50, z: -7.18, rough: 0.4,
    });
    mst01.name = "BIM_Sensor_MST_01";
    g.add(mst01);
    g.add(cylinder(0.015, 0.01, 0x38bdf8, {
        x: sinkX + 0.45, y: 0.50, z: -7.16, metal: 0.9,
    }));

    // Cold Water Supply Pipe CW-WC-01 for toilet (Zone 02)
    const toiletX = tankX + 0.20;
    const wcPipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.50, 16),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.8 })
    );
    wcPipe.rotation.x = Math.PI / 2;
    wcPipe.position.set(toiletX - 0.25, 0.35, toiletZ);
    wcPipe.name = "BIM_Pipe_CW_WC_01";
    g.add(wcPipe);

    // Wall Moisture Sensor MST-02 (Zone 02)
    const mst02 = box(0.08, 0.08, 0.03, 0x1e293b, {
        x: -3.32, y: 0.45, z: toiletZ + 0.35, rough: 0.4,
    });
    mst02.name = "BIM_Sensor_MST_02";
    g.add(mst02);

    // Automated Shutoff Valve VLV-01 in Manwar Shaft
    const valveMotor = box(0.12, 0.14, 0.10, 0x2563eb, {
        x: -3.22, y: 0.65, z: -4.38, rough: 0.3, metal: 0.4,
    });
    valveMotor.name = "BIM_Valve_VLV_01";
    g.add(valveMotor);
    g.add(cylinder(0.035, 0.16, 0xd97706, {
        x: -3.22, y: 0.55, z: -4.38, metal: 0.85, rough: 0.2,
    }));

    // --- 3. Manwar Shaft (30% West, X: -3.40 to -1.90, Z: -5.75 to -4.20) ---
    // Ventilation and plumbing service shaft (مَنور تهوية معماري)
    const manwarX = BATHROOM.manwarWallX; // -1.90m
    const manwarCenterW = Math.abs(manwarX - ROOM.minX); // 1.50m
    const manwarCenterX = (ROOM.minX + manwarX) / 2;     // -2.65m
    const dividerZ = BATHROOM.dividerZ;                  // -5.75m
    const manwarCenterD = Math.abs(dividerZ - KITCHEN.backZ); // 1.55m
    const manwarCenterZ = (dividerZ + KITCHEN.backZ) / 2;     // -4.975m

    // Recessed dark concrete floor of the shaft
    g.add(box(manwarCenterW - 0.06, 0.03, manwarCenterD - 0.06, 0x1f242d, {
        x: manwarCenterX, y: 0.015, z: manwarCenterZ, rough: 0.95, metal: 0.05,
    }));
    // Shaft floor drain
    g.add(cylinder(0.05, 0.015, COLORS.metal, {
        x: manwarCenterX, y: 0.035, z: manwarCenterZ, metal: 0.7, rough: 0.3,
    }));
    // Vertical plumbing riser stacks (مواسير صرف وتهوية المنور)
    // 4-inch main soil stack
    g.add(cylinder(0.06, 2.95, 0x71717a, {
        x: -3.22, y: 1.475, z: -4.38, rough: 0.45, metal: 0.2,
    }));
    // 3-inch waste/vent stack
    g.add(cylinder(0.04, 2.95, 0x52525b, {
        x: -3.06, y: 1.475, z: -4.38, rough: 0.45, metal: 0.2,
    }));
    // Metal mounting wall brackets for the riser pipes
    [0.75, 1.75, 2.65].forEach((bY) => {
        g.add(box(0.28, 0.025, 0.04, COLORS.metal, {
            x: -3.14, y: bY, z: -4.38, metal: 0.8, rough: 0.2,
        }));
    });

    // --- 4. Shower Stall (70% East, X: -1.90 to 1.60, Z: -5.75 to -4.20) ---
    // Walk-in shower stall spanning the 70% portion
    const showerW = (BATHROOM.eastWallX - manwarX) - 0.10; // 3.40m horizontal span
    const showerX = (manwarX + BATHROOM.eastWallX) / 2;    // -0.15m
    const showerD = Math.abs(dividerZ - KITCHEN.backZ) - 0.10; // 1.45m depth
    const showerZ = (dividerZ + KITCHEN.backZ) / 2;           // -4.975m

    // Green shower floor tray (matching CAD drawing green box)
    g.add(box(showerW, 0.06, showerD, COLORS.showerGreen, {
        x: showerX, y: 0.03, z: showerZ, rough: 0.4, metal: 0.1,
    }));
    // Chrome shower drain
    g.add(cylinder(0.06, 0.02, COLORS.metal, {
        x: showerX, y: 0.065, z: showerZ, metal: 0.85, rough: 0.2,
    }));

    // Chrome shower mixer & controls MOUNTED ON THE DIVIDING WALL (X = -1.90)
    // Mounted on its East face, facing into the shower stall towards the center
    const mixerX = manwarX + 0.10; // -1.80m
    const mixerZ = showerZ;        // -4.975m
    g.add(cylinder(0.025, 0.14, COLORS.metal, {
        x: mixerX, y: 1.25, z: mixerZ, metal: 0.85, rough: 0.2,
    }));
    // Shower riser pipe mounted against the dividing wall
    g.add(cylinder(0.015, 1.1, COLORS.metal, {
        x: mixerX, y: 1.75, z: mixerZ, metal: 0.85, rough: 0.2,
    }));
    // Shower head angled downward spraying into the green shower tray
    const showerHead = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.04, 20),
        new THREE.MeshStandardMaterial({ color: COLORS.metal, roughness: 0.2, metalness: 0.85 })
    );
    showerHead.position.set(mixerX + 0.14, 2.25, mixerZ);
    showerHead.rotation.z = -Math.PI / 6; // angled spraying towards center of shower
    g.add(showerHead);

    // --- 5. Shower Curtain (spanning across the opening from X = -1.90 to 1.60) ---
    const rodH = 2.25;
    const rodStartX = manwarX;              // -1.90m
    const rodEndX = BATHROOM.eastWallX;     //  1.60m
    const rodSpan = rodEndX - rodStartX;    //  3.50m
    const rodCenterX = (rodStartX + rodEndX) / 2; // -0.15m

    // Chrome curtain rod (running horizontally along X at dividerZ)
    const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, rodSpan, 16),
        new THREE.MeshStandardMaterial({ color: COLORS.curtainRod, roughness: 0.25, metalness: 0.85 })
    );
    rod.rotation.z = Math.PI / 2;
    rod.position.set(rodCenterX, rodH, dividerZ);
    g.add(rod);

    // Draped shower curtain with vertical fabric folds across the opening
    const curtainMat = new THREE.MeshStandardMaterial({
        color: COLORS.curtain,
        roughness: 0.7,
        metalness: 0.05,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
    });
    const foldCount = 10;
    const foldW = rodSpan / foldCount;
    const curtainHeight = 2.10;
    for (let i = 0; i < foldCount; i++) {
        const fx = rodStartX + foldW * (i + 0.5);
        // Alternate Z position of folds to create realistic wavy fabric ripples
        const fz = dividerZ + ((i % 2 === 0) ? 0.025 : -0.025);
        const fold = new THREE.Mesh(
            new THREE.BoxGeometry(foldW * 0.95, curtainHeight, 0.015),
            curtainMat
        );
        fold.position.set(fx, rodH - curtainHeight / 2 - 0.03, fz);
        g.add(fold);

        // Curtain ring on rod
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.028, 0.005, 8, 16),
            new THREE.MeshStandardMaterial({ color: COLORS.curtainRod, metalness: 0.85 })
        );
        ring.position.set(fx, rodH, dividerZ);
        g.add(ring);
    }

    return g;
}

/* =========================================================
   Open Kitchen (Identical to First Design)
   ========================================================= */
function buildKitchen() {
    const g = new THREE.Group();
    g.name = "Kitchen";

    const counterH = 0.9;
    const counterD = 1.0;
    const zWall = KITCHEN.backZ + counterD / 2 + 0.05; // along the divider wall at Z = -4.2

    // Main countertop run along the back wall (from West wall up to right partition wall)
    const runW = KITCHEN.rightX - ROOM.minX - 0.3; // ~4.6m
    const runX = (ROOM.minX + KITCHEN.rightX) / 2 - 0.05;
    g.add(box(runW, counterH, counterD, COLORS.counter, {
        x: runX, y: counterH / 2, z: zWall, rough: 0.5,
    }));

    // Central range/oven with four burners
    const rangeX = runX - 0.4;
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

    // Kitchen Sink with faucet (right of range)
    const sinkX = KITCHEN.rightX - 0.75;
    g.add(box(0.9, 0.05, 0.55, COLORS.counter, {
        x: sinkX, y: counterH + 0.03, z: zWall, rough: 0.4, metal: 0.2,
    }));
    g.add(box(0.5, 0.12, 0.35, COLORS.metal, {
        x: sinkX, y: counterH - 0.02, z: zWall, rough: 0.3, metal: 0.7,
    }));
    g.add(cylinder(0.03, 0.28, COLORS.metal, {
        x: sinkX + 0.22, y: counterH + 0.16, z: zWall - 0.12, rough: 0.2, metal: 0.85,
    }));

    // BIM Cold Water Supply Pipe CW-KIT-01 and Moisture Sensor MST-03 (Zone 03)
    const kitPipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.90, 16),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.8 })
    );
    kitPipe.rotation.z = Math.PI / 2;
    kitPipe.position.set(sinkX, 0.45, KITCHEN.backZ + 0.08);
    kitPipe.name = "BIM_Pipe_CW_KIT_01";
    g.add(kitPipe);

    const mst03 = box(0.08, 0.08, 0.03, 0x1e293b, {
        x: sinkX + 0.35, y: 0.50, z: KITCHEN.backZ + 0.08, rough: 0.4,
    });
    mst03.name = "BIM_Sensor_MST_03";
    g.add(mst03);

    // Central island along the block's front edge, its right end meeting the partition at KITCHEN.rightX
    const islandD = 1.0;
    const islandZ = KITCHEN.frontZ - islandD / 2; // -0.6 - 0.5 = -1.1
    const endX = KITCHEN.rightX - islandD / 2;     // 1.5 - 0.5 = 1.0
    const islandW = 2.8;                          // extends towards the left
    const islandH = 1.05;
    const islandX = endX - islandW / 2;
    g.add(box(islandW, islandH, islandD, COLORS.counter, {
        x: islandX, y: islandH / 2, z: islandZ, rough: 0.5,
    }));
    // Island top slab overhang
    g.add(box(islandW + 0.1, 0.06, islandD + 0.15, COLORS.counterDark, {
        x: islandX, y: islandH + 0.03, z: islandZ, rough: 0.4, metal: 0.2,
    }));
    // Seating end marker (the X-marked square where bar meets the right partition wall)
    g.add(box(islandD, islandH, islandD, COLORS.counterDark, {
        x: endX, y: islandH / 2, z: islandZ, rough: 0.6,
    }));

    return g;
}

/* =========================================================
   Dining (Center): Red table with 4 chairs
   ========================================================= */
function buildDining() {
    const g = new THREE.Group();
    g.name = "Dining";

    const cx = -0.7;
    const cz = 1.0;
    const tableW = 1.35;
    const tableH = 0.75;
    const topThk = 0.06;

    // Red table top matching design drawing
    g.add(box(tableW, topThk, tableW, COLORS.diningRed, {
        x: cx, y: tableH, z: cz, rough: 0.4, metal: 0.1,
    }));

    // 4 table legs
    const legInset = tableW / 2 - 0.10;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        g.add(box(0.07, tableH, 0.07, COLORS.woodDark, {
            x: cx + sx * legInset, y: tableH / 2, z: cz + sz * legInset,
        }));
    });

    // Chair factory
    const seatH = 0.45;
    function chair(px, pz, rotY) {
        const c = new THREE.Group();
        c.add(box(0.42, 0.05, 0.42, COLORS.chair, { x: 0, y: seatH, z: 0, rough: 0.7 }));
        c.add(box(0.42, 0.42, 0.05, COLORS.chair, { x: 0, y: seatH + 0.24, z: -0.19, rough: 0.7 }));
        const li = 0.16;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
            c.add(box(0.04, seatH, 0.04, COLORS.woodDark, {
                x: sx * li, y: seatH / 2, z: sz * li,
            }));
        });
        c.position.set(px, 0, pz);
        c.rotation.y = rotY;
        return c;
    }

    const off = tableW / 2 + 0.32;
    g.add(chair(cx, cz - off, 0));            // North
    g.add(chair(cx, cz + off, Math.PI));      // South
    g.add(chair(cx - off, cz, -Math.PI / 2)); // West
    g.add(chair(cx + off, cz, Math.PI / 2));  // East

    return g;
}

/* =========================================================
   Living (South): Orange Corner Sofa, Table, Purple TV Unit
   ========================================================= */
function buildLiving() {
    const g = new THREE.Group();
    g.name = "Living";

    const seatH = 0.42;
    const backH = 0.45;

    // --- Orange L-shaped Corner Sofa in South-West (SW) corner ---
    // Make the sofa 100% FLUSH against the West wall and South wall (zero gap):
    const westWallInnerX = ROOM.minX + ROOM.wallThickness / 2;   // -3.40 + 0.10 = -3.30
    const southWallInnerZ = ROOM.maxZ - ROOM.wallThickness / 2; // +7.30 - 0.10 = +7.20

    const backThk = 0.18;
    const sofaDepth = 0.90;
    const seatDepth = sofaDepth - backThk; // 0.72

    // 1. West segment (runs North-South along West wall, flush against westWallInnerX)
    const wLen = 3.20; // length along Z
    const wCenterZ = southWallInnerZ - wLen / 2; // 5.60

    // West backrest (outer face touches West wall at -3.30)
    const wBackX = westWallInnerX + backThk / 2; // -3.21
    g.add(box(backThk, backH, wLen, COLORS.sofa, {
        x: wBackX, y: seatH + backH / 2, z: wCenterZ, rough: 0.8,
    }));

    // West seat base
    const wSeatBaseX = westWallInnerX + sofaDepth / 2; // -2.85
    g.add(box(sofaDepth, seatH, wLen, COLORS.sofa, {
        x: wSeatBaseX, y: seatH / 2, z: wCenterZ, rough: 0.8,
    }));

    // West seat cushion
    const wCushionX = westWallInnerX + backThk + seatDepth / 2; // -2.76
    g.add(box(seatDepth, 0.14, wLen - 0.05, COLORS.sofaTrim, {
        x: wCushionX, y: seatH + 0.07, z: wCenterZ, rough: 0.8,
    }));

    // 2. South segment (runs West-East along South wall, flush against southWallInnerZ)
    const sStartX = westWallInnerX + sofaDepth; // -2.40
    const sEndX = 0.10;                         // near balcony door opening
    const sLen = sEndX - sStartX;               // 2.50
    const sCenterX = (sStartX + sEndX) / 2;     // -1.15

    // South backrest (outer face touches South wall at 7.20)
    const sBackZ = southWallInnerZ - backThk / 2; // 7.11
    g.add(box(sLen, backH, backThk, COLORS.sofa, {
        x: sCenterX, y: seatH + backH / 2, z: sBackZ, rough: 0.8,
    }));

    // South seat base
    const sSeatBaseZ = southWallInnerZ - sofaDepth / 2; // 6.75
    g.add(box(sLen, seatH, sofaDepth, COLORS.sofa, {
        x: sCenterX, y: seatH / 2, z: sSeatBaseZ, rough: 0.8,
    }));

    // South seat cushion
    const sCushionZ = southWallInnerZ - backThk - seatDepth / 2; // 6.66
    g.add(box(sLen - 0.05, 0.14, seatDepth, COLORS.sofaTrim, {
        x: sCenterX, y: seatH + 0.07, z: sCushionZ, rough: 0.8,
    }));

    // Corner backrest junction (seamless corner cube)
    g.add(box(backThk, backH, backThk, COLORS.sofa, {
        x: wBackX, y: seatH + backH / 2, z: sBackZ, rough: 0.8,
    }));

    // --- Coffee Table (Yellow matching drawing) ---
    const ctX = -1.25;
    const ctZ = 5.30;
    const ctW = 0.95;
    const ctD = 0.70;
    g.add(box(ctW, 0.06, ctD, COLORS.tableYellow, {
        x: ctX, y: 0.38, z: ctZ, rough: 0.5,
    }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        g.add(box(0.06, 0.38, 0.06, COLORS.woodDark, {
            x: ctX + sx * (ctW / 2 - 0.08), y: 0.19, z: ctZ + sz * (ctD / 2 - 0.08),
        }));
    });

    // --- Purple TV Unit Console along East wall ---
    const tvUnitX = ROOM.maxX - 0.35; // Hugs East wall
    const tvUnitZ = 4.8;
    const tvUnitLen = 3.0;
    const tvUnitH = 0.45;
    const tvUnitD = 0.45;

    // Purple media console
    g.add(box(tvUnitD, tvUnitH, tvUnitLen, COLORS.tvPurple, {
        x: tvUnitX, y: tvUnitH / 2, z: tvUnitZ, rough: 0.4, metal: 0.1,
    }));

    // Wall-mounted Flat Screen TV
    const tvX = ROOM.maxX - 0.08;
    const tvY = 1.45;
    const tvW = 2.0;
    const tvH = 1.1;
    // TV Frame / bezel
    g.add(box(0.04, tvH, tvW, COLORS.frame, {
        x: tvX, y: tvY, z: tvUnitZ, metal: 0.6, rough: 0.3,
    }));
    // Glossy screen
    g.add(box(0.05, tvH - 0.08, tvW - 0.08, COLORS.tvScreen, {
        x: tvX - 0.01, y: tvY, z: tvUnitZ, roughness: 0.15, metal: 0.85,
    }));

    return g;
}

/* ---------- Public API ---------- */
export function buildFurniture() {
    const group = new THREE.Group();
    group.name = "Furniture";
    group.add(buildBathroom());
    group.add(buildKitchen());
    group.add(buildDining());
    group.add(buildLiving());
    return group;
}

