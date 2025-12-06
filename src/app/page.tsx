'use client';

import { useState } from 'react';
import { Upload, FileText, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

// Types for our analysis response
interface Risk {
  severity: 'High' | 'Medium' | 'Low';
  clause: string;
  explanation: string;
  recommendation: string;
}

interface AnalysisResult {
  summary: string;
  risks: Risk[];
  score: number;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const analyzeDocument = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setResult(data.analysis);
    } catch (error) {
      alert('Error analyzing document');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      {/* Header [cite: 1] */}
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">LegalAI Pro</h1>
        <p className="text-slate-600">Democratizing legal document understanding</p>
      </header>

      <div className="max-w-4xl mx-auto grid gap-8">
        
        {/* Upload Section  */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-10 hover:bg-slate-50 transition">
            <Upload className="w-12 h-12 mx-auto text-slate-400 mb-4" />
            <p className="text-lg mb-4">Upload your contract (PDF)</p>
            <input 
              type="file" 
              accept=".pdf" 
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
          
          {file && (
            <button
              onClick={analyzeDocument}
              disabled={loading}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-slate-400 transition"
            >
              {loading ? 'Analyzing with AI...' : 'Analyze Document'}
            </button>
          )}
        </div>

        {/* Results Dashboard [cite: 32, 42] */}
        {result && (
          <div className="space-y-6">
            
            {/* Score Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Document Safety Score</h2>
                <p className="text-slate-500">Based on AI risk assessment</p>
              </div>
              <div className={`text-4xl font-bold ${result.score > 80 ? 'text-green-600' : result.score > 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                {result.score}/100
              </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Executive Summary
              </h3>
              <p className="text-slate-700 leading-relaxed">{result.summary}</p>
            </div>

            {/* Risk Analysis List [cite: 34] */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Detected Risks & Recommendations</h3>
              {result.risks.map((risk, idx) => (
                <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-l-red-500 border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      risk.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {risk.severity} Risk
                    </span>
                  </div>
                  
                  {/* The "Clause-by-Clause Explanation"  */}
                  <div className="mb-4 bg-slate-50 p-4 rounded-lg italic text-slate-600 border border-slate-100">
                    "{risk.clause}"
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="font-semibold text-slate-900 mb-1">Plain English Explanation:</h4>
                    <p className="text-slate-700">{risk.explanation}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-blue-700 mb-1 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Recommendation:
                    </h4>
                    <p className="text-slate-700">{risk.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </main>
  );
}