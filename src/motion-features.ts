/**
 * Motion's animation and gesture features are loaded only after the first render.
 * Keep the feature payload out of the initial JavaScript path.
 */
import { domAnimation } from 'motion/react';

export default domAnimation;
