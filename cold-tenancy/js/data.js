// Cold Tenancy: all names, clues, shop stock and story text
export const ROOMS={K:'kitchen',D:'dining room',T:'bathroom',M:'main bedroom',H:'hall',P:'laundry',L:'living room',E:'entry',C:'small bedroom',S:'study',X:'sealed room',O:'yard'};
export const SIGNS={damp:'Damp in the walls',fork:'Fork rings flat',flame:'Flame burns green',voice:'Voice under the tape',print:'Prints on the plate',step:'Steps in the dust'};
export const SIGN_DEV={damp:'Damp meter',fork:'Tuning fork',flame:'Ash lantern',voice:'Reel recorder',print:'Flashplate',step:'Tracing dust'};
export const TYPES={
 bather:{name:'The Bather',signs:['damp','fork','flame'],habit:'Makes no footsteps. Taps run when it is close. Slows down in lit rooms.',speed:1.0},
 cinder:{name:'The Cinder',signs:['fork','flame','print'],habit:'Bursts bulbs as it passes. Its cracks glow in the dark. Fast at first, then it tires.',speed:1.12},
 hush:{name:'The Hush',signs:['damp','fork','voice'],habit:'Has no eyes. It hunts only by sound, and the house goes quiet around it.',speed:1.08},
 threadwife:{name:'The Threadwife',signs:['damp','flame','voice'],habit:'Hates thieves. Goes for whoever carries the most of its valuables.',speed:.98},
 lodger:{name:'The Lodger',signs:['damp','print','step'],habit:'Crawls. Steps into one wardrobe and out of another.',speed:1.05},
 caretaker:{name:'The Caretaker',signs:['voice','print','step'],habit:'Locks doors behind it and switches off lights. You will hear the keys.',speed:.92}};
export const TEMPERS={
 shy:{name:'Shy',say:'It leaves when it is looked at.',stalk:1.3,hunt:.8,feint:.5},
 jealous:{name:'Jealous',say:'It counts what you take.',stalk:.9,hunt:1,feint:.25},
 territorial:{name:'Territorial',say:'It guards one room above all others.',stalk:.6,hunt:1.25,feint:.15},
 patient:{name:'Patient',say:'It waits after you think it has gone.',stalk:1.1,hunt:.9,feint:.8}};
export const MOTIVES={
 keepsake:{name:'Something was taken from them',rite:'Find their keepsake and lay it where they died.',tape:'"It was in my hand. It was in my hand when I went. Who has it?"',
  letters:['Pawn ticket, never redeemed. On the back: "Sorry. I will buy it back before you notice."','Letter: "You looked so peaceful I did not think you would miss it."','List of belongings released to the family. One line has been scratched out.']},
 confession:{name:'Nobody believed them',rite:'Play their tape where they died, and stay beside it until it ends.',tape:'"I rang four times. I said it was him. Write it down this time. Write it down."',
  letters:['Complaint form, stamped NO FURTHER ACTION. Then another. Then another.','Letter: "Everyone says you imagine things. Please stop telling people."','A diary where every page says the same thing: "I told them again today."']},
 burial:{name:'They were never buried',rite:'Lift the floor where they died and burn what is under it.',tape:'"It is so close to the floor. I can hear you all walking on me."',
  letters:['Invoice: "Relay floorboards, one room. Cash. No questions, as agreed."','Undertaker letter: "We attended, but there was nobody to collect."','Receipt for forty kilos of quicklime. The garden has never been planted.']},
 notice:{name:'They will not accept it is over',rite:'Cut the breaker, then nail their notice to the inside of the front door.',tape:'"I pay on the first. I have always paid on the first. This is my house."',
  letters:['Rent book, paid up every month. The last eleven entries are dated after the funeral.','Unopened notices to quit, stacked neatly, each marked "Not at this address".','Letter in a shaking hand: "I am not going. I will still be here when you are all dead."']}};
