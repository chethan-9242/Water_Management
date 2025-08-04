// Initialize the map
const map = L.map('farm-map').setView([20.5937, 78.9629], 5); // Center on India

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Hidden agricultural regions data (used only for region detection)
const agriculturalRegions = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": { "name": "Punjab-Haryana Agricultural Belt", "type": "Wheat and Rice Belt" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[74.5, 31.5], [77.5, 31.5], [77.5, 29.5], [74.5, 29.5], [74.5, 31.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "West Bengal Rice Belt", "type": "Rice Cultivation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[87.5, 24.5], [89.5, 24.5], [89.5, 21.5], [87.5, 21.5], [87.5, 24.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "Maharashtra Cotton Belt", "type": "Cotton Cultivation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[75.5, 21.5], [78.5, 21.5], [78.5, 19.5], [75.5, 19.5], [75.5, 21.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "Karnataka Coffee Belt", "type": "Coffee Plantation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[75.5, 13.5], [77.5, 13.5], [77.5, 11.5], [75.5, 11.5], [75.5, 13.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "Kerala Spice Belt", "type": "Spice Cultivation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[75.5, 10.5], [77.5, 10.5], [77.5, 8.5], [75.5, 8.5], [75.5, 10.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "Gujarat Groundnut Belt", "type": "Groundnut Cultivation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[70.5, 23.5], [72.5, 23.5], [72.5, 21.5], [70.5, 21.5], [70.5, 23.5]]]
            }
        },
        {
            "type": "Feature",
            "properties": { "name": "Uttar Pradesh Sugarcane Belt", "type": "Sugarcane Cultivation" },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[77.5, 29.5], [80.5, 29.5], [80.5, 27.5], [77.5, 27.5], [77.5, 29.5]]]
            }
        }
    ]
};

// Variables for triangle drawing
let markers = [];
let polygon = null;

// Function to calculate area of triangle
function calculateArea(points) {
    if (points.length !== 3) return 0;
    
    const [p1, p2, p3] = points;
    const area = Math.abs(
        (p1.lat * (p2.lng - p3.lng) +
         p2.lat * (p3.lng - p1.lng) +
         p3.lat * (p1.lng - p2.lng)) / 2
    );
    
    // Convert to acres (rough approximation)
    return (area * 247105.38).toFixed(2);
}

// Improved function to determine region type
function determineRegionType(center) {
    const regions = agriculturalRegions.features;
    
    // First try exact region match
    for (let region of regions) {
        const polygon = L.polygon(region.geometry.coordinates[0].map(coord => [coord[1], coord[0]]));
        if (polygon.getBounds().contains(L.latLng(center))) {
            return region.properties.type;
        }
    }
    
    // If no exact match, find nearest region based on general location
    let nearestRegion = null;
    let minDistance = Infinity;
    
    for (let region of regions) {
        const regionCenter = L.polygon(region.geometry.coordinates[0].map(coord => [coord[1], coord[0]])).getBounds().getCenter();
        const distance = L.latLng(center).distanceTo(regionCenter);
        
        if (distance < minDistance) {
            minDistance = distance;
            nearestRegion = region;
        }
    }
    
    // If within 300km of a region, consider it part of that agricultural zone
    if (minDistance <= 300000) { // 300km in meters
        return nearestRegion.properties.type;
    }
    
    // Determine general agricultural zone based on latitude/longitude
    if (center.lat > 28) return "Northern Agricultural Zone";
    if (center.lat < 15) return "Southern Agricultural Zone";
    if (center.lng < 77) return "Western Agricultural Zone";
    return "Eastern Agricultural Zone";
}

// Handle map clicks
map.on('click', function(e) {
    if (markers.length >= 3) return;

    const marker = L.marker(e.latlng).addTo(map);
    markers.push(marker);

    if (markers.length === 3) {
        const points = markers.map(m => m.getLatLng());
        
        if (polygon) map.removeLayer(polygon);
        
        polygon = L.polygon(points, {
            color: '#2ecc71',
            fillColor: '#2ecc71',
            fillOpacity: 0.3
        }).addTo(map);

        // Calculate center of triangle
        const center = {
            lat: (points[0].lat + points[1].lat + points[2].lat) / 3,
            lng: (points[0].lng + points[1].lng + points[2].lng) / 3
        };

        // Update form data
        const area = calculateArea(points);
        const regionType = determineRegionType(center);
        
        document.getElementById('selected-area').textContent = `${area} acres`;
        document.getElementById('region-type').textContent = regionType;
        
        // Update farm size input
        const farmSizeInput = document.getElementById('farm-size');
        if (farmSizeInput) {
            farmSizeInput.value = area;
        }
    }
});

// Reset map selection
document.getElementById('reset-map').addEventListener('click', function() {
    markers.forEach(marker => map.removeLayer(marker));
    if (polygon) map.removeLayer(polygon);
    markers = [];
    
    document.getElementById('selected-area').textContent = '0 acres';
    document.getElementById('region-type').textContent = 'Not selected';
    document.getElementById('farm-size').value = '0';
}); 