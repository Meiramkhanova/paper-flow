import { NextFunction, Request, Response } from 'express';
import * as profileService from '../services/profile.service';
import { currentUserId } from '../middlewares/auth';

export async function updateUsername(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await profileService.updateUsername(currentUserId(req), req.body.username);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = req.body;
    await profileService.changePassword(currentUserId(req), currentPassword, newPassword);
    res.status(200).json({ message: 'Password updated' });
  } catch (error) {
    next(error);
  }
}
