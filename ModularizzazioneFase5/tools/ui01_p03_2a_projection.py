"""Only new P03.2A producer data, explicitly authorized in legacy differentials."""
import copy
from ui01_p03_2b_projection import project as project_b
def project(s):
    s=project_b(s)
    for day in s.get('observations',{}).get('protectionStock',{}).get('days',{}).values():
        for region in day.get('regions',{}).values():region.pop('construction',None)
    return s
