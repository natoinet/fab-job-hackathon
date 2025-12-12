import React from 'react';
import { StrategyPlan } from '../types';
import HeroPanel from './HeroPanel';
import { ArrowRight, Lightbulb, Mic } from 'lucide-react';

interface StrategyViewProps {
  data: StrategyPlan;
}

const StrategyView: React.FC<StrategyViewProps> = ({ data }) => {
  return (
    <div className="space-y-6 animate-fade-in">
        <HeroPanel title="The Strategist's Plan">
            <div className="flex items-start gap-4 mb-6">
                <div className="bg-fab-lime p-3 rounded-full border-2 border-black">
                    <Mic className="w-6 h-6 text-black" />
                </div>
                <div>
                    <h4 className="font-bangers text-xl mb-1">Recommended Tone</h4>
                    <p className="text-lg font-medium text-fab-purple">"{data.tone}"</p>
                </div>
            </div>
            
            <div className="bg-blue-50 p-4 border-2 border-fab-purple rounded-lg mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="text-fab-purple fill-current" />
                    <h4 className="font-bold text-fab-purple uppercase">Narrative Pivot</h4>
                </div>
                <p className="text-gray-800 leading-relaxed">{data.narrativePivot}</p>
            </div>

            {data.parallelSkills.length > 0 && (
                <div>
                    <h4 className="font-bangers text-lg mb-3 uppercase border-b-2 border-gray-200 pb-1">Skill Adaptability Matrix</h4>
                    <div className="grid gap-3">
                        {data.parallelSkills.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white border border-gray-300 p-3 rounded shadow-sm">
                                <span className="text-red-500 line-through decoration-2 decoration-red-500 font-medium">{item.missing}</span>
                                <ArrowRight className="text-gray-400" />
                                <span className="text-green-600 font-bold">{item.parallel}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </HeroPanel>
    </div>
  );
};

export default StrategyView;