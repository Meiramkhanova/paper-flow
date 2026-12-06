import { NextFunction, Request, Response } from "express";
import { currentUserId } from "../middlewares/auth";
import { getValidatedQuery } from "../middlewares/validate";
import * as submissionsService from "../services/submissions.service";
import type { SubmissionsListQuery } from "../validators/listQuery";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await submissionsService.listSubmissions(
      getValidatedQuery<SubmissionsListQuery>(req),
      req.auth?.userId,
    );
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const data = await submissionsService.getSubmissionById(id);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await submissionsService.createSubmission(
      req.body,
      currentUserId(req),
    );
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const data = await submissionsService.updateSubmission(
      id,
      req.body,
      currentUserId(req),
    );
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function patch(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const data = await submissionsService.patchSubmission(
      id,
      req.body,
      currentUserId(req),
    );
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    await submissionsService.deleteSubmission(id, currentUserId(req));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
