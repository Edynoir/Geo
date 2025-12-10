import { vincentyDirect, vincentyInverse } from './geodesy.js';

console.log("Running Geodetic Verification...");

// Test 1: Direct Problem - London (51.5074 N, 0.1278 W) 1000m South (180 deg)
const londonLat = 51.5074;
const londonLon = -0.1278;
const dist = 1000;
const az = 180;
const res1 = vincentyDirect(londonLat, londonLon, az, dist);
console.log("Test 1 Direct (London 1km South):");
console.log(`Expected Lat: < ${londonLat}, Actual: ${res1.lat2}`);
console.log(`Expected Lon: ~ ${londonLon}, Actual: ${res1.lon2}`);
console.log("--------------------------------------------------");

// Test 2: Inverse Problem - Equator distance 1 degree
const p1 = { lat: 0, lon: 0 };
const p2 = { lat: 0, lon: 1 };
const res2 = vincentyInverse(p1.lat, p1.lon, p2.lat, p2.lon);
console.log("Test 2 Inverse (0,0 to 0,1):");
// 1 degree lat is approx 111km, but 1 deg lon at equator is also approx 111km (actually ~111.32km)
console.log(`Expected Distance: ~111319m, Actual: ${res2.s}`);
console.log(`Expected Fwd Azimuth: 90, Actual: ${res2.alpha1}`);
console.log(`Expected Rev Azimuth: 270, Actual: ${res2.alpha2}`);
console.log("--------------------------------------------------");

// Test 3: Antipodalish - shouldn't crash, might return null or handle gracefully if strict antipodal
// Vincenty fails for exact antipodal points usually.
const start = { lat: 0, lon: 0 };
const end = { lat: 0.5, lon: 179.5 };
const res3 = vincentyInverse(start.lat, start.lon, end.lat, end.lon);
console.log("Test 3 Long Distance:");
if (res3) {
    console.log(`Distance: ${res3.s}`);
} else {
    console.log("Failed to converge (expected for near antipodal with Vincenty sometimes)");
}

import { planeForward, planeInverse } from './geodesy.js';
console.log("--------------------------------------------------");
console.log("Running Plane Verification...");
// Test 4: Plane Direct
// Start 0,0. Dist 100, Az 90 (East). Should be 0, 100. (X=North, Y=East)
const pF = planeForward(0, 0, 100, 90);
console.log(`Test 4 Plane Direct (0,0 Az90 Dist100):`);
console.log(`Expected X: 0, Actual: ${pF.XB.toFixed(5)}`);
console.log(`Expected Y: 100, Actual: ${pF.YB.toFixed(5)}`);

// Test 5: Plane Inverse
// Start 0,0. End 100, 100. 
// Dist = sqrt(100^2 + 100^2) = 141.421
// Azimuth = 45 deg
const pI = planeInverse(0, 0, 100, 100);
console.log(`Test 5 Plane Inverse (0,0 to 100,100):`);
console.log(`Expected Dist: 141.421, Actual: ${pI.D.toFixed(3)}`);
console.log(`Expected Az: 45, Actual: ${pI.alphaDeg.toFixed(3)}`);

import { calcPolygonArea } from './geodesy.js';
console.log("--------------------------------------------------");
console.log("Running Area Verification...");
// Test 6: Square Area
// (0,0), (0,10), (10,10), (10,0) -> 10x10 = 100
const points = [
    { x: 0, y: 0 },
    { x: 0, y: 10 },
    { x: 10, y: 10 },
    { x: 10, y: 0 }
];
const area = calcPolygonArea(points);
console.log(`Test 6 Area (10x10):`);
console.log(`Expected Area: 100, Actual: ${area}`);


