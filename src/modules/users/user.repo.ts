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

userRepo.upsert({
  sub: '101235451968332167012',
  email: '10db28@gmail.com',
  name: 'sathya moorthy',
  picture: 'https://lh3.googleusercontent.com/a/ACg8ocLPvAHMpo_nYh-2jEQUQ4mvHZO1_1_--xeT3-4j84wjUDuAtz8x=s96-c',
  refresh_token: '1//0g3rE0azS58niCgYIARAAGBASNwF-L9IrYLZdgtbdffxRoM68GPneqwwbKj4_TIAwEpOtphsqL9vHgYIbEuNP0HXibTueV1-0EqU'
});