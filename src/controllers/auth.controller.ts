import { NextFunction, Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { currentUserId } from '../middlewares/auth';

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.signup(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.login(req.body);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.getCurrentUser(currentUserId(req));
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}
