"""Q02.7 projection only. All physical state and previous observations retained."""
import copy

def project(state):
    s=copy.deepcopy(state)
    days=s.get('observations',{}).get('protectionStock',{}).get('days',{})
    for key,day in list(days.items()):
        removed=False
        for rid,row in list(day.get('regions',{}).items()):
            if 'maintenance' in row:
                del row['maintenance']; removed=True
                if not row:del day['regions'][rid]
        if removed and not day.get('regions'):day.pop('regions',None)
        if removed and not day:del days[key]
    return s
