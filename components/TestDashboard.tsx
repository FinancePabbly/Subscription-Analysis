import React, { useState, useEffect } from 'react';
import runner from '../tests/app.test';
import { TestSuite, TestResult } from '../utils/testRunner';
import { Play, CheckCircle, XCircle, Clock, Terminal, Shield, AlertCircle } from 'lucide-react';

const TestDashboard: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<Record<string, TestResult[]>>({});
  const [progress, setProgress] = useState(0);

  const runAllTests = async () => {
    setIsRunning(true);
    setResults({});
    setProgress(0);
    
    const totalSuites = runner.suites.length;
    const newResults: Record<string, TestResult[]> = {};

    for (let i = 0; i < totalSuites; i++) {
        const suite = runner.suites[i];
        // Slight artificial delay for visual effect
        await new Promise(r => setTimeout(r, 400));
        const suiteResults = await suite.run();
        newResults[suite.name] = suiteResults;
        setResults({ ...newResults });
        setProgress(((i + 1) / totalSuites) * 100);
    }

    setIsRunning(false);
  };

  const totalTests = Object.values(results).flat().length;
  const passedTests = Object.values(results).flat().filter(r => r.passed).length;
  const failedTests = totalTests - passedTests;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
       <div className="flex justify-between items-center">
          <div>
             <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Diagnostics</h1>
             <p className="text-slate-500 mt-2 font-medium">Run unit tests and verify system integrity.</p>
          </div>
          <button 
            onClick={runAllTests}
            disabled={isRunning}
            className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2 ${
                isRunning ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 hover:-translate-y-0.5'
            }`}
          >
            {isRunning ? <Clock className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {isRunning ? 'Running Diagnostics...' : 'Run All Tests'}
          </button>
       </div>

       {/* Status Overview */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-4">
             <div className={`p-3 rounded-xl ${passedTests > 0 && failedTests === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                <CheckCircle className="w-8 h-8" />
             </div>
             <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Tests Passed</p>
                <p className="text-3xl font-bold text-slate-900">{passedTests}</p>
             </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-4">
             <div className={`p-3 rounded-xl ${failedTests > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                <XCircle className="w-8 h-8" />
             </div>
             <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Tests Failed</p>
                <p className="text-3xl font-bold text-slate-900">{failedTests}</p>
             </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-4">
             <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
                <Terminal className="w-8 h-8" />
             </div>
             <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Suites Detected</p>
                <p className="text-3xl font-bold text-slate-900">{runner.suites.length}</p>
             </div>
          </div>
       </div>

       {/* Progress Bar */}
       {isRunning && (
           <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
               <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
           </div>
       )}

       {/* Test Results Feed */}
       <div className="space-y-6">
          {runner.suites.map((suite) => {
             const suiteResults = results[suite.name];
             if (!suiteResults && !isRunning) return null; // Hide if not run yet

             return (
                 <div key={suite.name} className="bg-white rounded-3xl border border-slate-200 shadow-soft overflow-hidden">
                    <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-indigo-500" />
                            {suite.name}
                        </h3>
                        {suiteResults && (
                            <span className="text-xs font-bold text-slate-400 uppercase">{suiteResults.length} tests executed</span>
                        )}
                    </div>
                    
                    {!suiteResults ? (
                        <div className="p-8 text-center text-slate-400 italic">Waiting for runner...</div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {suiteResults.map((test) => (
                                <div key={test.id} className="px-8 py-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        {test.passed ? (
                                            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                                <CheckCircle className="w-3.5 h-3.5" />
                                            </div>
                                        ) : (
                                            <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                                                <XCircle className="w-3.5 h-3.5" />
                                            </div>
                                        )}
                                        <div>
                                            <p className={`text-sm font-medium ${test.passed ? 'text-slate-700' : 'text-rose-700'}`}>
                                                {test.description}
                                            </p>
                                            {test.error && (
                                                <p className="text-xs text-rose-500 mt-1 font-mono bg-rose-50 p-1 rounded inline-block">{test.error}</p>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-xs font-mono text-slate-400">{test.duration.toFixed(1)}ms</span>
                                </div>
                            ))}
                        </div>
                    )}
                 </div>
             );
          })}
       </div>
    </div>
  );
};

export default TestDashboard;