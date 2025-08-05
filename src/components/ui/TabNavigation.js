import React from 'react';
import { Search, Network, Target, BarChart3 } from 'lucide-react';

const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'search', label: 'Recherche', icon: Search },
    { id: 'details', label: 'Détails', icon: Network },
    { id: 'geoint', label: 'GEOINT', icon: Target },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 }
  ];

  return (
    <div className="flex justify-center mb-8">
      <div className="bg-white rounded-full p-1 shadow-lg">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-6 py-2 rounded-full flex items-center gap-2 transition-all ${
              activeTab === id 
                ? 'bg-blue-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TabNavigation;