import express, { Router } from 'express';
import auth from './auth.route';
import task from './task.route';
import label from './label.route';
import focus from './focus.route';

export default {
  attach(): Router {
    const router = express.Router();
    router.use('/auth', auth);
    router.use('/task', task);
    router.use('/label', label);
    router.use('/focus', focus);
    return router;
  },
};
