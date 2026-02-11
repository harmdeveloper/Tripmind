import { GoogleGenerativeAI } from "@google/generative-ai";


const ApiKey = import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY;
const genAI = new GoogleGenerativeAI(ApiKey);

const model= genAI.getGenerativeModel({
    model:"gemini-3-flash-preview",                                          
    //  gemini-1.5-flash
});

const generationConfig ={
    temperature:1,
    topP:0.95,
    topK: 64,
    maxOutputTokens:8192,
    responseMimeType:"application/json",
};

 export const chatSession = model.startChat({
    generationConfig,
    history:[
        {
            role:"user",
            parts:[
                {text:"Generate Travel Plan for Location: Las Vegas, for 3 Days for Couple with a Cheap budget. Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating, Time travel each of the location for 3 days with each day plan with best time to visit in JSON format."}
            ],
        },{
        role:"model",
            parts:[
                {text: "```json\n{\n  \"hotels\": [\n    {\n      \"hotelName\": \"The LINQ Hotel + Experience\",\n      \"address\": \"3535 S Las Vegas Blvd, Las Vegas, NV 89109\",\n      \"price\": \"$50 - $100 per night\",\n      \"imageUrl\": \"https://example.com/linq-hotel.jpg\",\n      \"geoCoordinates\": {\"lat\": 36.1215, \"lng\": -115.1699},\n      \"rating\": 4.0,\n      \"description\": \"A budget-friendly hotel located in the heart of the Strip.\"\n    },\n    {\n      \"hotelName\": \"Excalibur Hotel & Casino\",\n      \"address\": \"3850 S Las Vegas Blvd, Las Vegas, NV 89109\",\n      \"price\": \"$40 - $90 per night\",\n      \"imageUrl\": \"https://example.com/excalibur-hotel.jpg\",\n      \"geoCoordinates\": {\"lat\": 36.0977, \"lng\": -115.1750},\n      \"rating\": 3.5,\n      \"description\": \"A medieval-themed hotel with affordable rates.\"\n    }\n  ],\n  \"itinerary\": [\n    {\n      \"day\": 1,\n      \"activities\": [\n        {\n          \"placeName\": \"The Strip\",\n          \"details\": \"Explore the famous Las Vegas Strip with its vibrant nightlife and attractions.\",\n          \"imageUrl\": \"https://example.com/strip.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1147, \"lng\": -115.1728},\n          \"ticketPricing\": \"Free\",\n          \"rating\": 4.5,\n          \"bestTimeToVisit\": \"Evening\"\n        },\n        {\n          \"placeName\": \"Fremont Street Experience\",\n          \"details\": \"Enjoy live entertainment and light shows in downtown Las Vegas.\",\n          \"imageUrl\": \"https://example.com/fremont-street.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1719, \"lng\": -115.1391},\n          \"ticketPricing\": \"$10 - $20\",\n          \"rating\": 4.2,\n          \"bestTimeToVisit\": \"Night\"\n        }\n      ]\n    },\n    {\n      \"day\": 2,\n      \"activities\": [\n        {\n          \"placeName\": \"Red Rock Canyon National Conservation Area\",\n          \"details\": \"Experience stunning desert landscapes and hiking trails.\",\n          \"imageUrl\": \"https://example.com/red-rock-canyon.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1357, \"lng\": -115.4273},\n          \"ticketPricing\": \"$15 per vehicle\",\n          \"rating\": 4.8,\n          \"bestTimeToVisit\": \"Morning\"\n        },\n        {\n          \"placeName\": \"The Neon Museum\",\n          \"details\": \"Discover the history of Las Vegas through its iconic neon signs.\",\n          \"imageUrl\": \"https://example.com/neon-museum.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1750, \"lng\": -115.1397},\n          \"ticketPricing\": \"$20\",\n          \"rating\": 4.6,\n          \"bestTimeToVisit\": \"Afternoon\"\n        }\n      ]\n    },\n   {\n      \"day\": 3,\n      \"activities\": [\n        {\n          \"placeName\": \"Bellagio Conservatory\",\n          \"details\": \"Seasonal botanical gardens with stunning decor.\",\n          \"imageUrl\": \"https://example.com/bellagio-garden.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1126, \"lng\": -115.1767},\n          \"ticketPricing\": \"Free\",\n          \"rating\": 4.9,\n          \"bestTimeToVisit\": \"Morning\"\n        },\n        {\n          \"placeName\": \"High Roller Observation Wheel\",\n          \"details\": \"World’s tallest observation wheel offering panoramic views.\",\n          \"imageUrl\": \"https://example.com/high-roller.jpg\",\n          \"geoCoordinates\": {\"lat\": 36.1186, \"lng\": -115.1701},\n          \"ticketPricing\": \"$25 - $40\",\n          \"rating\": 4.6,\n          \"bestTimeToVisit\": \"Night\"\n        }\n      ]\n    }\n  ]\n}\n```"}
            ]
        },
    ],
});

// const result = await chatSession.SendMessage
// // ("INSERT_INPUR_HERE");
// console.log(result.response.text());
