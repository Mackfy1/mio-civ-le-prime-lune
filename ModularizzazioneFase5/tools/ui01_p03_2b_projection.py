"""Q01-authorized B-only projection; preserves every P03.2A and operational field."""
import copy

def project(state):
    state=copy.deepcopy(state)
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
