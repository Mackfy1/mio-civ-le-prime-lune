"""Only new P03.2A producer data, explicitly authorized in legacy differentials."""
import copy
def project(s):
    s=copy.deepcopy(s)
    for day in s.get('observations',{}).get('protectionStock',{}).get('days',{}).values():
        for region in day.get('regions',{}).values():region.pop('construction',None)
    return s
