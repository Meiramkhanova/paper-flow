import { Router } from 'express';
import * as controller from '../controllers/submissions.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParamSchema } from '../validators/common';
import {
  createSubmissionSchema,
  patchSubmissionSchema,
  updateSubmissionSchema,
} from '../validators/submissions';

const router = Router();

router.get('/', controller.list);
router.post(
  '/',
  authenticate,
  validate({ body: createSubmissionSchema }),
  controller.create,
);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.put(
  '/:id',
  authenticate,
  validate({ params: idParamSchema, body: updateSubmissionSchema }),
  controller.update,
);
router.patch(
  '/:id',
  authenticate,
  validate({ params: idParamSchema, body: patchSubmissionSchema }),
  controller.patch,
);
router.delete(
  '/:id',
  authenticate,
  validate({ params: idParamSchema }),
  controller.remove,
);

export default router;
