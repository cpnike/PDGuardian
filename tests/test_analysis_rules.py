import sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'server'))
from analysis_rules import analyze_record
class RuleTests(unittest.TestCase):
    def test_baseline_no_flags(self):
        result=analyze_record({'hr':76,'spo2':98,'sys':120,'dia':78,'temp':36.6,'uf':200,'turb':8})
        self.assertEqual(result['status'],'rules_completed')
        self.assertEqual(result['flags'],[])
        self.assertFalse(result['is_ml_model'])
    def test_combined_flags(self):
        result=analyze_record({'hr':130,'spo2':90,'sys':185,'dia':122,'temp':38.5,'uf':-30,'turb':80})
        codes={f['code'] for f in result['flags']}
        self.assertTrue({'HR_OUT_OF_RANGE','SPO2_LOW','BP_CRITICAL_RANGE','FEVER','EFFLUENT_CLOUDY_PATTERN','NEGATIVE_UF'} <= codes)
        self.assertEqual(result['highest_severity'],'critical')
    def test_missing_values_not_treated_as_zero(self):
        result=analyze_record({'spo2':None,'sys':None,'dia':None,'hr':None,'temp':None,'uf':None,'turb':None})
        self.assertEqual(result['flags'],[])
if __name__ == '__main__':
    unittest.main(verbosity=2)
