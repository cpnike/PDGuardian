"""Firebase connection placeholder. Explicitly disabled until secrets/rules are supplied."""
class FirebaseAdapter:
    def __init__(self, configured=False):
        self.configured = bool(configured)
    def status(self):
        return {'configured':self.configured,'writes_enabled':False,'message':'Configure Firebase credentials, security rules, and repository implementation before enabling.'}
