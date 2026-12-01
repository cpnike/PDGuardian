/** Firebase-ready repository adapter. No credentials or SDK bundled. */
export class FirebaseAdapter {
  constructor({db=null,enabled=false}={}){this.db=db;this.enabled=enabled;}
  async writeRecord(sessionId,record){if(!this.enabled||!this.db)return {stored:false,reason:'firebase_not_configured'};throw new Error('Provide a configured Firebase repository implementation before writes are enabled.');}
  async writeEvent(sessionId,event){if(!this.enabled||!this.db)return {stored:false,reason:'firebase_not_configured'};throw new Error('Provide a configured Firebase repository implementation before writes are enabled.');}
}
