# What the Google Flow clips do well

From frame-by-frame study of three clips of our own people (31 December 2026, 24 pictures per second, 4 s each): heads that swell, the car, the man who floats away. Use it when planning shots or changing the cartoon code. It says what to copy and what not to.

## People

- **Everybody is recognised by four things**: outline of the hair, one strong color, one pattern, one small thing (jhumka earrings, bangles, mustache). These never change, while the drawing around them does.
- Clothes have a flat color, one soft shadow, and a few thin fold lines only where the body bends: elbow, waist, lap. The pattern stays flat and does not bend with every fold.
- The head turns to three-quarter view. The nose gets a side, one ear goes out of sight, the bun shows on the other side. That is most of the feeling of a real drawing.
- The outline is black-brown and even. Small lines inside (nose, folds, cheek) are thinner.

## Faces

- **Order of a glance**: blink (about 4 pictures), pupils move, then the head follows, then the arm. Never all at once.
- **Brows carry the feeling.** Worried: inner ends up, small mouth curved down. Offended: brows down to the nose, mouth wide and to one side. Proud: eyes squeezed shut, chin up.
- An open mouth has upper teeth, a tongue and a dark inside, and is a slanted shape, not an oval. The jaw goes down with it.
- One person acts, the other listens with the eyes. The listener reacts late: in the car she blinks about 6 pictures after the head has swollen, then the mouth opens, then the hands come to the chest.
- **Swollen head**: about 5 pictures from normal to giant. Cheeks first, then the eyes. Eyeballs grow more than the head, pupils stay small, the mouth shrinks to a dot. The parts do not grow equally, and that is the joke. Our `headSize` grows everything equally.

## Movement and weight

- **Things react to each other.** When the head hits the roof, the car goes down 6 pixels and swings back past its rest place.
- **Floating**: the head pulls, the body follows, the legs last. First the feet point down, then the knees come up, then the legs paddle. Arms go out for balance.
- The mundu opens when the knees rise, and its hem swings after the legs.
- The slipper leaves the foot, turns over about once and falls faster than the man rises. One small falling thing gives the whole picture weight.
- Slow start, fast middle, slow end, also for the camera: 11, then 14, then 11 pixels in two pictures.
- He gets smaller while he rises (his shirt from 221 to 101 pixels), so it feels high.
- Nothing stands completely still: palms, a blink, a hand.

## Places

- **The place is one painting.** Near wall and far house move by the same number of pixels, so there is no depth in it at all. The camera slides over a tall picture. Only the people are alive.
- No ink lines in the place, ink lines around the people. This separates them better than anything else.
- Brushwork: plaster with stains and a dirty lower edge, every roof tile a slightly different orange, leaves as clumps with a light and a dark side.
- Far things are paler, bluer and without detail.
- Spots of sunlight between leaf shadows on the ground. This makes it look like Kerala at once.
- The car is nearly flat: one yellow, one soft light edge, few lines. The detail is where people look.

## What goes wrong there, and not in our code

- Shashi's face changes inside a clip (sandal mark there and gone, round head and square head).
- In the car the mirror and the light on the glass vanish at the moment of the swelling, and the steering wheel sinks away.
- The floating head became a ball behind a normal head instead of one big head.
- The lost slipper becomes a brown lump, and the bare foot gets its slipper back.

## Render speed (RTX 3060, 1080 x 1920, measured once each on 120 pictures)

| What | Pictures per second |
|---|---|
| Story 28 with 5 tabs, as `MAKE VIDEO` does it | 12.0 |
| 3 tabs / 8 tabs | 11.9 / 11.7 |
| 5 tabs at 720 x 1280 | 15.1 |
| 5 tabs, video packed by the graphics card | 13.5 |
| Painted lane with 3 people | 16.0 |
| The same people without the lane | 22.2 |
| Empty picture | 23.6 |

- More tabs do not help. 3 need 5.2 GB of graphics memory, 5 need 7.7 GB, 8 need 11.6 GB.
- The people are cheap. The place costs about 17 of 62 milliseconds, and about 42 go into any picture at all (lines, taking the picture, packing), so fewer pictures (24 per second) and a painted backdrop help most.
