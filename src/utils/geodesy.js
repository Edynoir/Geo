/**
 * WGS-84 Ellipsoid Constants
 */
const a = 6378137.0; // semi-major axis in meters
const f = 1 / 298.257223563; // flattening
const b = (1 - f) * a; // semi-minor axis

const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

/**
 * Solves the Direct Geodetic Problem using Vincenty's formulae.
 * Given a starting point (lat1, lon1), forward azimuth (alpha1), and distance (s),
 * calculates the destination point (lat2, lon2) and reverse azimuth (alpha2).
 *
 * @param {number} lat1 - Latitude of starting point in degrees
 * @param {number} lon1 - Longitude of starting point in degrees
 * @param {number} alpha1 - Forward azimuth in degrees
 * @param {number} s - Distance in meters
 * @returns {object} { lat2, lon2, alpha2 }
 */
export function vincentyDirect(lat1, lon1, alpha1, s) {
    const phi1 = toRad(lat1);
    const L1 = toRad(lon1);
    const alpha1Rad = toRad(alpha1);

    const tanU1 = (1 - f) * Math.tan(phi1);
    const cosU1 = 1 / Math.sqrt(1 + tanU1 * tanU1);
    const sinU1 = tanU1 * cosU1;

    const sigma1 = Math.atan2(tanU1, Math.cos(alpha1Rad));
    const sinAlpha = cosU1 * Math.sin(alpha1Rad);
    const cosSqAlpha = 1 - sinAlpha * sinAlpha;
    const uSq = (cosSqAlpha * (a * a - b * b)) / (b * b);
    const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));

    let sigma = s / (b * A);
    let sigmaP = 2 * Math.PI;
    let cos2SigmaM, sinSigma, cosSigma, deltaSigma;

    let iterLimit = 100;
    while (Math.abs(sigma - sigmaP) > 1e-12 && --iterLimit > 0) {
        cos2SigmaM = Math.cos(2 * sigma1 + sigma);
        sinSigma = Math.sin(sigma);
        cosSigma = Math.cos(sigma);
        deltaSigma =
            B *
            sinSigma *
            (cos2SigmaM +
                (B / 4) *
                (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
                    (B / 6) *
                    cos2SigmaM *
                    (-3 + 4 * sinSigma * sinSigma) *
                    (-3 + 4 * cos2SigmaM * cos2SigmaM)));
        sigmaP = sigma;
        sigma = s / (b * A) + deltaSigma;
    }

    if (iterLimit === 0) return null; // formula failed to converge

    const tmp = sinU1 * sinSigma - cosU1 * cosSigma * Math.cos(alpha1Rad);
    const lat2 = Math.atan2(
        sinU1 * cosSigma + cosU1 * sinSigma * Math.cos(alpha1Rad),
        (1 - f) * Math.sqrt(sinAlpha * sinAlpha + tmp * tmp)
    );
    const lambda = Math.atan2(
        sinSigma * Math.sin(alpha1Rad),
        cosU1 * cosSigma - sinU1 * sinSigma * Math.cos(alpha1Rad)
    );
    const C = (f / 16) * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
    const L =
        lambda -
        (1 - C) *
        f *
        sinAlpha *
        (sigma +
            C *
            sinSigma *
            (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));

    let alpha2 = Math.atan2(sinAlpha, -tmp);

    return {
        lat2: toDeg(lat2),
        lon2: toDeg(L1 + L),
        alpha2: (toDeg(alpha2) + 360) % 360, // Normalize to 0-360
    };
}

/**
 * Solves the Inverse Geodetic Problem using Vincenty's formulae.
 * Given two points (lat1, lon1) and (lat2, lon2),
 * calculates the ellipsoidal distance (s) and forward/reverse azimuths.
 *
 * @param {number} lat1 - Latitude of starting point in degrees
 * @param {number} lon1 - Longitude of starting point in degrees
 * @param {number} lat2 - Latitude of destination point in degrees
 * @param {number} lon2 - Longitude of destination point in degrees
 * @returns {object} { s, alpha1, alpha2 }
 */
