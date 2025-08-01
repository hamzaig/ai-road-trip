import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Helper function to get coordinates from location name
async function getCoordinates(location) {
  try {
    // Using Mapbox Geocoding API
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(location)}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&limit=1`
    );
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      return { lat, lng, formatted: data.features[0].place_name };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

// Helper function to get route from Mapbox
async function getRoute(startCoords, endCoords) {
  try {
    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${startCoords.lng},${startCoords.lat};${endCoords.lng},${endCoords.lat}?geometries=geojson&access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&overview=full&steps=true`
    );
    const data = await response.json();
    
    if (data.routes && data.routes.length > 0) {
      return data.routes[0];
    }
    return null;
  } catch (error) {
    console.error('Routing error:', error);
    return null;
  }
}

export async function POST(request) {
  try {
    const { startLocation, endLocation, preferences = {} } = await request.json();

    if (!startLocation || !endLocation) {
      return NextResponse.json(
        { error: 'Start and end locations are required' },
        { status: 400 }
      );
    }

    // Get coordinates for both locations
    const [startCoords, endCoords] = await Promise.all([
      getCoordinates(startLocation),
      getCoordinates(endLocation)
    ]);

    if (!startCoords || !endCoords) {
      return NextResponse.json(
        { error: 'Could not find one or both locations' },
        { status: 404 }
      );
    }

    // Get route information
    const route = await getRoute(startCoords, endCoords);
    
    if (!route) {
      return NextResponse.json(
        { error: 'Could not calculate route' },
        { status: 404 }
      );
    }

    // Calculate estimated trip duration
    const durationHours = Math.ceil(route.duration / 3600);
    const distanceMiles = Math.round(route.distance * 0.000621371); // Convert meters to miles

    // Generate AI-powered trip itinerary
    const itineraryPrompt = `Create a detailed road trip itinerary from ${startLocation} to ${endLocation}. 

Trip Details:
- Distance: ${distanceMiles} miles
- Estimated driving time: ${durationHours} hours
- Preferences: ${JSON.stringify(preferences)}

Please provide:
1. Suggested stops along the route (every 2-3 hours)
2. Points of interest near the destination
3. Recommended activities and attractions
4. Local dining suggestions
5. Estimated daily budget considerations
6. Best time to start the journey

Format the response as a structured JSON object with the following format:
{
  "tripSummary": "Brief overview",
  "recommendedStops": [
    {
      "name": "Stop name",
      "location": "City, State", 
      "description": "Why visit",
      "estimatedTime": "30 minutes",
      "type": "rest|food|attraction|fuel"
    }
  ],
  "destinationPOIs": [
    {
      "name": "POI name",
      "description": "Description",
      "category": "restaurant|attraction|hotel|activity"
    }
  ],
  "tips": ["Tip 1", "Tip 2"],
  "estimatedBudget": "$XXX - $XXX per day"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system", 
          content: "You are a helpful travel planning assistant. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: itineraryPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    let aiItinerary;
    try {
      aiItinerary = JSON.parse(completion.choices[0].message.content);
    } catch (parseError) {
      // Fallback if AI doesn't return valid JSON
      aiItinerary = {
        tripSummary: `Road trip from ${startLocation} to ${endLocation} covering ${distanceMiles} miles`,
        recommendedStops: [
          {
            name: "Rest Stop",
            location: "Midway point",
            description: "Take a break and stretch your legs",
            estimatedTime: "30 minutes",
            type: "rest"
          }
        ],
        destinationPOIs: [
          {
            name: "Local Attractions",
            description: "Explore the area around your destination",
            category: "attraction"
          }
        ],
        tips: ["Start early to avoid traffic", "Keep snacks and water handy"],
        estimatedBudget: "$100 - $200 per day"
      };
    }

    const tripData = {
      id: Date.now().toString(),
      startLocation: {
        name: startLocation,
        coordinates: startCoords,
        formatted: startCoords.formatted
      },
      endLocation: {
        name: endLocation,
        coordinates: endCoords,
        formatted: endCoords.formatted
      },
      route: {
        geometry: route.geometry,
        distance: distanceMiles,
        duration: durationHours,
        steps: route.legs[0]?.steps || []
      },
      itinerary: aiItinerary,
      createdAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      trip: tripData
    });

  } catch (error) {
    console.error('Trip planning error:', error);
    return NextResponse.json(
      { error: 'Failed to plan trip. Please try again.' },
      { status: 500 }
    );
  }
}