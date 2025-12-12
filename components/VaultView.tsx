import React from 'react';
import { SavedMission } from '../types';
import HeroPanel from './HeroPanel';
import ComicButton from './ComicButton';
import { Trash2, Eye, Archive } from 'lucide-react';

interface VaultViewProps {
  missions: SavedMission[];
  onLoad: (mission: SavedMission) => void;
  onDelete: (id: string) => void;
}

const VaultView: React.FC<VaultViewProps> = ({ missions, onLoad, onDelete }) => {
  return (
    <div className="animate-fade-in-up">
      <HeroPanel title="Mission Archives">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-gray-800 p-3 rounded-full border-2 border-black">
            <Archive className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bangers">Secret Vault</h2>
            <p className="text-gray-600">Access your past tailored identities.</p>
          </div>
        </div>

        {missions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
            <p className="text-gray-500 font-bold uppercase">No missions archived yet.</p>
            <p className="text-sm text-gray-400 mt-2">Complete a mission and save it to see it here.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {missions.map((mission) => (
              <div key={mission.id} className="bg-white border-2 border-black p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex-1">
                    <h3 className="font-bold text-lg text-hero-blue">{mission.jobTitle || 'Unknown Mission'}</h3>
                    <p className="text-sm font-bold text-gray-500 uppercase">{mission.companyName || 'Classified Company'}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(mission.timestamp).toLocaleDateString()} • {new Date(mission.timestamp).toLocaleTimeString()}</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <ComicButton 
                        onClick={() => onLoad(mission)} 
                        className="px-4 py-2 text-sm"
                        variant="primary"
                    >
                        <div className="flex items-center gap-2">
                            <Eye className="w-4 h-4" /> Open
                        </div>
                    </ComicButton>
                    <button 
                        onClick={() => onDelete(mission.id)}
                        className="p-3 bg-red-100 hover:bg-red-200 text-red-600 border-2 border-transparent hover:border-red-600 rounded transition-colors"
                        title="Delete Mission"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </HeroPanel>
    </div>
  );
};

export default VaultView;