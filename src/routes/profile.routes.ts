import { Router } from 'express';
import * as controller from '../controllers/profile.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { changePasswordSchema, updateUsernameSchema } from '../validators/profile';

const router = Router();

router.use(authenticate);

router.patch('/username', validate({ body: updateUsernameSchema }), controller.updateUsername);
router.patch('/password', validate({ body: changePasswordSchema }), controller.changePassword);

export default router;
