// Create map

const map = L.map('map').setView(
    [12.9698, 77.7499],
    13
);


// OpenStreetMap

L.tileLayer(
'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
{
    maxZoom: 19
}
).addTo(map);
loadNearbySafetyPlaces();


// SAFE ZONES

// ---------- SAFETY ZONES ----------

const safetyZones = [

    // SAFE ZONES

    {
        name: "Safe Zone",
        type: "safe",
        coords: [12.9920, 77.7600],
        color: "green",
        radius: 700
    },

    {
        name: "Safe Zone",
        type: "safe",
        coords: [13.0200, 77.7000],
        color: "green",
        radius: 700
    },


    // MEDIUM SAFE

    {
        name: "Medium Safe Zone",
        type: "medium",
        coords: [12.9700, 77.7400],
        color: "yellow",
        radius: 700
    },


    // DANGER ZONES

    {
        name: "Danger Zone",
        type: "danger",
        coords: [12.9500, 77.7300],
        color: "red",
        radius: 900
    },

    {
        name: "Danger Zone",
        type: "danger",
        coords: [12.9400, 77.7800],
        color: "red",
        radius: 900
    }

];


// Draw zones

safetyZones.forEach(zone => {

    L.circle(zone.coords, {

        color: zone.color,
        fillColor: zone.color,
        fillOpacity: 0.35,
        radius: zone.radius

    })

    .addTo(map)

    .bindPopup(
        zone.name
    );

});



let routingControl;


// Find Route

async function findRoute() {
 window.routeAnalysisShown =
false;   

    const source =
    document.getElementById(
        "source"
    ).value;

    const destination =
    document.getElementById(
        "destination"
    ).value;

    if(
        !source ||
        !destination
    ){
        alert(
            "Please enter source and destination"
        );
        return;
    }


    // Geocode locations

    // Search source in India

// SEARCH SOURCE

const sourceRes =
await fetch(

`https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(source)}&limit=1`
);

const sourceData =
await sourceRes.json();



// SEARCH DESTINATION

const destRes =
await fetch(

`https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(destination)}&limit=1`

);

const destData =
await destRes.json();
    if(
        sourceData.length === 0 ||
        destData.length === 0
    ) {
        alert(
            "Location not found"
        );
        return;
    }


    const sourceLat =
    sourceData[0].lat;

    const sourceLon =
    sourceData[0].lon;

    const destLat =
    destData[0].lat;

    const destLon =
    destData[0].lon;


    // Remove old route

    if(routingControl){
        map.removeControl(
            routingControl
        );
    }



    // Create Route

routingControl =
L.Routing.control({

    waypoints: [

        L.latLng(
            sourceLat,
            sourceLon
        ),

        L.latLng(
            destLat,
            destLon
        )

    ],

    routeWhileDragging: false,

    showAlternatives: true,

    altLineOptions: {

        styles: [

            {
                opacity: 0.4,
                weight: 5
            }

        ]

    }

})

.addTo(map);



routingControl.on(

    "routesfound",

    function(e){

        const routes =
        e.routes;

        let safestIndex = 0;

        let safestScore =
        -9999;


        routes.forEach(

            (route, index) => {

                let risk = 0;


                route.coordinates.forEach(coord => {

                    safetyZones.forEach(zone => {

                        const distance =
                        map.distance(

                            [
                                coord.lat,
                                coord.lng
                            ],

                            zone.coords

                        );


                        // HIGH RISK ZONES

                        if(

                            zone.type ===
                            "danger"

                            &&

                            distance < 1500

                        ){

                            risk += 30;
                        }


                        // MID SAFE

                        if(

                            zone.type ===
                            "mid"

                            &&

                            distance < 1000

                        ){

                            risk += 10;
                        }

                    });

                });


                // shorter route bonus

                const distanceKm =
                route.summary.totalDistance
                / 1000;

                const safetyScore =

                100

                -

                risk

                -

                (distanceKm * 0.5);


                if(

                    safetyScore >
                    safestScore

                ){

                    safestScore =
                    safetyScore;

                    safestIndex =
                    index;
                }

            }

        );
// VISUAL HIGHLIGHT OF SAFEST ROUTE

document
.querySelectorAll(
'.leaflet-routing-alt'
)
.forEach(

    (routeDiv, index) => {

        if(index === safestIndex){

            routeDiv.style.background =
            "#d4edda";

            routeDiv.style.border =
            "2px solid green";

            routeDiv.style.fontWeight =
            "bold";
        }

        else{

            routeDiv.style.opacity =
            "0.6";
        }

    }

);
// Prevent repeated popup

if(window.routeAnalysisShown){

    return;
}

window.routeAnalysisShown =
true;




      let routeDetails =
"";


routes.forEach(

    (route, index) => {

        const distanceKm = (

            route.summary
            .totalDistance

            / 1000

        ).toFixed(1);


        const timeMin = Math.round(

            route.summary
            .totalTime

            / 60

        );


        let riskText =
        "🟡 Moderate Risk";


        if(index === safestIndex){

            riskText =
            "🟢 Recommended Safer Route";
        }


        routeDetails +=

`Route ${index + 1}
${timeMin} min | ${distanceKm} km
${riskText}

`;

    }

);


alert(

`🛡️ SUBHADRNARI SAFE ROUTE ANALYSIS

Recommended Route:
Route ${safestIndex + 1}

Safety Score:
${Math.round(safestScore)}%

${routeDetails}

(The safest practical route has been selected.)`

);  

    }

);



// SAFETY CHECK

let foundDanger = false;

safetyZones.forEach(zone => {

    const zoneLat =
    zone.coords[0];

    const zoneLon =
    zone.coords[1];

    const distance =
    map.distance(

        [sourceLat, sourceLon],

        [zoneLat, zoneLon]

    );


    if(

        zone.type === "danger"
        &&

        distance < 2000

    ) {

        foundDanger = true;
    }

});



if(foundDanger){

    alert(
"⚠ Warning: Route may pass near danger zones!"
    );

}

else{

    alert(
"✅ Safe Route Found!"
    );

}
}


