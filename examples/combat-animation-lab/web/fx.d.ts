export type EffectsState = {
  action:string; progress:number; elapsed:number; duration:number; totalTime:number;
  actorX:number; actorY:number;targetX:number;targetY:number;enabled:boolean;
  contactX?:number; contactY?:number; hitProgress?:number; bladeTrack?:{guard:[number,number];tip:[number,number]}[]; reducedMotion?:boolean;
};
export function drawEffects(ctx:CanvasRenderingContext2D, state:EffectsState, phase?:'under'|'over'):void;
