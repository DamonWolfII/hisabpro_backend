import { Router } from 'express';
import {
  createUnitController,
  getUnitsController,
  getUnitByIdController,
  updateUnitController,
  deleteUnitController,
} from './unit.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/authorize.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('dealer.units.manage'),
  createUnitController,
);

router.get(
  '/',
  authorize('dealer.units.manage'),
  getUnitsController,
);

router.get(
  '/:id',
  authorize('dealer.units.manage'),
  getUnitByIdController,
);

router.patch(
  '/:id',
  authorize('dealer.units.manage'),
  updateUnitController,
);

router.delete(
  '/:id',
  authorize('dealer.units.manage'),
  deleteUnitController,
);

export default router;