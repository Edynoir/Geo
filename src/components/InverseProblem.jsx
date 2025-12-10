import { useState, useEffect } from 'react';
import { vincentyInverse, planeInverse } from '../utils/geodesy';

// eslint-disable-next-line react/prop-types
export default function InverseProblem({ model }) {
    const [inputs, setInputs] = useState({
        c1_1: '', // Lat1 or X1
        c1_2: '', // Lon1 or Y1
        height1: '', // Height 1
        c2_1: '', // Lat2 or X2
        c2_2: '', // Lon2 or Y2
        height2: '', // Height 2
    });
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        setResult(null);
        setError(null);
    }, [model]);

    const handleChange = (e) => {
        setInputs({ ...inputs, [e.target.name]: e.target.value });
        setError(null);
    };

    const handleCalculate = () => {
        const { c1_1, c1_2, height1, c2_1, c2_2, height2 } = inputs;
        if (!c1_1 || !c1_2 || !c2_1 || !c2_2) {
            setError('Бүх талбарыг бөглөнө үү');
            return;
        }

        const h1 = height1 ? parseFloat(height1) : 0;
        const h2 = height2 ? parseFloat(height2) : 0;
        const deltaH = h2 - h1;

        try {
            let calcRes;
            if (model === 'plane') {
                calcRes = planeInverse(
                    parseFloat(c1_1),
                    parseFloat(c1_2),
                    parseFloat(c2_1),
                    parseFloat(c2_2)
                );
            } else {
                // Ellipsoid
                calcRes = vincentyInverse(
                    parseFloat(c1_1),
                    parseFloat(c1_2),
                    parseFloat(c2_1),
                    parseFloat(c2_2)
                );
            }

            if (calcRes && (model === 'plane' || calcRes.s !== undefined)) { // Plane returns { D, alphaDeg }, Ellipsoid {s, ...}
                const horizDist = model === 'plane' ? calcRes.D : calcRes.s;

                // Calculate slope distance and vertical angle
                const slopeDist = Math.sqrt(horizDist * horizDist + deltaH * deltaH);
                const vRad = Math.atan2(deltaH, horizDist);
                const vDeg = (vRad * 180) / Math.PI;

                setResult({
                    s: horizDist,
                    slopeS: slopeDist,
                    vAngle: vDeg,
                    deltaH: deltaH,
                    alpha1: model === 'plane' ? calcRes.alphaDeg : calcRes.alpha1,
                    alpha2: model === 'plane' ? (calcRes.alphaDeg + 180) % 360 : calcRes.alpha2
                });
            }
            else if (!calcRes && model === 'ellipsoid') {
                // Vincenty might return null
                setError('Тооцоолол амжилтгүй боллоо (цэгүүд эсрэг талд байж магадгүй)');
            } else {
                setError('Тооцоолол амжилтгүй боллоо');
            }

        } catch (err) {
            setError('Тооцоаллын явцад алдаа гарлаа');
            console.error(err);
        }
    };

    const isPlane = model === 'plane';
    const labelC1_1 = isPlane ? 'X1 (Хойд)' : 'Өргөрөг 1 (°)';
    const labelC1_2 = isPlane ? 'Y1 (Зүүн)' : 'Уртраг 1 (°)';
    const labelC2_1 = isPlane ? 'X2 (Хойд)' : 'Өргөрөг 2 (°)';
    const labelC2_2 = isPlane ? 'Y2 (Зүүн)' : 'Уртраг 2 (°)';

    const placeholderC1 = isPlane ? 'Координат X' : '-90-аас 90';
    const placeholderC2 = isPlane ? 'Координат Y' : '-180-аас 180';

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto mt-4">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                {isPlane ? 'Хавтгай дээрх урвуу бодлого' : 'Урвуу геодезийн бодлого'}
            </h2>
            <p className="text-sm text-gray-600 mb-4">
                Хоёр цэгийн хоорондох зай болон азимутыг тооцоолох.
            </p>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    {/* Point 1 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC1_1}</label>
                        <input
                            type="number"
                            name="c1_1"
                            value={inputs.c1_1}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC1}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC1_2}</label>
                        <input
                            type="number"
                            name="c1_2"
                            value={inputs.c1_2}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC2}
                        />
                    </div>
                    <div className="col-span-2">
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

                    {/* Point 2 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC2_1}</label>
                        <input
                            type="number"
                            name="c2_1"
                            value={inputs.c2_1}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC1}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">{labelC2_2}</label>
                        <input
                            type="number"
                            name="c2_2"
                            value={inputs.c2_2}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder={placeholderC2}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Өндөр 2 (м)</label>
                        <input
                            type="number"
                            name="height2"
                            value={inputs.height2}
                            onChange={handleChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            placeholder="0 (Сонголтоор)"
                        />
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    onClick={handleCalculate}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                >
                    Зай ба азимутыг тооцоолох
                </button>

                {result && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Үр дүн:</h3>
                        <div className="grid grid-cols-1 gap-1 text-sm text-gray-800">
                            <p><span className="font-semibold">Хэвтээ зай:</span> {result.s.toFixed(3)} м</p>
                            <p><span className="font-semibold">Налуу зай:</span> {result.slopeS.toFixed(3)} м</p>
                            <p><span className="font-semibold">Босоо өнцөг:</span> {result.vAngle.toFixed(4)}°</p>
                            <p><span className="font-semibold">Өндөр зөрүү:</span> {result.deltaH.toFixed(3)} м</p>
                            <p><span className="font-semibold">Шууд азимут:</span> {result.alpha1.toFixed(4)}°</p>
                            <p><span className="font-semibold">Урвуу азимут:</span> {result.alpha2.toFixed(4)}°</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
