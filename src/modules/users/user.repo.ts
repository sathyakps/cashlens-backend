import { User } from './user.model';

/**
 * In-memory repo for demo. Replace with DB (and encrypt refresh_token).
 */
class UserRepo {
  private data = new Map<string, User>(); // key = sub

  upsert(u: User){
    const prev = this.data.get(u.sub);
    const merged = { ...prev, ...u };
    this.data.set(u.sub, merged);
    console.log('User upserted/updated:', merged);
    return merged;
  }

  findBySub(sub: string){ return this.data.get(sub) || null; }
}

export const userRepo = new UserRepo();
