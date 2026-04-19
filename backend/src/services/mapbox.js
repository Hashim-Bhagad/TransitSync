import fetch from 'node-fetch';

const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN;

/**
 * Perform Geocoding to turn a text query into coordinates
 * @param {string} query e.g., "Central Station"
 * @returns {Array} array of features matching the text
 */
export const geocodeLocation = async (query) => {
    if (!MAPBOX_TOKEN) throw new Error("Mapbox Token not configured");
    
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&proximity=77.209,28.6139`; // Near New Delhi, modify as needed
    
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch geocoding data");
    
    const data = await response.json();
    return data.features;
};

/**
 * Get the shortest directional walking/driving route between two coordinates
 * @param {Object} start {lat, lng}
 * @param {Object} end {lat, lng}
 * @param {string} profile 'driving', 'walking', 'cycling'
 */
export const getShortestRoute = async (start, end, profile = 'driving') => {
    if (!MAPBOX_TOKEN) throw new Error("Mapbox Token not configured");

    // Coordinates must be formatted as lng,lat;lng,lat
    const coordinates = `${start.lng},${start.lat};${end.lng},${end.lat}`;
    const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coordinates}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch directions");
    
    const data = await response.json();
    if (data.routes && data.routes.length > 0) {
        return data.routes[0]; // Object containing distance, duration, geometry.coordinates
    }
    return null;
};
