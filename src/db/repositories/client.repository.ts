import type { Client } from '../../types';
import { db } from '../database';
import { createCrudRepository } from './base';

export const clientRepository = createCrudRepository<Client>(db.clients);
