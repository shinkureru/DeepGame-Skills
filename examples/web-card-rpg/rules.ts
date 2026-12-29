export type State = {version:1, revision:number, hp:number, energy:number, log:string[]};
export type Command = {type:"cast", card:"strike"|"guard"}|{type:"turn"};
const CARD = {strike:{cost:1,damage:3},guard:{cost:1,damage:0}} as const;
export function step(old:State, command:Command):State {
 // Runtime input can be malformed even with TypeScript callers. Refuse before mutation.
 if(!command || typeof command!=="object" || !Number.isSafeInteger(old.revision) || old.revision<0 || old.revision>=Number.MAX_SAFE_INTEGER)return old;
 if (command.type==="turn") return {...old,revision:old.revision+1,energy:2,log:[...old.log,"turn"]};
 if(command.type!=="cast" || typeof command.card!=="string" || !Object.hasOwn(CARD,command.card))return old;
 const card=CARD[command.card];
 if(old.energy<card.cost || old.hp===0)return old;
 return {...old,revision:old.revision+1,energy:old.energy-card.cost,hp:Math.max(0,old.hp-card.damage),log:[...old.log,command.card]};
}
export function parseSave(text:string):State{
 const value=JSON.parse(text);
 if(!value || typeof value!=="object" || value.version!==1 || !Number.isSafeInteger(value.revision) || value.revision<0 || !Number.isSafeInteger(value.hp)||value.hp<0||!Number.isSafeInteger(value.energy)||value.energy<0||value.energy>2||!Array.isArray(value.log)||!value.log.every((s:unknown)=>typeof s==="string")) throw new Error("invalid save");
 return value;
}
