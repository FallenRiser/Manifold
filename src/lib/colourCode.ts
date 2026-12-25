import { highlight } from "sugar-high";
import { python } from "sugar-high/presets";

/** Colour a code sample. The library reads JavaScript unless told otherwise, and then a Python "#"
 *  comment is coloured as code and "//" greys out the rest of its line. */
export const colourCode = (code: string) => highlight(code, python);
