/* =========================================================
   SmartHome 3D — Global Configuration (Phase 1)
   Central place for tunable constants used across the app.
   ========================================================= */

export const CONFIG = {
    // Renderer / scene
    scene: {
        background: 0x0d1117,
        fog: { color: 0x0d1117, near: 30, far: 90 },
    },

    // Camera
    camera: {
        fov: 55,
        near: 0.1,
        far: 500,
        // Initial position (looking down at the floor plan from South-East corner)
        position: { x: 13, y: 16, z: 15 },
        target: { x: 0, y: 0, z: 0 },
    },

    // Orbit controls limits
    controls: {
        enableDamping: true,
        dampingFactor: 0.08,
        minDistance: 6,
        maxDistance: 60,
        // Prevent the camera from going below the floor
        maxPolarAngle: Math.PI / 2.1,
    },

    // Lighting
    lights: {
        ambientColor: 0xffffff,
        ambientIntensity: 0.55,
        dirColor: 0xffffff,
        dirIntensity: 1.1,
        dirPosition: { x: 15, y: 25, z: 12 },
    },

    // Ground grid helper (temporary reference in Phase 1)
    grid: {
        size: 40,
        divisions: 40,
        color1: 0x2b333d,
        color2: 0x1f2630,
    },
};
