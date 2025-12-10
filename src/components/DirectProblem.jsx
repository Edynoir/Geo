import { useState, useEffect } from 'react';
import { vincentyDirect, planeForward } from '../utils/geodesy';

// eslint-disable-next-line react/prop-types
export default function DirectProblem({ model }) {
    const [inputs, setInputs] = useState({
        c1: '', // Lat or X
        c2: '', // Lon or Y
        height1: '',
        azimuth: '',
        distance: '',
        vArrow: '', // Vertical Angle
        isSlope: false,
    });
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    // Reset result when model changes
    useEffect(() => {
        setResult(null);
        setError(null);
    }, [model]);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setInputs({ ...inputs, [e.target.name]: value });
        setError(null);
    };

    const handleCalculate = () => {
        const { c1, c2, height1, azimuth, distance, vArrow, isSlope } = inputs;
        if (!c1 || !c2 || !azimuth || !distance) {
            setError('Бүх талбарыг бөглөнө үү');
            return;
        }

        // 3D Logic
        const h1 = height1 ? parseFloat(height1) : 0;
        const dist = parseFloat(distance);
        const vC = vArrow ? parseFloat(vArrow) : 0; // Vertical angle in degrees
        const vRad = (vC * Math.PI) / 180;

        // If slope distance, convert to horizontal
        let horizDist = dist;
        let deltaH = 0;

        // Simple 3D components check
        if (vC !== 0 || isSlope) {
            // Calculate components
            // If Vertical Angle is provided
            if (isSlope) {
                horizDist = dist * Math.cos(vRad);
                deltaH = dist * Math.sin(vRad);
            } else {
                // If horizontal dist given, simple trig for deltaH
                // If angle is 0, deltaH is 0
                deltaH = dist * Math.tan(vRad);
            }
        } else {
            // Flat, no vertical angle
            horizDist = dist;
            deltaH = 0;
        }

        const h2 = h1 + deltaH;

        try {
            let res;
            if (model === 'plane') {
                res = planeForward(
                    parseFloat(c1),
                    parseFloat(c2),
                    horizDist, // Use horizontal distance
                    parseFloat(azimuth)
                );
                if (res) {
                    setResult({
                        c1: res.XB,
                        c2: res.YB,
                        alpha2: (parseFloat(azimuth) + 180) % 360,
                        h2: h2,
                        deltaH: deltaH,
                        horizDist: horizDist
                    });
                }
            } else {
                // Ellipsoid
                res = vincentyDirect(
                    parseFloat(c1),
                    parseFloat(c2),
                    parseFloat(azimuth),
                    horizDist // Use horizontal distance
                );
                if (res) {
                    setResult({
                        c1: res.lat2,
                        c2: res.lon2,
                        alpha2: res.alpha2,
                        h2: h2,
                        deltaH: deltaH,
                        horizDist: horizDist
                    });
                }
            }

            if (!res) {
                setError('Тооцоолол амжилтгүй боллоо');
            }
        } catch (err) {
            setError('Тооцоаллын явцад алдаа гарлаа');
            console.error(err);
        }
    };

    const isPlane = model === 'plane';
    const labelC1 = isPlane ? 'X (Хойд)' : 'Өргөрөг 1 (°)';
    const labelC2 = isPlane ? 'Y (Зүүн)' : 'Уртраг 1 (°)';
    const placeholderC1 = isPlane ? 'Координат X' : '-90-аас 90';
    const placeholderC2 = isPlane ? 'Координат Y' : '-180-аас 180';

    const resultLabelC1 = isPlane ? 'Хүрэх X:' : 'Хүрэх өргөрөг:';
    const resultLabelC2 = isPlane ? 'Хүрэх Y:' : 'Хүрэх уртраг:';

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto mt-4">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                {isPlane ? 'Хавтгай дээрх шууд бодлого' : 'Шууд геодезийн бодлого'}
            </h2>
            <p className="text-sm text-gray-600 mb-4">
                {isPlane
                    ? 'X, Y координат, азимут, зайг өгөгдсөн үед хүрэх цэгийг тооцоолох.'
                    : 'Эхлэлийн цэг, азимут, зайг өгөгдсөн үед хүрэх цэгийн солбицлыг тооцоолох.'}
            </p>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC1}</label>
                        <input
                            type="number"
                            name="c1"
                            value={inputs.c1}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC1}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC2}</label>
                        <input
                            type="number"
                            name="c2"
                            value={inputs.c2}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC2}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Өндөр 1 (м)</label>
                        <input
                            type="number"
                            name="height1"
                            value={inputs.height1}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder="0 (Сонголтоор)"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Босоо өнцөг (°)</label>
                        <input
                            type="number"
                            name="vArrow"
                            value={inputs.vArrow}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder="0 (Сонголтоор)"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Шууд азимут (°)</label>
                    <input
                        type="number"
                        name="azimuth"
                        value={inputs.azimuth}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                        placeholder="0-ээс 360"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Зай (метр)</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            name="distance"
                            value={inputs.distance}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder="ж.нь. 10000"
                        />
                        <div className="flex items-center mt-1">
                            <input
                                id="isSlope"
                                type="checkbox"
                                name="isSlope"
                                checked={inputs.isSlope}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                            />
                            <label htmlFor="isSlope" className="ml-2 block text-sm text-gray-900">
                                Налуу зай
                            </label>
                        </div>
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    onClick={handleCalculate}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                >
                    Хүрэх цэгийг тооцоолох
                </button>

                {result && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Үр дүн:</h3>
                        <div className="grid grid-cols-1 gap-1 text-sm text-gray-800">
                            <p><span className="font-semibold">{resultLabelC1}</span> {result.c1.toFixed(isPlane ? 3 : 8)}{isPlane ? '' : '°'}</p>
                            <p><span className="font-semibold">{resultLabelC2}</span> {result.c2.toFixed(isPlane ? 3 : 8)}{isPlane ? '' : '°'}</p>
                            <p><span className="font-semibold">Өндөр 2:</span> {result.h2.toFixed(3)} м</p>
                            <p><span className="font-semibold">Өндөр зөрүү:</span> {result.deltaH.toFixed(3)} м</p>
                            <p><span className="font-semibold">Хэвтээ зай:</span> {result.horizDist.toFixed(3)} м</p>
                            <p><span className="font-semibold">Урвуу азимут:</span> {result.alpha2.toFixed(4)}°</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