// SAVE CONTACTS

function saveContacts() {

    const contact1 =
    document.getElementById("contact1")
    .value
    .trim();

    const contact2 =
    document.getElementById("contact2")
    .value
    .trim();


    if(
    contact1 === "" &&
    contact2 === ""
) {

    alert(
"Please enter at least one contact"
    );

    return;
}


    // Save properly

    localStorage.setItem(
        "contact1",
        contact1
    );

    localStorage.setItem(
        "contact2",
        contact2
    );

    alert(
"✅ Emergency Contacts Saved!"
    );

    console.log(
        localStorage.getItem(
            "contact1"
        )
    );

}



// SOS
// SOS WITH LIVE LOCATION SMS

function sendSOS() {

    const contact1 =
    localStorage.getItem(
        "contact1"
    );

    const contact2 =
    localStorage.getItem(
        "contact2"
    );


    if(
        !contact1 &&
        !contact2
    ) {

        alert(
"Please save at least one emergency contact"
        );

        return;
    }


    navigator.geolocation.getCurrentPosition(

        function(position){

            const lat =
            position.coords.latitude;

            const lon =
            position.coords.longitude;


            const liveLocation =

`https://maps.google.com/?q=${lat},${lon}`;


            const message =

`🚨 EMERGENCY!

I may be in danger.

My Live Location:

${liveLocation}

Please help me immediately.`;


            // Use first available contact

            const phoneNumber =
            contact1 || contact2;


            window.location.href =

`sms:${phoneNumber}?body=${encodeURIComponent(message)}`;

        },

        function(){

            alert(
"Unable to get live location"
            );

        }

    );

}
// TIME RISK

function getTimeRisk() {

    const hour =
    new Date().getHours();

    if(hour >= 22 || hour <= 5) {

        return 30;

    }

    if(hour >= 18) {

        return 15;

    }

    return 5;
}
// CROWD RISK

function getCrowdRisk(poiCount) {

    if(poiCount > 10) {

        return -15;
    }

    if(poiCount > 5) {

        return 0;
    }

    return 20;
}
// CRIME RISK

function getCrimeRisk(policeCount) {

    if(policeCount === 0) {

        return 30;
    }

    if(policeCount < 3) {

        return 15;
    }

    return 5;
}
// FINAL SAFETY SCORE

function calculateRouteRisk() {

    if (!routingControl) {

        alert(
            "Please find a route first"
        );

        return;
    }


    const route =
    routingControl
    .getWaypoints();


    const start =
    route[0].latLng;

    const end =
    route[1].latLng;


    let policeCount = 0;
    let hospitalCount = 0;
    let poiCount = 0;


    map.eachLayer(layer => {

        if(layer instanceof L.Marker){

            const latlng =
            layer.getLatLng();

            const popup =
            layer.getPopup();

            if(!popup) return;

            const text =
            popup.getContent();


            // distance from route start/end

            const distanceStart =
            map.distance(
                start,
                latlng
            );

            const distanceEnd =
            map.distance(
                end,
                latlng
            );


            // only count nearby places
            if(
                distanceStart < 3000
                ||
                distanceEnd < 3000
            ){

                poiCount++;

                if(
                    text.includes(
                        "Police"
                    )
                ){

                    policeCount++;
                }

                if(
                    text.includes(
                        "Hospital"
                    )
                ){

                    hospitalCount++;
                }

            }

        }

    });


    const sourceText =
document.getElementById(
    "source"
).value;

const destinationText =
document.getElementById(
    "destination"
).value;


let areaRisk =

getAreaRisk(
    sourceText
)

+

getAreaRisk(
    destinationText
);


let riskScore =

getTimeRisk()

+

getCrimeRisk(
    policeCount
)

+

getCrowdRisk(
    poiCount
)

+

areaRisk;


    let safetyScore =
    100 - riskScore;

    if(safetyScore < 0){

        safetyScore = 0;
    }


    let status = "";


    if(safetyScore >= 75){

        status =
        "🟢 SAFE ROUTE";
    }

    else if(safetyScore >= 50){

        status =
        "🟡 MODERATE RISK";
    }

    else{

        status =
        "🔴 HIGH RISK";
    }


   alert(

`🛡️ ROUTE SAFETY ANALYSIS

Safety Score:
${safetyScore}%

Status:
${status}

🚓 Police Nearby:
${policeCount}

🏥 Hospitals Nearby:
${hospitalCount}

⏰ Time Risk Included
👥 Crowd Factor Included
📍 Area Risk Factor Included
📰 Public hotspot pattern considered`

);

}

