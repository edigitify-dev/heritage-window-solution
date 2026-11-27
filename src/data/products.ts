// verified:true = copy taken from heritagewindowsolutions.in. verified:false = neutral placeholder; confirm with client.
export type Product = { slug:string; name:string; tagline:string; description:string; features:string[]; tone:string; verified:boolean };
export const BUSINESS = { name:"Heritage Window Solutions", phone:"+91 95408 11234", whatsapp:"919540811234", email:"info@heritagewindowsolutions.in",
  facebook:"https://www.facebook.com/Heritage-Window-Solution-111724671417888/", instagram:"https://www.instagram.com/heritage.windowsolutions" };
export const products: Product[] = [
 { slug:"zebra-blinds", name:"Zebra Blinds", tagline:"Layered stripes. Filtered light.", verified:true, tone:"#E8E0D4",
   description:"Translucent and opaque horizontal stripes layer at the window. Slide one past the other for complete privacy, or a striped effect that lets light gently filter in.",
   features:["Opaque-opaque position for full privacy","Translucent-opaque position for filtered light","As simple to operate as a roller blind"] },
 { slug:"roller-blinds", name:"Roller Blinds", tagline:"Clean lines, simple control.", verified:false, tone:"#F5F2EC", description:"TODO: confirm copy from the existing Roller Blinds page.", features:["TODO"] },
 { slug:"vertical-blinds", name:"Vertical Blinds", tagline:"Made for wide openings.", verified:false, tone:"#E8E0D4", description:"TODO: confirm copy from the existing Vertical Blinds page.", features:["TODO"] },
 { slug:"honeycomb-blinds", name:"Honeycomb Blinds", tagline:"Pleated cells, soft light.", verified:false, tone:"#C8B99F", description:"TODO: confirm copy from the existing Honeycomb Blinds page.", features:["TODO"] },
 { slug:"cellular-blinds", name:"Cellular Blinds", tagline:"Structured, quiet, tailored.", verified:false, tone:"#F5F2EC", description:"TODO: confirm copy from the existing Cellular Blinds page.", features:["TODO"] },
 { slug:"roman-blinds", name:"Roman Blinds", tagline:"Fabric that folds into folds.", verified:false, tone:"#E8E0D4", description:"TODO: confirm copy from the existing Roman Blinds page.", features:["TODO"] },
 { slug:"wooden-blinds", name:"Wooden Blinds", tagline:"Natural grain, adjustable slats.", verified:false, tone:"#C8B99F", description:"TODO: confirm copy from the existing Wooden Blinds page.", features:["TODO"] },
 { slug:"triple-shade-blinds", name:"Triple Shade Blinds", tagline:"Three layers, many moods.", verified:false, tone:"#F5F2EC", description:"TODO: confirm copy from the existing Triple Shade Blinds page.", features:["TODO"] },
 { slug:"motorised-blinds", name:"Motorised Blinds", tagline:"Control at a touch.", verified:false, tone:"#E8E0D4", description:"TODO: confirm copy from the existing Motorised Blinds page.", features:["TODO"] },
 { slug:"customised-blinds", name:"Customised Blinds", tagline:"Measured to your window.", verified:false, tone:"#C8B99F", description:"TODO: confirm copy from the existing Customised Blinds page.", features:["TODO"] },
];
