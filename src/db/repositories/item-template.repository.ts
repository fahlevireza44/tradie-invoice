import type { ItemTemplate } from '../../types';
import { db } from '../database';
import { createCrudRepository } from './base';

export const itemTemplateRepository = createCrudRepository<ItemTemplate>(db.itemTemplates);