export const TAPE_HINT={K:'pans, and a tap dripping',D:'cutlery, and a chair scraping back',T:'an echo off tiles',M:'bed springs, and slow breathing',P:'a machine turning over and over',L:'a television audience laughing',C:'a music box, winding down',S:'pages turning, and a clock'};
export const TREASURE=[['Silver locket',60],['Tin of old coins',45],['Gold tooth',35],['Pocket watch, still ticking',80],['Pearl earring, just one',50],['Porcelain bird',40],['Medal from no known war',70],['Ivory comb',55]];
export const EMPTY=['Takeaway menus. The place burned down years ago.','Nothing. Just warm, as if a hand had been in here.','Keys. None of them fit this house.','Dead moths, sorted by size.','Somebody has cleaned this very recently.','A child\'s drawing of a white van. Of your white van.','Batteries, all leaking.','A tooth. You put it back.','Receipts for candles. Hundreds of them.'];
export const LINES={K:['Fridge is running. Meter says there has been no power for a year.','Six plates out. Lease said one tenant.'],D:['Table is set. Food is gone, but the plates are warm.','That chair was pushed in a second ago.'],T:['Mirror is fogged. Nobody has run the hot tap.','Tide mark on the bath is above the rim.'],M:['Bed is made on one side only.','The pillow still has a dent in it.'],H:['This hall felt shorter on the plan.','Every picture is hung for someone taller than me.'],P:['Washing machine is full. Everything in it is black.','Smells like bleach. A lot of bleach.'],L:['TV is unplugged. It is still warm.','Sofa faces the wrong way. Towards the door.'],E:['Post goes back nine years. All addressed to us.','Front door has scratches. On this side.'],C:['There was no child on the lease.','The height chart goes past two metres.'],S:['Desk calendar is on tomorrow.','Our agency\'s letterhead. Why is that here?'],X:['This room is not on the plan.','Candles are still lit.'],O:['In and out. Six o\'clock and we are gone.','Rain never stops on Tallow Row.']};
export const PAGES=[
 ['Page 1','I am the clerk who had your job before you. My name is Ines. If you are reading this then Marrow & Finch has sent you in as well, and nobody told you about me.'],
 ['Page 2','Look at the leases. Different names and different years, but the same handwriting. Every tenant signed after they had already died.'],
 ['Page 3','They told me an eviction sets the tenant free. I followed one out. It did not go up and it did not go down. It went to the office.'],
 ['Page 4','There is no Mr Marrow and no Mr Finch. There is a Landlord. He owns whatever dies indoors on Tallow Row.'],
 ['Page 5','Four pictures hang crooked in every house he owns. Straighten them and the mirror in the hall remembers that it is a door.'],
 ['Page 6','I found the room behind the mirror. He keeps the master lease there. It only shows itself to someone who knows all of this.'],
 ['Page 7','Check your own contract. The start date. Think about the drive here. Think hard about the bend in the road, and the rain.'],
 ['Page 8','You never got out of that van. Neither did I. Burn the lease and all of us can leave. Please. I am so tired of the rain.']];
export const EGGS={duck:'Inspector Duck',flush:'Courtesy flush',console:'One more round',ticket:'Last train ticket',radio:'It likes this song',phone:'3:33',magnets:'Fridge poetry',bobble:'Employee of the month'};
export const SHOP=[
 {id:'plate',name:'Flashplate camera',price:180,kind:'dev',txt:'Finds prints. The flash also stuns a tenant for two seconds. Five plates a night.'},
 {id:'dust',name:'Tracing dust',price:90,kind:'dev',txt:'Throw it down and watch for steps. Five throws a night.'},
 {id:'lens',name:'Wide torch lens',price:150,kind:'up',txt:'Brighter and wider beam.'},
 {id:'soles',name:'Felt soles',price:160,kind:'up',txt:'Your footsteps carry half as far.'},
 {id:'cell',name:'Van battery bank',price:260,kind:'up',txt:'Raises the house meter from 7 to 11 units.'},
 {id:'picks',name:'Lock picks',price:140,kind:'up',txt:'Opens the study safe without the code. Noisy.'},
 {id:'salts',name:'Smelling salts',price:40,kind:'use',txt:'Brings back 50 nerve. Used from your kit.'},
 {id:'bells',name:'Spare trip bells',price:45,kind:'use',txt:'Two more bells for one night.'},
 {id:'salt',name:'Salt pouch',price:55,kind:'use',txt:'Pour across a doorway. Holds a tenant back for a while.'},
 {id:'cover',name:'Life cover',price:200,kind:'use',txt:'If you are caught, you wake up in the van. Once.'}];
export const CALLS=[['near','Are you close?'],['here','Is this your room?'],['why','Why won\'t you leave?'],['show','Show yourself.']];
export const BOOK=[['den','Which room is yours?'],['death','Where did you die?'],['rage','How angry are you?']];
export const GRADES=[['Temp',0],['Viewing clerk',400],['Keyholder',1200],['Night agent',3000],['Senior agent',6500],['Partner',12000]];
export const TIPS=['Close doors behind you. Shut doors block sound and sight.','Your breath shows when the tenant is in the room with you.','Seven lights is the limit. After that the breaker goes.','It remembers which wardrobe you used last time.','A trip bell in a doorway tells you which way it went.','Crooked pictures are never just crooked pictures.','The Hush cannot see you. Walk, do not run.','Leave a light on near your way out.'];
export const WEAPONS={poker:{name:'Iron poker',uses:3,txt:'Three good swings.'},gun:{name:'Rock-salt gun',uses:2,txt:'Two shells. Very loud.'},bell:{name:'Chapel bell',uses:1,txt:'One ring clears the house for a while.'}};
export const OBJECTIVES={photo:['Photograph the tenant',90],heir:['Recover the heirloom from the safe',120],pictures:['Straighten all four pictures',70],survive:['Live through two hunts',80],search:['Search 14 places',60],weapon:['Find a hidden weapon',50],signs:['Record three signs',70],dark:['Spend 60 seconds in a dark room',50],nerve:['Finish with nerve above 50',60]};
export const JOBS=[{id:0,name:'Quiet let',pay:220,txt:'Slow to anger. The agency covers one accident.',mul:.78,cover:1},{id:1,name:'Problem tenant',pay:380,txt:'Hunts sooner and searches harder.',mul:1,cover:0},{id:2,name:'Condemned',pay:650,txt:'Half the bulbs are dead and it already knows you are here.',mul:1.28,cover:0,need:1},{id:3,name:'Job of the day',pay:500,txt:'Same house, same tenant for everyone today. Pays once a day.',mul:1.08,cover:0}];
