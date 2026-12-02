// Q01-authorized B-only projection; no P03.2A or operational field omitted.
function project(s){s=structuredClone(s);for(const r of Object.values(s.regions||{}))if(r.civ)delete r.civ.infrastructureInventory;for(const d of Object.values(s.observations?.protectionStock?.days||{})){let removed=false;for(const [id,r] of Object.entries(d.regions||{}))if(Object.hasOwn(r,'inventory')){delete r.inventory;removed=true;if(!Object.keys(r).length)delete d.regions[id];}if(removed&&!Object.keys(d.regions||{}).length)delete d.regions;}return s;}
module.exports={project};
