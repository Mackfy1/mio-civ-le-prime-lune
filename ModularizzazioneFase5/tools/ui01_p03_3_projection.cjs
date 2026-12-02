// Q02.7-authorized projection only. Never remove unrelated prior fields or policy.
function project(s){s=structuredClone(s);const p=s.observations?.protectionStock;for(const [d,day] of Object.entries(p?.days||{})){let removed=false;for(const [id,r] of Object.entries(day.regions||{}))if(Object.hasOwn(r,'maintenance')){delete r.maintenance;removed=true;if(!Object.keys(r).length)delete day.regions[id];}if(removed&&!Object.keys(day.regions||{}).length)delete day.regions;if(removed&&!Object.keys(day).length)delete p.days[d];}return s;}
module.exports={project};
