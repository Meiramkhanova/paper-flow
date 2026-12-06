import { Router } from "express";
import * as controller from "../controllers/manuscripts.controller";
import { authenticate, optionalAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { idParamSchema } from "../validators/common";
import { manuscriptsListQuerySchema } from "../validators/listQuery";
import {
  createManuscriptSchema,
  patchManuscriptSchema,
  updateManuscriptSchema,
} from "../validators/manuscripts";

const router = Router();

router.get(
  "/",
  optionalAuth,
  validate({ query: manuscriptsListQuerySchema }),
  controller.list,
);
router.post(
  "/",
  authenticate,
  validate({ body: createManuscriptSchema }),
  controller.create,
);
router.get("/:id", validate({ params: idParamSchema }), controller.getById);
router.put(
  "/:id",
  authenticate,
  validate({ params: idParamSchema, body: updateManuscriptSchema }),
  controller.update,
);
router.patch(
  "/:id",
  authenticate,
  validate({ params: idParamSchema, body: patchManuscriptSchema }),
  controller.patch,
);
router.delete(
  "/:id",
  authenticate,
  validate({ params: idParamSchema }),
  controller.remove,
);
router.get(
  "/:id/submissions",
  validate({ params: idParamSchema }),
  controller.listSubmissions,
);

export default router;
