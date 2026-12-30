export function createAudio(resolveAsset?:(name:string)=>string):{
  unlock():Promise<boolean>;
  play(name:string):boolean;
  setEnabled(enabled:boolean):void;
  stopAll():void;
  stats():{contextState:string};
  dispose():Promise<void>;
};
