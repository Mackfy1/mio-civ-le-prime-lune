// P03.2A-only differential projection. No social/feed or prior observation is omitted.
function project(s){s=require('./ui01_p03_2b_projection.cjs').project(s);for(const d of Object.values(s.observations?.protectionStock?.days||{}))for(const r of Object.values(d.regions||{}))delete r.construction;return s;}
function canonical(s){if(Array.isArray(s))return s.map(canonical);if(s&&typeof s==='object')return Object.fromEntries(Object.keys(s).sort().map(k=>[k,canonical(s[k])]));return s;}
module.exports={project,canonical};
