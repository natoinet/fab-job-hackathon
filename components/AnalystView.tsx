import React from 'react';
import { GapAnalysisReport } from '../types';
import HeroPanel from './HeroPanel';
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, CheckCircle, XCircle, Search } from 'lucide-react';

interface AnalystViewProps {
  data: GapAnalysisReport;
}

const AnalystView: React.FC<AnalystViewProps> = ({ data }) => {
  const chartData = [
    {
      name: 'Match Score',
      uv: data.matchScore,
      fill: data.matchScore > 70 ? '#10B981' : data.matchScore > 40 ? '#F59E0B' : '#EF4444',
    },
    {
      name: 'Maximum',
      uv: 100,
      fill: '#e5e7eb',
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
      <HeroPanel title="The Analyst Report" className="md:col-span-2">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-full md:w-1/3 h-64 relative">
             <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="60%" 
                outerRadius="100%" 
                barSize={20} 
                data={chartData} 
                startAngle={180} 
                endAngle={0}
              >
                <RadialBar
                  label={{ position: 'insideStart', fill: '#fff' }}
                  background
                  dataKey="uv"
                />
                <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{top: 0, left: 0}} />
                <Tooltip />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-0 text-center">
                <p className="text-4xl font-bangers text-fab-purple">{data.matchScore}%</p>
                <p className="text-sm font-bold text-gray-500 uppercase">Match</p>
            </div>
          </div>

          <div className="w-full md:w-2/3 space-y-4">
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="text-red-500" />
                    <h4 className="font-bold text-red-500 uppercase">Dr. Evil's Trap (Pain Point)</h4>
                </div>
                <p className="text-gray-800 italic">"{data.hiringManagerPainPoint}"</p>
            </div>
          </div>
        </div>
      </HeroPanel>

      <HeroPanel title="Missing Arsenal (Hard Skills)">
        {data.missingHardSkills.length === 0 ? (
             <div className="flex items-center gap-2 text-green-600">
                 <CheckCircle /> <span>Fully Equipped!</span>
             </div>
        ) : (
            <ul className="space-y-2">
                {data.missingHardSkills.map((skill, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-700">
                        <XCircle className="w-4 h-4 text-fab-pink" />
                        <span>{skill}</span>
                    </li>
                ))}
            </ul>
        )}
      </HeroPanel>

      <HeroPanel title="Vibe Check (Soft Skills)">
        {data.missingSoftSkills.length === 0 ? (
             <div className="flex items-center gap-2 text-green-600">
                 <CheckCircle /> <span>Vibe Matched!</span>
             </div>
        ) : (
            <ul className="space-y-2">
                {data.missingSoftSkills.map((skill, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-700">
                        <Search className="w-4 h-4 text-fab-purple" />
                        <span>{skill}</span>
                    </li>
                ))}
            </ul>
        )}
      </HeroPanel>
    </div>
  );
};

export default AnalystView;