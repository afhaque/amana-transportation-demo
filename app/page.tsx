"use client";

import { useState, useEffect } from 'react';
import Image from "next/image";
import dynamic from 'next/dynamic';

// Dynamically import the Map component to ensure it's only rendered on the client side.
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Polyline = dynamic(() => import('react-leaflet').then(mod => mod.Polyline), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

// Leaflet is not SSR-compatible, so we need to import it this way.
import L from 'leaflet';

// Placeholder data for bus routes and stops.
// In a real application, this would come from an API.
const busData = {
  'Bus 1': {
    color: '#3498db',
    currentPosition: [3.140853, 101.693207], // Kuala Lumpur
    stops: [
      { id: 1, name: 'KL Sentral', position: [3.1347, 101.6865] },
      { id: 2, name: 'Masjid Jamek', position: [3.1497, 101.6953] },
      { id: 3, name: 'Bukit Bintang', position: [3.1466, 101.7111] },
      { id: 4, name: 'KLCC', position: [3.1578, 101.7121] },
      { id: 5, name: 'Chow Kit', position: [3.1633, 101.6974] },
    ],
  },
  'Bus 2': {
    color: '#e74c3c',
    currentPosition: [2.9213, 101.6558], // Putrajaya
    stops: [
      { id: 1, name: 'Putrajaya Sentral', position: [2.9463, 101.6811] },
      { id: 2, name: 'IOI City Mall', position: [2.9697, 101.7140] },
      { id: 3, name: 'Cyberjaya', position: [2.9213, 101.6558] },
    ],
  },
  // Add more buses as needed
};

// Custom bus icon using L.divIcon to have more control over styling
const createBusIcon = () => {
  return new L.DivIcon({
    html: `<div class="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
               <path fill-rule="evenodd" d="M18 8a2 2 0 00-2-2H4a2 2 0 00-2 2v5a2 2 0 002 2h1v1a1 1 0 102 0v-1h8v1a1 1 0 102 0v-1h1a2 2 0 002-2V8zm-6 3H8V8h4v3zm4-5a1 1 0 100-2H6a1 1 0 100 2h10z" clip-rule="evenodd" />
             </svg>
           </div>`,
    className: 'bg-transparent',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const stopIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    shadowSize: [41, 41]
});


export default function Home() {
  const [isClient, setIsClient] = useState(false);
  const [activeBus, setActiveBus] = useState('Bus 1');
  const selectedBus = busData[activeBus];
  const routeLine = selectedBus.stops.map(stop => stop.position);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="text-xl font-bold text-gray-800">Amana Logo</div>
          <button className="text-gray-600 hover:text-gray-800">Menu</button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="bg-green-500 text-white text-center py-12">
          <h1 className="text-4xl font-bold">Amana Transportation</h1>
          <p className="mt-2 text-lg">Proudly Serving Malaysians since 2019!</p>
        </section>

        {/* Map Section */}
        <section className="bg-yellow-100 py-8">
          <div className="container mx-auto px-6">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Active Bus Activity</h2>
            
            {/* Bus Selection Buttons */}
            <div className="flex justify-center flex-wrap gap-3 mb-6">
              {Object.keys(busData).map(busName => (
                <button
                  key={busName}
                  onClick={() => setActiveBus(busName)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    activeBus === busName
                      ? 'bg-green-600 text-white shadow-lg transform -translate-y-1'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {busName}
                </button>
              ))}
               {/* Placeholder buttons from the image */}
               <button className="px-4 py-2 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300">Bus 3</button>
               <button className="px-4 py-2 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300">Bus 4</button>
            </div>

            {/* Map Display */}
            <div className="h-[60vh] w-full rounded-lg shadow-xl overflow-hidden z-0">
              {isClient && (
                <MapContainer center={selectedBus.currentPosition} zoom={12} style={{ height: '100%', width: '100%' }}>
                  {/* Using a black and white tile layer for the map */}
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  />
                  
                  {/* Draw the bus route line */}
                  <Polyline positions={routeLine} color={selectedBus.color} weight={5} />

                  {/* Add markers for each bus stop */}
                  {selectedBus.stops.map(stop => (
                    <Marker key={stop.id} position={stop.position} icon={stopIcon}>
                       <Popup>{stop.name}</Popup>
                    </Marker>
                  ))}

                  {/* Add a marker for the bus's current position */}
                  <Marker position={selectedBus.currentPosition} icon={createBusIcon()}>
                     <Popup>Current Location of {activeBus}</Popup>
                  </Marker>
                </MapContainer>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
