'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

export default function MapComponent({ trip }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // Initialize map
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    
    if (map.current) return; // Initialize map only once

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-98.5795, 39.8283], // Center of US
      zoom: 4
    });

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!trip || !map.current || !mapLoaded) return;

    // Clear existing layers and sources
    if (map.current.getSource('route')) {
      map.current.removeLayer('route');
      map.current.removeSource('route');
    }

    // Add route to map
    map.current.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: trip.route.geometry
      }
    });

    map.current.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#2563eb',
        'line-width': 4,
        'line-opacity': 0.8
      }
    });

    // Add markers for start and end points
    // Start marker
    new mapboxgl.Marker({ color: '#10b981' })
      .setLngLat([trip.startLocation.coordinates.lng, trip.startLocation.coordinates.lat])
      .setPopup(new mapboxgl.Popup().setHTML(`
        <div class="p-2">
          <h3 class="font-semibold text-green-600">Start</h3>
          <p class="text-sm">${trip.startLocation.formatted}</p>
        </div>
      `))
      .addTo(map.current);

    // End marker
    new mapboxgl.Marker({ color: '#dc2626' })
      .setLngLat([trip.endLocation.coordinates.lng, trip.endLocation.coordinates.lat])
      .setPopup(new mapboxgl.Popup().setHTML(`
        <div class="p-2">
          <h3 class="font-semibold text-red-600">Destination</h3>
          <p class="text-sm">${trip.endLocation.formatted}</p>
        </div>
      `))
      .addTo(map.current);

    // Add waypoint markers for recommended stops
    if (trip.itinerary?.recommendedStops) {
      trip.itinerary.recommendedStops.forEach((stop, index) => {
        // For demo purposes, place stops along the route
        // In a real app, you'd geocode each stop location
        const routeCoords = trip.route.geometry.coordinates;
        const stopIndex = Math.floor((routeCoords.length / (trip.itinerary.recommendedStops.length + 1)) * (index + 1));
        const stopCoord = routeCoords[stopIndex] || routeCoords[Math.floor(routeCoords.length / 2)];

        new mapboxgl.Marker({ color: '#f59e0b' })
          .setLngLat(stopCoord)
          .setPopup(new mapboxgl.Popup().setHTML(`
            <div class="p-3 max-w-xs">
              <h3 class="font-semibold text-amber-600">${stop.name}</h3>
              <p class="text-sm text-gray-600 mt-1">${stop.description}</p>
              <div class="mt-2 text-xs">
                <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded">${stop.type}</span>
                <span class="ml-2 text-gray-500">${stop.estimatedTime}</span>
              </div>
            </div>
          `))
          .addTo(map.current);
      });
    }

    // Fit map to route bounds
    const coordinates = trip.route.geometry.coordinates;
    const bounds = coordinates.reduce((bounds, coord) => {
      return bounds.extend(coord);
    }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));

    map.current.fitBounds(bounds, {
      padding: 50
    });

  }, [trip, mapLoaded]);

  const startNavigation = () => {
    if (!trip?.route?.steps) return;
    
    setIsNavigating(true);
    setCurrentStep(0);
    
    // Simulate navigation by highlighting route segments
    simulateNavigation();
  };

  const simulateNavigation = () => {
    if (!trip?.route?.steps) return;

    const steps = trip.route.steps;
    let stepIndex = 0;

    const navigationInterval = setInterval(() => {
      if (stepIndex >= steps.length) {
        clearInterval(navigationInterval);
        setIsNavigating(false);
        setCurrentStep(0);
        return;
      }

      setCurrentStep(stepIndex);
      
      // Highlight current step (in a real app, you'd animate along the route)
      if (steps[stepIndex]?.geometry) {
        // Focus map on current step
        const stepCoords = steps[stepIndex].geometry.coordinates;
        if (stepCoords && stepCoords.length > 0) {
          map.current.flyTo({
            center: stepCoords[0],
            zoom: 14,
            duration: 1000
          });
        }
      }

      stepIndex++;
    }, 3000); // Change step every 3 seconds for demo
  };

  const stopNavigation = () => {
    setIsNavigating(false);
    setCurrentStep(0);
    
    // Return to full route view
    if (trip?.route?.geometry) {
      const coordinates = trip.route.geometry.coordinates;
      const bounds = coordinates.reduce((bounds, coord) => {
        return bounds.extend(coord);
      }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));

      map.current.fitBounds(bounds, { padding: 50 });
    }
  };

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainer} className="h-full w-full" />
      
      {/* Navigation Controls */}
      {trip && (
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 max-w-sm">
          <div className="mb-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Trip Overview</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {trip.route.distance} miles • {trip.route.duration} hours
            </p>
          </div>

          {!isNavigating ? (
            <button
              onClick={startNavigation}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-6V7a3 3 0 00-3-3H6a3 3 0 00-3 3v4c0 1.657 1.343 3 3 3h1m10-3h1a3 3 0 003-3V7a3 3 0 00-3-3h-1" />
              </svg>
              <span>Start Navigation</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="bg-blue-50 dark:bg-blue-900 p-3 rounded-lg">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Navigation Active
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-200">
                  Step {currentStep + 1} of {trip.route.steps?.length || 0}
                </p>
              </div>
              
              <button
                onClick={stopNavigation}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Stop Navigation
              </button>
            </div>
          )}
        </div>
      )}

      {/* Map Legend */}
      {trip && (
        <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">Map Legend</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Start Location</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Destination</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
              <span className="text-gray-600 dark:text-gray-300">Recommended Stops</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-1 bg-blue-600 rounded"></div>
              <span className="text-gray-600 dark:text-gray-300">Route</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}