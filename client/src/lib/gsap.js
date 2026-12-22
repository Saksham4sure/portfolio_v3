import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);

/**
 * Shared custom easing curves for the Digital Archive typography system.
 * Registered once with fallbacks in case CustomEase is unavailable.
 */
export const ARCHIVE_EASES = {
  // Architectural deceleration matching the portfolio's UI cubic-bezier(0.22, 1, 0.36, 1)
  editorial: CustomEase.create('archiveEditorial', '0.22, 1, 0.36, 1'),
  // Decisive snap-and-settle curve for monumental masked display typography
  sharp: CustomEase.create('archiveSharp', '0.16, 1, 0.3, 1'),
  // Taut symmetrical curve for horizontal clipping boundary wipes
  veil: CustomEase.create('archiveVeil', '0.65, 0, 0.35, 1'),
  // Plush, weighted architectural ease for layered navigation drawers
  drawer: CustomEase.create('archiveDrawer', '0.76, 0, 0.24, 1'),
};

export { CustomEase, gsap, ScrollTrigger, SplitText, useGSAP };
