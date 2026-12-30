/* Words: notes, tapes and endings. */
window.STORY={
notes:[
['Taped inside a door','Management notice. The fifth floor has fourteen apartments. If you count fifteen people at the fire drill, do not go back in.'],
['A child\'s drawing','Two dads holding hands. One is crossed out in red. On the back: "that one doesnt blink".'],
['Torn from a diary','It asked me what my husband calls me. I told it. That was the only thing it was missing.'],
['A repair slip','Lift called to 5 at 3:10. Nobody in it. Weight reading on the way down: two people.'],
['On a fridge door','Sign for this week is hands up. DO NOT do it in the corridor. It stands at the far end and practises.'],
['A phone bill','Forty calls to the same number, all made from inside 508. The number is 508.'],
['Caretaker\'s log','Boarded up four more tonight. They change which ones. I only bring the boards.'],
['Written on a receipt','It learned to walk like her in a day. It still cannot do the footsteps. Listen for the footsteps.'],
['Under a pillow','If I am lying on the floor, check the time. If nobody told you I was hurt, that is not me.'],
['A page of a script','"Come to me. I am in 504." "Come to me. I am in 504." The same line, forty times, in better and better handwriting.'],
['Old newspaper','Tenants of the fifth floor were found safe and well. Neighbours say they are friendlier than before.'],
['On the lift wall','It only wants to leave. It cannot press the button. It needs one of us for that.']],
names:['Riley','Casey'],
/* chapter: [title, what to do] */
ch:[0,['Find each other','Meet {f} at the lift, in the middle of the floor.'],['Bring the lift back','Find 4 fuses. The gold apartments on your map have one each.'],['Split up','Pull the west and east breakers together.'],['Get out','Two people in the lift. Count them.']],
/* the caretaker, over the intercom. w = Walt, 0 = Riley, 1 = Casey */
talk:{
start:[['w','Hello? Is someone on five? This is Walt, the caretaker.'],['w','Go to the lift. Middle of the floor. If you meet anyone on the way, make them prove who they are.']],
met:[['w','I hear two of you. Good. Theo\'s friends, right?'],[0,'We came to find him. He lives in 508.'],['w','Get yourselves out first. The lift needs four fuses. The tenants pulled them. I have marked the apartments on your map.']],
f1:[['w','That is one. Theo hid that one, back in May. He was trying to keep it up there.'],[1,'Keep what up there?'],['w','The thing that looks like people.']],
f2:[[0,'Walt, where is Theo?'],['w','Someone came down in June with his face. He says good morning to me every day.'],['w','I am sorry. That is not Theo.']],
f3:[['w','Three. Listen to me. It cannot press the lift button. I do not know why.'],['w','It needs one of you to take it down. That is all it has ever wanted.']],
f4:[['w','That is four. Now the breakers. One on the west wall, one on the east wall. Both at once.'],['w','Yes, it means splitting up. Count down out loud.']],
power:[['w','The lift is on its way. When it opens, count.'],['w','Two people go in. If you count three, do not press that button.']],
lost:[['w','I only see one of you on the cameras now. Get to the lift. Please.']]},
/* one apartment, one tenant: name, thing to look at, what you see, secret title or 0, lines on walking in for Riley and Casey */
rooms:{
501:['Mrs. Pell','the clocks','Six clocks, all stopped at 3:10. That is when the lift came up empty.',0,'Why would anyone need this many clocks?','They all stopped at the same time.'],
502:['The Marsh twins','the drawing','Fifteen stick people, one in red. There are only fourteen apartments.','The Fifteenth','Kids lived here. The toys are still out.','I don\'t like that drawing.'],
503:['Dex','the arcade machine','TAKEOVER. High score: THE CEO. Still warm, with no power.','High Score','An arcade machine? In an apartment?','Theo talked about this place. He owed Dex money.'],
504:['Mr. Ames','the radio set','Tuned to our channel. The log says "Come to me. I am in 504", forty times.',0,'That radio is on. Nothing else is on.','Someone was listening to people up here.'],
505:['Ines','the paintings','Sixteen portraits of the same face. In the last row it stops being human.','The Sitter','Every painting is looking at the door.','She painted the same man over and over.'],
506:['Nurse Hale','the nurse\'s cabinet','A badge from the ward in Quiet Hours. The photo has been scratched out.','Night Shift','Smells like a hospital.','She left in the middle of a shift.'],
507:['Mr. Lowe','the tapes','A tape marked TOLD IN THE DARK. The label says: someone is in the upstairs window.','Late Movie','The TV is showing this room.','Look at all these tapes.'],
508:['Theo','Theo\'s phone','Forty missed calls. All from us. One answered, for six minutes. We never got an answer.','Theo','This is Theo\'s place. That\'s his photo.','He left his phone. Theo never left his phone.'],
509:['The Brandts','the dinner table','A table set for five. The family was four.',0,'Dinner is still on the table.','Who sets the table and then leaves?'],
510:['Nobody','the chairs','Three chairs, facing the wall. The seats are worn.','Waiting Room','No bed. No food. Just chairs.','Nobody lived here. So who sat there?'],
511:['Miss Okun','the piano','The sheet music is called Side B. The last page is blank.','Side B','Please don\'t let that piano play.','One of the keys just moved. Tell me I imagined that.'],
512:['Mr. Reyes','the model train','A tiny subway line. One little passenger is standing on the wrong side of the yellow line.','The Passenger','He built a whole subway in here.','Theo said he drove trains for thirty years.'],
513:['The Coles','the covered mirrors','Every mirror is covered. Scratched on the frame: it learns from these.',0,'They covered all the mirrors.','Don\'t lift the sheets. Please.'],
514:['Walt\'s store room','Walt\'s keys','Keys for every apartment, and a list: "Not Theo. Not Ames. Not Pell. Not me."','Not Me','Boards, nails, more boards.','So Walt does come up here.']},
/* things people mutter: [Riley, Casey] */
mut:{
alone:[['Keep moving. Lift, then out.','Riley? Say something. Anything.'],['That was just the pipes.','That was a pipe. That was definitely a pipe.'],['I should not be on my own up here.','I hate being the one who walks alone.'],['Fourteen apartments and not one voice.','Someone vacuumed this carpet. Recently.'],['I can hear my own shoes. Good. Shoes are good.','Footsteps mean it is really you. Remember that.']],
dark:[['My light is dying.','Not now. Come on, light, not now.']],
hide:[['Don\'t breathe.','It walked right past. I think.']],
hunt:[['That is not Casey!','That is not Riley!']],
fuse:[['Got one. This goes in the box by the lift.','Fuse. Back to the lift with it.']],
down:[['My leg... I can\'t get up.','I can\'t stand. Please hurry.']],
up:[['Thank you. Thank you.','It really is you.']],
lift:[['It is here. Count us before you press anything.','One, two. It has to be two.']]},
banter:[
[[0,'What do we tell Theo\'s mom?'],[1,'That we looked.']],
[[1,'If I ever wave with both hands, that is not me.'],[0,'You have never waved in your life.']],
[[0,'You are breathing really loud.'],[1,'One of us has to.']],
[[1,'What was the last thing Theo sent you?'],[0,'"Do not come up if I ask you to."']],
[[0,'After this we take the stairs. Everywhere. Forever.'],[1,'Deal.']],
[[1,'Did you just tap my shoulder?'],[0,'No.'],[1,'Okay.']]],
/* what the thing says when it has nothing of yours to repeat */
thing:['There you are.','Come with me. I found the way out.','I am so glad it is you.','You can turn your light off now.','We should take the lift now.','Why do you keep asking me that?'],
ends:{
both:['Together','Two of you went up to find Theo, and two of you came down. In the lobby, someone with his face says good morning. Neither of you answers.'],
three:['Three in the Lift','You both made it out. So did something else. Tonight one of you will get a call from the other, and it will not be them.'],
wrong:['The Wrong One','The doors shut. Then your phone rings. It is your friend, asking why you left without them.'],
left:['Left Behind','You watch the lift doors close. Your friend is inside, standing next to you.'],
alone:['Alone','You ride down by yourself. Behind the doors, your friend\'s voice asks you to hold the lift.'],
none:['Nobody','In the morning, two people come down from five. They have your faces. They say good morning to Walt.']},
tips:['Listen to the footsteps. One of them makes no sound at all.','Look at the face. Black eyes and a wide smile are never your friend.','Your friend holds the light in the right hand.','It can know your sign. Stand close together to get a new one.','When you ask for proof, your real friend always gets the message.','Pressing "Not you" on the thing buys both of you some time.','It likes whoever is on their own.','A radio message with no click at the start did not come from your friend.','If the screen never said your friend was down, do not touch the body.','Get in a wardrobe before it sees you, not while it is watching.','An alarm clock pulls it away from the lift.','Shut doors slow it down.','Pull the two breakers within ten seconds of each other. Count down together.']};
