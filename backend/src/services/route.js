function deg2rad(deg) {
    return deg * (Math.PI/180);
}

export function haversineDistance(coords1, coords2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(coords2.lat - coords1.lat);
    const dLon = deg2rad(coords2.lng - coords1.lng);
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(coords1.lat)) * Math.cos(deg2rad(coords2.lat)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2)
        ; 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
}

export async function findNearestStop(lat, lng, allRoutes) {
    let nearestStop = null;
    let minDistance = Infinity;

    for (const [routeId, routeData] of Object.entries(allRoutes || {})) {
        if (routeData.stops) {
            for (const [stopId, stopData] of Object.entries(routeData.stops)) {
                // Ensure stop data has lat/lng
                if (stopData.location && stopData.location.lat && stopData.location.lng) {
                    const distance = haversineDistance(
                        { lat, lng },
                        { lat: stopData.location.lat, lng: stopData.location.lng }
                    );
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearestStop = {
                            id: stopId,
                            routeId: routeId,
                            ...stopData,
                            distance: distance
                        };
                    }
                }
            }
        }
    }
    return nearestStop;
}

export async function findRoutes(startCoords, endCoords, allRoutes) {
    // Basic implementation that finds routes going near both points
    let directRoutes = [];
    
    // Find stops nearest to start
    const startStop = await findNearestStop(startCoords.lat, startCoords.lng, allRoutes);
    // Find stops nearest to end
    const endStop = await findNearestStop(endCoords.lat, endCoords.lng, allRoutes);
    
    if (startStop && endStop && startStop.routeId === endStop.routeId) {
        directRoutes.push({
            type: 'direct',
            routeId: startStop.routeId,
            startStop,
            endStop,
            distance_from_start: startStop.distance,
            distance_from_end: endStop.distance
        });
    }

    // Add multi-bus routing logic here (bfs to find intersecting routes)
    // For now we'll just return direct routes

    return directRoutes;
}
