import { useState } from 'react';
import { calcPolygonArea } from '../utils/geodesy';

export default function AreaCalculation() {
    const [points, setPoints] = useState([{ x: '', y: '' }, { x: '', y: '' }, { x: '', y: '' }]);
    const [result, setResult] = useState(null);

    const handlePointChange = (index, field, value) => {
        const newPoints = [...points];
        newPoints[index][field] = value;
        setPoints(newPoints);
        setResult(null);
    };

    const addPoint = () => {
        setPoints([...points, { x: '', y: '' }]);
    };

    const removePoint = (index) => {
        if (points.length <= 3) return; // Minimum 3 points
        const newPoints = points.filter((_, i) => i !== index);
        setPoints(newPoints);
        setResult(null);
    };

    const handleCalculate = () => {
        // Validate inputs
        const validPoints = points.map(p => ({
            x: parseFloat(p.x),
            y: parseFloat(p.y)
        }));

        if (validPoints.some(p => isNaN(p.x) || isNaN(p.y))) {
            alert("Бүх цэгийн координат тоон утга байх ёстой.");
            return;
        }

        const area = calcPolygonArea(validPoints);
        setResult(area);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto mt-4">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Талбайн тооцоолол</h2>
            <p className="text-sm text-gray-600 mb-4">
                Олон өнцөгтийн оройн цэгүүдийн координатыг (X, Y) оруулж талбайг тооцоолох.
            </p>

            <div className="space-y-4">
                {points.map((point, index) => (
                    <div key={index} className="flex gap-4 items-end">
                        <span className="mb-2 text-gray-500 w-6">{index + 1}.</span>
                        <div>
                            <label className="block text-xs font-medium text-gray-500">Координат X (Хойд)</label>
                            <input
                                type="number"
                                value={point.x}
                                onChange={(e) => handlePointChange(index, 'x', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="X"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500">Координат Y (Зүүн)</label>
                            <input
                                type="number"
                                value={point.y}
                                onChange={(e) => handlePointChange(index, 'y', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="Y"
                            />
                        </div>
                        {points.length > 3 && (
                            <button
                                onClick={() => removePoint(index)}
                                className="mb-1 p-2 text-red-500 hover:text-red-700 cursor-pointer"
                                title="Цэгийг устгах"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                ))}

                <button
                    onClick={addPoint}
                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                >
                    + Цэг нэмэх
                </button>

                <div className="mt-6 pt-4 border-t border-gray-200">
                    <button
                        onClick={handleCalculate}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                    >
                        Талбай тооцоолох
                    </button>
                </div>

                {result !== null && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Үр дүн:</h3>
                        <div className="grid grid-cols-1 gap-1 text-sm text-gray-800">
                            <p><span className="font-semibold">Талбай:</span> {result.toFixed(3)} м²</p>
                            <p><span className="font-semibold">Гектар:</span> {(result / 10000).toFixed(5)} га</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
