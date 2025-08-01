'use client';

import { useState } from 'react';

export default function TripItinerary({ trip }) {
  const [activeTab, setActiveTab] = useState('overview');

  if (!trip) return null;

  const { itinerary, route, startLocation, endLocation } = trip;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📍' },
    { id: 'stops', label: 'Stops', icon: '🛑' },
    { id: 'pois', label: 'Attractions', icon: '🎯' },
    { id: 'tips', label: 'Tips', icon: '💡' }
  ];

  const getStopIcon = (type) => {
    switch (type) {
      case 'rest': return '🛌';
      case 'food': return '🍽️';
      case 'fuel': return '⛽';
      case 'attraction': return '🎢';
      default: return '📍';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'restaurant': return '🍽️';
      case 'attraction': return '🎢';
      case 'hotel': return '🏨';
      case 'activity': return '🎯';
      default: return '📍';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4">
        <h3 className="text-xl font-semibold text-white">Your Trip Itinerary</h3>
        <p className="text-blue-100 text-sm mt-1">
          {startLocation.formatted} → {endLocation.formatted}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Distance</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {route.distance} miles
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Duration</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {route.duration} hours
                </p>
              </div>
            </div>
            
            {itinerary?.tripSummary && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Trip Summary</h4>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {itinerary.tripSummary}
                </p>
              </div>
            )}

            {itinerary?.estimatedBudget && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Estimated Budget</h4>
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <p className="text-green-800 dark:text-green-200 font-medium">
                    {itinerary.estimatedBudget}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stops' && (
          <div className="space-y-3">
            {itinerary?.recommendedStops && itinerary.recommendedStops.length > 0 ? (
              itinerary.recommendedStops.map((stop, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">{getStopIcon(stop.type)}</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{stop.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{stop.location}</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{stop.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs px-2 py-1 rounded">
                          {stop.type}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          ⏱️ {stop.estimatedTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🛑</div>
                <p className="text-gray-500 dark:text-gray-400">No stops recommended for this route</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pois' && (
          <div className="space-y-3">
            {itinerary?.destinationPOIs && itinerary.destinationPOIs.length > 0 ? (
              itinerary.destinationPOIs.map((poi, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">{getCategoryIcon(poi.category)}</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{poi.name}</h4>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{poi.description}</p>
                      <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs px-2 py-1 rounded mt-2 inline-block">
                        {poi.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🎯</div>
                <p className="text-gray-500 dark:text-gray-400">No attractions found for this destination</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="space-y-3">
            {itinerary?.tips && itinerary.tips.length > 0 ? (
              itinerary.tips.map((tip, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="text-xl">💡</div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{tip}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">💡</div>
                <p className="text-gray-500 dark:text-gray-400">No tips available for this trip</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Trip Actions */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-700">
        <div className="flex space-x-3">
          <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-sm">
            Save Trip
          </button>
          <button className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-sm">
            Share Trip
          </button>
          <button className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-sm">
            Export
          </button>
        </div>
      </div>
    </div>
  );
}