export function vincentyInverse(lat1, lon1, lat2, lon2) {
    const phi1 = toRad(lat1);
    const L1 = toRad(lon1);
    const phi2 = toRad(lat2);
    const L2 = toRad(lon2);

    const U1 = Math.atan((1 - f) * Math.tan(phi1));
    const U2 = Math.atan((1 - f) * Math.tan(phi2));
    const L = L2 - L1;

    let lambda = L;
    let lambdaP = 2 * Math.PI;
    let iterLimit = 100;
    let sinSigma, cosSigma, sigma, sinAlpha, cosSqAlpha, cos2SigmaM, C;

    const sinU1 = Math.sin(U1);
    const cosU1 = Math.cos(U1);
    const sinU2 = Math.sin(U2);
    const cosU2 = Math.cos(U2);

    while (Math.abs(lambda - lambdaP) > 1e-12 && --iterLimit > 0) {
        const sinLambda = Math.sin(lambda);
        const cosLambda = Math.cos(lambda);
        sinSigma = Math.sqrt(
            cosU2 * sinLambda * (cosU2 * sinLambda) +
            (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda) *
            (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda)
        );

        if (sinSigma === 0) return { s: 0, alpha1: 0, alpha2: 0 };

        cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
        sigma = Math.atan2(sinSigma, cosSigma);
        sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
        cosSqAlpha = 1 - sinAlpha * sinAlpha;
        cos2SigmaM = cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha;

        if (isNaN(cos2SigmaM)) cos2SigmaM = 0; // Equatorial line: cosSqAlpha=0

        C = (f / 16) * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
        lambdaP = lambda;
        lambda =
            L +
            (1 - C) *
            f *
            sinAlpha *
            (sigma +
                C *
                sinSigma *
                (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
    }

    if (iterLimit === 0) return null; // formula failed to converge

    const uSq = (cosSqAlpha * (a * a - b * b)) / (b * b);
    const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
    const deltaSigma =
        B *
        sinSigma *
        (cos2SigmaM +
            (B / 4) *
            (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
                (B / 6) *
                cos2SigmaM *
                (-3 + 4 * sinSigma * sinSigma) *
                (-3 + 4 * cos2SigmaM * cos2SigmaM)));

    const s = b * A * (sigma - deltaSigma);
    const alpha1 = Math.atan2(
        cosU2 * Math.sin(lambda),
        cosU1 * sinU2 - sinU1 * cosU2 * Math.cos(lambda)
    );
    const alpha2 = Math.atan2(
        cosU1 * Math.sin(lambda),
        -sinU1 * cosU2 + cosU1 * sinU2 * Math.cos(lambda)
    );

    return {
        s: s,
        alpha1: (toDeg(alpha1) + 360) % 360,
        alpha2: (toDeg(alpha2) + 180) % 360, // Reverse azimuth conventionally
    };
}

/**
 * Normalizes an angle in degrees to [0, 360).
 */
const normalizeDeg = (deg) => ((deg % 360) + 360) % 360;

/**
 * Solves the Direct Plane Problem (Cartesian).
 * Given starting coordinates (XA, YA), distance (D), and azimuth (alphaDeg),
 * calculates destination coordinates (XB, YB).
 *
 * @param {number} XA - X coordinate of starting point (North)
 * @param {number} YA - Y coordinate of starting point (East)
 * @param {number} D - Distance
 * @param {number} alphaDeg - Azimuth in degrees
 * @returns {object} { XB, YB }
 */
export function planeForward(XA, YA, D, alphaDeg) {
    const a = toRad(alphaDeg);
    const dX = D * Math.cos(a);
    const dY = D * Math.sin(a);
    // Note: Usually in geodesy X is North, Y is East. Formula provided:
    // dX = D * cos(a) -> adjacent.
    // dY = D * sin(a) -> opposite.
    // If Azimuth is from North (X axis), then dX is change in X, dY is change in Y.
    return { XB: XA + dX, YB: YA + dY };
}

/**
 * Solves the Inverse Plane Problem (Cartesian).
 * Given two points (XA, YA) and (XB, YB),
 * calculates distance (D) and azimuth (alphaDeg).
 *
 * @param {number} XA - X coordinate of starting point
 * @param {number} YA - Y coordinate of starting point
 * @param {number} XB - X coordinate of destination point
 * @param {number} YB - Y coordinate of destination point
 * @returns {object} { D, alphaDeg }
 */
export function planeInverse(XA, YA, XB, YB) {
    const dX = XB - XA;
    const dY = YB - YA;
    const D = Math.hypot(dX, dY); // sqrt(dX^2 + dY^2)
    let alphaDeg;
    if (D === 0) {
        alphaDeg = 0; // undefined azimuth, return 0
    } else {
        // atan2(y, x). If Azimuth is angle from X axis (North) clockwise?
        // Math.atan2(dY, dX) returns angle from positive X axis.
        // If we assume standard math coordinates where 0 deg is East (X axis), it's different.
        // BUT the user provided instructions imply standard math: a = degToRad(alpha).
        // dX = D*cos(a), dY = D*sin(a).
        // So alpha is angle from X axis.
        alphaDeg = normalizeDeg(toDeg(Math.atan2(dY, dX)));
    }
    return { D, alphaDeg };
}

/**
 * Calculates the area of a polygon given a list of vertices (X, Y).
 * Using the Shoelace Formula.
 * @param {Array<{x: number, y: number}>} points
 * @returns {number} Area in same units squared as inputs (e.g. sq meters)
 */
export function calcPolygonArea(points) {
    if (!points || points.length < 3) return 0;
    let area = 0;
    const n = points.length;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return Math.abs(area) / 2.0;
}
