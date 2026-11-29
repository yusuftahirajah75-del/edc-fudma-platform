import { Router } from 'express';
import { CartController } from './cart.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { addToCartSchema, updateCartItemSchema } from './cart.schema';

export const cartRouter = Router();

cartRouter.use(authenticate);

cartRouter.get('/', CartController.getCart);
cartRouter.post('/items', validate({ body: addToCartSchema }), CartController.addItem);
cartRouter.put('/items/:itemId', validate({ body: updateCartItemSchema }), CartController.updateItem);
cartRouter.delete('/items/:itemId', CartController.removeItem);
cartRouter.delete('/', CartController.clearCart);

