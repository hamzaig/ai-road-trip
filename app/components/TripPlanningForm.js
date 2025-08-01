'use client';

import { useState } from 'react';
import axios from 'axios';

export default function TripPlanningForm({ onTripPlanned, onPlanningStart, isLoading }) {
  const [formData, setFormData] = useState({
    startLocation: '',
    endLocation: '',
    preferences: {
      interests: [],
      budget: 'medium',
      travelStyle: 'balanced'
    }
  });
  
  const [error, setError] = useState('');

  const interests = [
    'Nature & Parks',
    'Historical Sites', 
    'Food & Dining',
    'Adventure Sports',
    'Museums & Culture',
    'Shopping',
    'Nightlife',
    'Photography'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePreferenceChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [name]: value
      }
    }));
  };

  const handleInterestToggle = (interest) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        interests: prev.preferences.interests.includes(interest)
          ? prev.preferences.interests.filter(i => i !== interest)
          : [...prev.preferences.interests, interest]
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.startLocation || !formData.endLocation) {
      setError('Please enter both start and end locations');
      return;
    }

    if (formData.startLocation.toLowerCase() === formData.endLocation.toLowerCase()) {
      setError('Start and end locations must be different');
      return;
    }

    onPlanningStart();

    try {
      const response = await axios.post('/api/plan-trip', {
        startLocation: formData.startLocation,
        endLocation: formData.endLocation,
        preferences: formData.preferences
      });

      if (response.data.success) {
        onTripPlanned(response.data.trip);
      } else {
        setError('Failed to plan trip. Please try again.');
      }
    } catch (error) {
      console.error('Trip planning error:', error);
      setError(error.response?.data?.error || 'An error occurred while planning your trip');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Location Inputs */}
      <div className="space-y-4">
        <div>
          <label htmlFor="startLocation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            From
          </label>
          <input
            type="text"
            id="startLocation"
            name="startLocation"
            value={formData.startLocation}
            onChange={handleInputChange}
            placeholder="Enter starting location (e.g., New York, NY)"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="endLocation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            To
          </label>
          <input
            type="text"
            id="endLocation"
            name="endLocation"
            value={formData.endLocation}
            onChange={handleInputChange}
            placeholder="Enter destination (e.g., Los Angeles, CA)"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Trip Preferences</h3>
        
        {/* Budget */}
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Budget Range
          </label>
          <select
            id="budget"
            name="budget"
            value={formData.preferences.budget}
            onChange={handlePreferenceChange}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            disabled={isLoading}
          >
            <option value="budget">Budget-friendly</option>
            <option value="medium">Moderate</option>
            <option value="luxury">Luxury</option>
          </select>
        </div>

        {/* Travel Style */}
        <div>
          <label htmlFor="travelStyle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Travel Style
          </label>
          <select
            id="travelStyle"
            name="travelStyle"
            value={formData.preferences.travelStyle}
            onChange={handlePreferenceChange}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            disabled={isLoading}
          >
            <option value="relaxed">Relaxed & Scenic</option>
            <option value="balanced">Balanced</option>
            <option value="fast">Fast & Direct</option>
          </select>
        </div>

        {/* Interests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Interests (select all that apply)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {interests.map((interest) => (
              <label
                key={interest}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.preferences.interests.includes(interest)}
                  onChange={() => handleInterestToggle(interest)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  disabled={isLoading}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{interest}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !formData.startLocation || !formData.endLocation}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>Planning Trip...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span>Plan My Trip</span>
          </>
        )}
      </button>
    </form>
  );
}