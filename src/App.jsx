import { useState } from 'react';
import DirectProblem from './components/DirectProblem';
import InverseProblem from './components/InverseProblem';
import AreaCalculation from './components/AreaCalculation';
import './index.css';

function App() {
  const [mode, setMode] = useState('direct');
  const [model, setModel] = useState('ellipsoid'); // 'ellipsoid' or 'plane'

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-2">
            Геодезийн Тооцоолуур
          </h1>
          <p className="text-lg text-gray-600">
            {model === 'ellipsoid'
              ? 'WGS-84 эллипсоид дээрх Винсентийн томъёог ашиглан өндөр нарийвчлалтай тооцоолол.'
              : 'Хавтгай тэгш өнцөгт солбицлын систем дээрх тооцоолол.'}
          </p>
        </div>

        <div className="flex justify-center mb-6">
          <div className="bg-white p-1 rounded-lg shadow-sm border border-gray-200 inline-flex">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${model === 'ellipsoid' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              onClick={() => setModel('ellipsoid')}
            >
              Эллипсоид (WGS-84)
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${model === 'plane' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:text-gray-900'
                }`}
              onClick={() => setModel('plane')}
            >
              Хавтгай (X, Y)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              className={`flex-1 py-4 px-6 text-center font-medium focus:outline-none transition-colors duration-200 cursor-pointer ${mode === 'direct'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              onClick={() => setMode('direct')}
            >
              Шууд Бодлого
            </button>
            <button
              className={`flex-1 py-4 px-6 text-center font-medium focus:outline-none transition-colors duration-200 cursor-pointer ${mode === 'inverse'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              onClick={() => setMode('inverse')}
            >
              Урвуу Бодлого
            </button>
            <button
              className={`flex-1 py-4 px-6 text-center font-medium focus:outline-none transition-colors duration-200 cursor-pointer ${mode === 'area'
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              onClick={() => setMode('area')}
            >
              Талбай
            </button>
          </div>

          <div className="p-6 bg-gray-50/50 min-h-[400px]">
            {mode === 'direct' && <DirectProblem model={model} />}
            {mode === 'inverse' && <InverseProblem model={model} />}
            {mode === 'area' && <AreaCalculation />}
          </div>
        </div>

        <footer className="mt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Геодезийн Тооцоолуур. {model === 'ellipsoid' ? 'WGS-84 Стандарт.' : 'Хавтгай геометр.'}</p>
        </footer>
      </div>
    </div>
  );
}

export default App;