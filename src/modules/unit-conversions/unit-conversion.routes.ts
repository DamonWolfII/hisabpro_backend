import { Router } from 'express';

import {
  createUnitConversionController,
  getUnitConversionsController,
  getUnitConversionByIdController,
  updateUnitConversionController,
  deleteUnitConversionController,
} from './unit-conversion.controller';

import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/authorize.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('dealer.units.manage'),
  createUnitConversionController,
);

router.get(
  '/',
  authorize('dealer.units.manage'),
  getUnitConversionsController,
);

router.get(
  '/:id',
  authorize('dealer.units.manage'),
  getUnitConversionByIdController,
);

router.patch(
  '/:id',
  authorize('dealer.units.manage'),
  updateUnitConversionController,
);

router.delete(
  '/:id',
  authorize('dealer.units.manage'),
  deleteUnitConversionController,
);

export default router;