// USE CURRENT LOCATION

function useCurrentLocation() {

    if (!navigator.geolocation) {

        alert(
            "Geolocation is not supported on this device"
        );

        return;
    }


    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const lat =
            position.coords.latitude;

            const lon =
            position.coords.longitude;


            console.log(
                "Location found:",
                lat,
                lon
            );


            // Move map to current location

            map.setView(
                [lat, lon],
                15
            );


            // Add marker

            L.marker([lat, lon])

            .addTo(map)

            .bindPopup(
                "📍 You are here"
            )

            .openPopup();


            try {

                // Reverse geocoding

                const response =
                await fetch(

`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`

                );


                const data =
                await response.json();


                console.log(data);


                if(data.display_name){

                    document.getElementById(
                        "source"
                    ).value =
                    data.display_name;

                }

                else {

                    document.getElementById(
                        "source"
                    ).value =
                    `${lat}, ${lon}`;

                    alert(
                        "Exact location name not found. Coordinates added."
                    );
                }

            }

            catch(error){

                console.log(error);

                document.getElementById(
                    "source"
                ).value =
                `${lat}, ${lon}`;

                alert(
                    "Location found but address unavailable."
                );

            }

        },

        function(error){

            console.log(error);

            alert(
"Location failed. Turn ON GPS and allow browser location."
            );

        },

        {

            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0

        }

    );

}
// ----------------------------
// POLICE STATIONS & HOSPITALS
// ----------------------------

async function loadNearbySafetyPlaces() {

    const center =
    map.getCenter();

    const lat =
    center.lat;

    const lon =
    center.lng;


    // POLICE STATIONS

    const policeQuery = `
[out:json];

node
["amenity"="police"]
(around:5000,${lat},${lon});

out;
`;


    // HOSPITALS

    const hospitalQuery = `
[out:json];

node
["amenity"="hospital"]
(around:5000,${lat},${lon});

out;
`;


    try {

        // POLICE

        const policeResponse =
        await fetch(
"https://overpass-api.de/api/interpreter",

            {
                method: "POST",
                body: policeQuery
            }
        );

        const policeData =
        await policeResponse.json();


        policeData.elements.forEach(place => {

            L.marker([
                place.lat,
                place.lon
            ])

            .addTo(map)

            .bindPopup(

`🚓 Police Station
<br>
${place.tags.name || "Police Station"}`

            );

        });



        // HOSPITALS

        const hospitalResponse =
        await fetch(
"https://overpass-api.de/api/interpreter",

            {
                method: "POST",
                body: hospitalQuery
            }
        );

        const hospitalData =
        await hospitalResponse.json();


        hospitalData.elements.forEach(place => {

            L.marker([
                place.lat,
                place.lon
            ])

            .addTo(map)

            .bindPopup(

`🏥 Hospital
<br>
${place.tags.name || "Hospital"}`

            );

        });

    }

    catch(error){

        console.log(error);

    }

}
// AREA HOTSPOT RISK

function getAreaRisk(locationText) {

    locationText =
    locationText.toLowerCase();


    // HIGHER RISK KEYWORDS

    const highRiskKeywords = [

        "railway station",
        "bus stand",
        "terminal",
        "industrial area",
        "isolated",
        "outskirts",
        "market",
        "underpass",
        "empty road",
        "highway"

    ];


    // MEDIUM RISK

    const mediumRiskKeywords = [

        "junction",
        "circle",
        "signal",
        "bridge",
        "metro station"

    ];


    // SAFER PLACES

    const saferKeywords = [

        "tech park",
        "mall",
        "college",
        "hospital",
        "police",
        "main road",
        "residential"

    ];


    let score = 10;


    for(let word of highRiskKeywords){

        if(locationText.includes(word)){

            score += 15;
        }
    }


    for(let word of mediumRiskKeywords){

        if(locationText.includes(word)){

            score += 8;
        }
    }


    for(let word of saferKeywords){

        if(locationText.includes(word)){

            score -= 5;
        }
    }


    return score;
}