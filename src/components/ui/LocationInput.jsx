import React, { useState } from "react";

function LocationInput({ onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const searchLocation = async (value) => {
    setQuery(value);
    if (!value) return;

    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${value}.json?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
    );
    const data = await res.json();
    setResults(data.features || []);
  };

  return (
    <div className="relative">
      <input
        className="border-2 border-[#651b4d] rounded-lg p-2 w-full font-semibold"
        placeholder="Search for a location"
        value={query}
        onChange={(e) => searchLocation(e.target.value)}
      />

      {results.length > 0 && (
        <div className="absolute bg-white w-full shadow-lg z-20 rounded-md">
          {results.map((item) => (
            <div
              key={item.id}
              className="p-2 cursor-pointer hover:bg-gray-100"
              onClick={() => {
                onSelect(item.place_name);
                setQuery(item.place_name);
                setResults([]);
              }}
            >
              {item.place_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LocationInput;
