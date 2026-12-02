import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  getMedicines,
  createMedicine,
  updateMedicine,
  removeMedicine,
  confirmDose,
} from '../controllers/medicineController.js';

const router = Router();

router.get('/', asyncHandler(getMedicines));
router.post('/', asyncHandler(createMedicine));
router.put('/:id', asyncHandler(updateMedicine));
router.delete('/:id', asyncHandler(removeMedicine));
router.post('/:id/confirm', asyncHandler(confirmDose));

export default router;

