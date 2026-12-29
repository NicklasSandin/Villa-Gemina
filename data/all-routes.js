import {routeMaps as original} from './routes.js';
import {extraRoutes as priego} from './routes-priego.js';
import {extraRoutes as caravaca} from './routes-caravaca.js';
export const routeMaps={priego:[...original.priego,...priego],caravaca:[...original.caravaca,...caravaca]};
