import { Router } from 'express';
import * as controller from '../controllers/journals.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../validators/common';
import { createJournalSchema, updateJournalSchema } from '../validators/journals';
import { journalsListQuerySchema } from '../validators/listQuery';
import { createRequirementSchema } from '../validators/requirements';

const router = Router();

router.get(
  '/',
  validate({ query: journalsListQuerySchema }),
  controller.list,
);
router.post(
  '/',
  authenticate,
  validate({ body: createJournalSchema }),
  controller.create,
);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.put(
  '/:id',
  authenticate,
  validate({ params: idParamSchema, body: updateJournalSchema }),
  controller.update,
);
router.delete(
  '/:id',
  authenticate,
  validate({ params: idParamSchema }),
  controller.remove,
);
router.get(
  '/:id/requirements',
  validate({ params: idParamSchema }),
  controller.listRequirements,
);
router.post(
  '/:id/requirements',
  authenticate,
  validate({ params: idParamSchema, body: createRequirementSchema }),
  controller.createRequirement,
);
router.get(
  '/:id/submissions',
  validate({ params: idParamSchema }),
  controller.listSubmissions,
);

export default router;
