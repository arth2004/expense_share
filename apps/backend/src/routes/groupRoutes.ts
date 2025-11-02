import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import {
  addMember,
  createGroup,
  deleteGroup,
  getGroupById,
  getGroups,
  updateGroup,
} from '../controllers/groupController.js';

const router = Router();

router.post('/', verifyToken, createGroup);
router.get('/', verifyToken, getGroups);
router.get('/:id', verifyToken, getGroupById);
router.put('/:id', verifyToken, updateGroup);
router.delete('/:id', verifyToken, deleteGroup);
router.post('/:id/members', verifyToken, addMember);

export default router;
