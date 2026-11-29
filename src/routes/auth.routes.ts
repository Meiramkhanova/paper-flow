import { Router } from 'express';
import * as controller from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { loginSchema, signupSchema } from '../validators/auth';

const router = Router();

router.post('/signup', validate({ body: signupSchema }), controller.signup);
router.post('/login', validate({ body: loginSchema }), controller.login);
router.get('/me', authenticate, controller.me);

export default router;
