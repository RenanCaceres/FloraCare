import { getDb, closeDb } from './connection';
import { seedDatabase } from './seed';

const db = getDb();
seedDatabase(db);

const counts = {
  species: (db.prepare('SELECT COUNT(*) as c FROM species').get() as { c: number }).c,
  diseases: (db.prepare('SELECT COUNT(*) as c FROM diseases_pests').get() as { c: number }).c,
  symptoms: (db.prepare('SELECT COUNT(*) as c FROM symptoms').get() as { c: number }).c,
  fertilizers: (db.prepare('SELECT COUNT(*) as c FROM fertilizers').get() as { c: number }).c,
  rooms: (db.prepare('SELECT COUNT(*) as c FROM rooms').get() as { c: number }).c,
};

console.log('✅ Base botânica estruturada populada com sucesso:', counts);
closeDb();
