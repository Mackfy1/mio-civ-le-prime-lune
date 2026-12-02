"""Q01 B projection composed with Q02.7 C projection; preserves every P03.2A and operational field."""
from ui01_p03_3_projection import project as project_maintenance

def project(state):
    state=project_maintenance(state)
    for region in state.get('regions',{}).values():
        region.get('civ',{}).pop('infrastructureInventory',None)
    for day in state.get('observations',{}).get('protectionStock',{}).get('days',{}).values():
        removed=False
        for key,region in list(day.get('regions',{}).items()):
            if 'inventory' in region:
                region.pop('inventory');removed=True
                if not region:del day['regions'][key]
        # A B-only final sample can create these otherwise absent containers.
        if removed and not day.get('regions'):day.pop('regions',None)
    return state
