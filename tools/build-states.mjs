// Builds data/states.json: lower-48 state outlines as SVG path strings,
// already projected (Albers USA, 975x610, the us-atlas "albers" layout).
// Run from tools/:  npm i us-atlas@3 topojson-client@3 d3-geo@3 && node build-states.mjs ../data/states.json
// To place a town by hand, project its [lon, lat] with
// geoAlbersUsa().scale(1300).translate([487.5, 305]); in the app you can
// also just tap the map.
import fs from 'fs';
import {feature} from 'topojson-client';
import {geoPath, geoAlbersUsa} from 'd3-geo';
const topo=JSON.parse(fs.readFileSync('node_modules/us-atlas/states-albers-10m.json'));
const fc=feature(topo,topo.objects.states);
const path=geoPath().digits(1);
const states=fc.features.filter(f=>!['Alaska','Hawaii','Puerto Rico','Guam','American Samoa','Commonwealth of the Northern Mariana Islands','United States Virgin Islands'].includes(f.properties.name)).map(f=>({n:f.properties.name,d:path(f)}));
fs.writeFileSync(process.argv[2],JSON.stringify({w:975,h:610,states}));
