// The network that the four pages on uncertainty share: rain and road works cause a jam, a jam makes you late, and rain wets the
// umbrellas in the hall. The format is described in bayes.ts.
export const ROAD = "R: .3; W: .2; J|RW: .9 .6 .5 .05; L|J: .8 .1; U|R: .9 .2";
export const ROAD_ROWS = "R . W / U J . / . L .";
export const ROAD_WORDS = "R rain, W road works, J jam, L late, U umbrellas";
// with the noise of the works, for the page on independence
export const LOUD = "R: .3; W: .2; J|RW: .9 .6 .5 .05; L|J: .8 .1; U|R: .9 .2; N|W: .7 .1";
export const LOUD_ROWS = "R . W / U J N / . L .";
export const LOUD_WORDS = "R rain, W road works, J jam, L late, U umbrellas, N noise";
